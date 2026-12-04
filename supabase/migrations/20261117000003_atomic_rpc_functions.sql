-- =============================================================================
-- Morya Foodstuff Trading LLC - Privileged Atomic RPC Stored Procedures
-- Migration: 20261117000003_atomic_rpc_functions.sql
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. SUBMIT QUOTATION ATOMIC (Validates all rules inside the database)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION submit_quotation_atomic(
    p_company_name VARCHAR(255),
    p_contact_person VARCHAR(255),
    p_email VARCHAR(255),
    p_phone VARCHAR(50),
    p_country VARCHAR(100),
    p_general_notes TEXT,
    p_items JSONB,
    p_trusted_notification_recipient VARCHAR(255)
)
RETURNS JSONB AS $$
DECLARE
    v_quotation_id UUID;
    v_counter INTEGER;
    v_reference_no VARCHAR(32);
    v_item JSONB;
    v_product_id UUID;
    v_db_product_name VARCHAR(255);
    v_db_is_published BOOLEAN;
    v_quantity NUMERIC(14, 2);
    v_unit VARCHAR(30);
    v_req VARCHAR(1000);
    v_pack VARCHAR(1000);
    v_item_count INTEGER;
    v_idempotency_key VARCHAR(64);
BEGIN
    -- 1. Validate Mandatory Header Fields
    IF p_company_name IS NULL OR length(trim(p_company_name)) < 2 OR length(p_company_name) > 255 THEN
        RAISE EXCEPTION 'Validation Error: company_name must be between 2 and 255 characters';
    END IF;
    IF p_contact_person IS NULL OR length(trim(p_contact_person)) < 2 OR length(p_contact_person) > 255 THEN
        RAISE EXCEPTION 'Validation Error: contact_person must be between 2 and 255 characters';
    END IF;
    IF p_email IS NULL OR length(p_email) > 255 OR p_email !~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
        RAISE EXCEPTION 'Validation Error: invalid email format or length';
    END IF;
    IF p_phone IS NOT NULL AND length(p_phone) > 50 THEN
        RAISE EXCEPTION 'Validation Error: phone exceeds maximum 50 characters';
    END IF;
    IF p_country IS NULL OR length(trim(p_country)) < 2 OR length(p_country) > 100 THEN
        RAISE EXCEPTION 'Validation Error: country must be between 2 and 100 characters';
    END IF;
    IF p_general_notes IS NOT NULL AND length(p_general_notes) > 2000 THEN
        RAISE EXCEPTION 'Validation Error: general_notes exceeds maximum 2000 characters';
    END IF;
    IF p_trusted_notification_recipient IS NULL 
       OR length(trim(p_trusted_notification_recipient)) < 5 
       OR length(p_trusted_notification_recipient) > 255 
       OR trim(p_trusted_notification_recipient) !~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
        RAISE EXCEPTION 'Configuration Error: valid trusted notification recipient email format and length is required';
    END IF;

    -- 2. Validate Items Array Structure
    IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' THEN
        RAISE EXCEPTION 'Validation Error: p_items must be a valid JSONB array';
    END IF;
    
    v_item_count := jsonb_array_length(p_items);
    IF v_item_count < 1 THEN
        RAISE EXCEPTION 'Validation Error: at least one quotation line item is required';
    END IF;
    IF v_item_count > 25 THEN
        RAISE EXCEPTION 'Validation Error: quotation exceeds maximum limit of 25 line items';
    END IF;

    -- 3. Collision-Safe Monotonic Sequence via Row Lock
    INSERT INTO daily_reference_counters (date_key, last_counter)
    VALUES (CURRENT_DATE, 1)
    ON CONFLICT (date_key) DO UPDATE
    SET last_counter = daily_reference_counters.last_counter + 1
    RETURNING last_counter INTO v_counter;

    v_reference_no := 'MFT-' || to_char(CURRENT_DATE, 'YYYYMMDD') || '-' || lpad(v_counter::text, 6, '0');

    -- 4. Insert Quotation Header
    INSERT INTO quotations (
        reference_no,
        company_name,
        contact_person,
        email,
        phone,
        country,
        general_notes,
        status
    ) VALUES (
        v_reference_no,
        trim(p_company_name),
        trim(p_contact_person),
        lower(trim(p_email)),
        trim(p_phone),
        trim(p_country),
        trim(p_general_notes),
        'submitted'
    ) RETURNING id INTO v_quotation_id;

    -- 5. Validate and Insert Line Items
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        BEGIN
            v_product_id := (v_item->>'product_id')::UUID;
        EXCEPTION WHEN OTHERS THEN
            RAISE EXCEPTION 'Validation Error: invalid UUID in line item product_id';
        END;

        BEGIN
            v_quantity := (v_item->>'quantity')::NUMERIC;
        EXCEPTION WHEN OTHERS THEN
            RAISE EXCEPTION 'Validation Error: invalid numeric quantity in line item';
        END;

        v_unit := v_item->>'unit';
        v_req := v_item->>'product_specific_requirements';
        v_pack := v_item->>'packaging_requirements';

        IF v_quantity IS NULL OR v_quantity <= 0 OR v_quantity > 1000000 THEN
            RAISE EXCEPTION 'Validation Error: quantity must be greater than 0 and up to 1,000,000';
        END IF;

        IF v_unit IS NULL OR v_unit NOT IN ('MT', 'kg', 'cartons', 'bags', 'other') THEN
            RAISE EXCEPTION 'Validation Error: invalid unit (allowed: MT, kg, cartons, bags, other)';
        END IF;

        IF v_req IS NOT NULL AND length(v_req) > 1000 THEN
            RAISE EXCEPTION 'Validation Error: product_specific_requirements exceeds 1000 characters';
        END IF;

        IF v_pack IS NOT NULL AND length(v_pack) > 1000 THEN
            RAISE EXCEPTION 'Validation Error: packaging_requirements exceeds 1000 characters';
        END IF;

        -- Verify Product Exists and is Published
        SELECT name, is_published INTO v_db_product_name, v_db_is_published
        FROM products
        WHERE id = v_product_id;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Validation Error: referenced product_id % does not exist', v_product_id;
        END IF;

        IF NOT v_db_is_published THEN
            RAISE EXCEPTION 'Security Violation: cannot request quote for unpublished product %', v_product_id;
        END IF;

        -- Product Name Snapshot derived strictly from DB row
        INSERT INTO quotation_items (
            quotation_id,
            product_id,
            product_name_snapshot,
            quantity,
            unit,
            product_specific_requirements,
            packaging_requirements
        ) VALUES (
            v_quotation_id,
            v_product_id,
            v_db_product_name,
            v_quantity,
            v_unit,
            trim(v_req),
            trim(v_pack)
        );
    END LOOP;

    -- 6. Insert Durable Outbox Record in the Same Transaction
    v_idempotency_key := encode(digest(v_quotation_id::text || '-quote-alert', 'sha256'), 'hex');

    INSERT INTO notification_outbox (
        entity_type,
        entity_id,
        recipient,
        template_name,
        payload,
        status,
        idempotency_key
    ) VALUES (
        'quotation',
        v_quotation_id,
        p_trusted_notification_recipient,
        'quotation_admin_alert',
        jsonb_build_object(
            'quotation_id', v_quotation_id,
            'reference_no', v_reference_no,
            'company_name', trim(p_company_name),
            'contact_person', trim(p_contact_person),
            'email', lower(trim(p_email)),
            'item_count', v_item_count
        ),
        'pending',
        v_idempotency_key
    );

    RETURN jsonb_build_object(
        'success', true,
        'reference_no', v_reference_no,
        'quotation_id', v_quotation_id
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

REVOKE ALL ON FUNCTION submit_quotation_atomic FROM PUBLIC;
REVOKE ALL ON FUNCTION submit_quotation_atomic FROM anon;
REVOKE ALL ON FUNCTION submit_quotation_atomic FROM authenticated;
GRANT EXECUTE ON FUNCTION submit_quotation_atomic TO service_role;

-- -----------------------------------------------------------------------------
-- 2. SUBMIT CONTACT ATOMIC
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION submit_contact_atomic(
    p_full_name VARCHAR(255),
    p_company_name VARCHAR(255),
    p_email VARCHAR(255),
    p_phone VARCHAR(50),
    p_subject VARCHAR(255),
    p_message TEXT,
    p_trusted_notification_recipient VARCHAR(255)
)
RETURNS JSONB AS $$
DECLARE
    v_inquiry_id UUID;
    v_idempotency_key VARCHAR(64);
BEGIN
    IF p_full_name IS NULL OR length(trim(p_full_name)) < 2 OR length(p_full_name) > 255 THEN
        RAISE EXCEPTION 'Validation Error: full_name must be between 2 and 255 characters';
    END IF;
    IF p_company_name IS NOT NULL AND length(p_company_name) > 255 THEN
        RAISE EXCEPTION 'Validation Error: company_name exceeds maximum 255 characters';
    END IF;
    IF p_email IS NULL OR length(p_email) > 255 OR p_email !~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
        RAISE EXCEPTION 'Validation Error: invalid email format or length';
    END IF;
    IF p_phone IS NOT NULL AND length(p_phone) > 50 THEN
        RAISE EXCEPTION 'Validation Error: phone exceeds maximum 50 characters';
    END IF;
    IF p_subject IS NULL OR length(trim(p_subject)) < 2 OR length(p_subject) > 255 THEN
        RAISE EXCEPTION 'Validation Error: subject must be between 2 and 255 characters';
    END IF;
    IF p_message IS NULL OR length(trim(p_message)) < 10 OR length(p_message) > 3000 THEN
        RAISE EXCEPTION 'Validation Error: message must be between 10 and 3000 characters';
    END IF;
    IF p_trusted_notification_recipient IS NULL 
       OR length(trim(p_trusted_notification_recipient)) < 5 
       OR length(p_trusted_notification_recipient) > 255 
       OR trim(p_trusted_notification_recipient) !~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
        RAISE EXCEPTION 'Configuration Error: valid trusted notification recipient email format and length is required';
    END IF;

    INSERT INTO contact_inquiries (
        full_name,
        company_name,
        email,
        phone,
        subject,
        message,
        status
    ) VALUES (
        trim(p_full_name),
        trim(p_company_name),
        lower(trim(p_email)),
        trim(p_phone),
        trim(p_subject),
        trim(p_message),
        'new'
    ) RETURNING id INTO v_inquiry_id;

    v_idempotency_key := encode(digest(v_inquiry_id::text || '-contact-alert', 'sha256'), 'hex');

    INSERT INTO notification_outbox (
        entity_type,
        entity_id,
        recipient,
        template_name,
        payload,
        status,
        idempotency_key
    ) VALUES (
        'contact_inquiry',
        v_inquiry_id,
        p_trusted_notification_recipient,
        'contact_inquiry_admin_alert',
        jsonb_build_object(
            'inquiry_id', v_inquiry_id,
            'full_name', trim(p_full_name),
            'company_name', trim(p_company_name),
            'email', lower(trim(p_email)),
            'subject', trim(p_subject)
        ),
        'pending',
        v_idempotency_key
    );

    RETURN jsonb_build_object(
        'success', true,
        'inquiry_id', v_inquiry_id
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

REVOKE ALL ON FUNCTION submit_contact_atomic FROM PUBLIC;
REVOKE ALL ON FUNCTION submit_contact_atomic FROM anon;
REVOKE ALL ON FUNCTION submit_contact_atomic FROM authenticated;
GRANT EXECUTE ON FUNCTION submit_contact_atomic TO service_role;

-- -----------------------------------------------------------------------------
-- 3. CONCURRENCY-SAFE RATE LIMITING
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION check_rate_limit(
    p_ip_hash VARCHAR(64),
    p_endpoint VARCHAR(32),
    p_max_requests INTEGER,
    p_window_seconds INTEGER
)
RETURNS BOOLEAN AS $$
DECLARE
    v_allowed BOOLEAN;
BEGIN
    INSERT INTO rate_limits (ip_hash, endpoint, request_count, window_start)
    VALUES (p_ip_hash, p_endpoint, 1, now())
    ON CONFLICT (ip_hash, endpoint) DO UPDATE
    SET 
        request_count = CASE 
            WHEN now() > rate_limits.window_start + (p_window_seconds || ' seconds')::interval THEN 1
            ELSE rate_limits.request_count + 1
        END,
        window_start = CASE 
            WHEN now() > rate_limits.window_start + (p_window_seconds || ' seconds')::interval THEN now()
            ELSE rate_limits.window_start
        END
    RETURNING (request_count <= p_max_requests) INTO v_allowed;

    RETURN v_allowed;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

REVOKE ALL ON FUNCTION check_rate_limit FROM PUBLIC;
REVOKE ALL ON FUNCTION check_rate_limit FROM anon;
REVOKE ALL ON FUNCTION check_rate_limit FROM authenticated;
GRANT EXECUTE ON FUNCTION check_rate_limit TO service_role;

-- -----------------------------------------------------------------------------
-- 4. OUTBOX RECOVERY AND LEASE CLAIMING
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION claim_outbox_batch(
    p_batch_size INTEGER,
    p_worker_id VARCHAR(64)
)
RETURNS SETOF notification_outbox AS $$
BEGIN
    RETURN QUERY
    WITH eligible_messages AS (
        SELECT id
        FROM notification_outbox
        WHERE (
            (status = 'pending' AND next_retry_at <= now())
            OR
            (status = 'failed' AND retry_count < max_retries AND next_retry_at <= now())
            OR
            (status = 'processing' AND locked_at < now() - interval '5 minutes')
        )
        ORDER BY created_at ASC
        LIMIT p_batch_size
        FOR UPDATE SKIP LOCKED
    )
    UPDATE notification_outbox o
    SET status = 'processing',
        locked_at = now(),
        locked_by = p_worker_id,
        updated_at = now()
    FROM eligible_messages e
    WHERE o.id = e.id
    RETURNING o.*;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION mark_outbox_sent(p_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE notification_outbox
    SET status = 'sent',
        last_attempted_at = now(),
        locked_at = NULL,
        locked_by = NULL,
        updated_at = now()
    WHERE id = p_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION mark_outbox_failed(
    p_id UUID,
    p_error_log TEXT
)
RETURNS VOID AS $$
DECLARE
    v_retries INTEGER;
    v_max INTEGER;
BEGIN
    SELECT retry_count + 1, max_retries INTO v_retries, v_max
    FROM notification_outbox
    WHERE id = p_id;

    UPDATE notification_outbox
    SET status = CASE WHEN v_retries >= v_max THEN 'dead_letter' ELSE 'failed' END,
        retry_count = v_retries,
        error_log = p_error_log,
        last_attempted_at = now(),
        next_retry_at = now() + (interval '1 minute' * power(3, v_retries)),
        locked_at = NULL,
        locked_by = NULL,
        updated_at = now()
    WHERE id = p_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION trigger_outbox_retry_atomic(
    p_outbox_id UUID,
    p_admin_id UUID
)
RETURNS JSONB AS $$
DECLARE
    v_role VARCHAR(30);
BEGIN
    SELECT role INTO v_role
    FROM admin_users
    WHERE id = p_admin_id AND is_active = true;

    IF v_role IS NULL OR v_role NOT IN ('admin', 'super_admin') THEN
        RAISE EXCEPTION 'Authorization Error: Insufficient permissions to retry outbox';
    END IF;

    UPDATE notification_outbox
    SET status = 'pending',
        next_retry_at = now(),
        locked_at = NULL,
        locked_by = NULL,
        error_log = COALESCE(error_log, '') || ' [Manually re-queued by admin ' || p_admin_id || ' at ' || now() || ']'
    WHERE id = p_outbox_id;

    INSERT INTO audit_logs (
        admin_id,
        action,
        target_entity,
        target_id,
        metadata
    ) VALUES (
        p_admin_id,
        'outbox.manual_retry',
        'notification_outbox',
        p_outbox_id,
        jsonb_build_object('timestamp', now())
    );

    RETURN jsonb_build_object('success', true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

-- -----------------------------------------------------------------------------
-- 5. ATOMIC STATUS UPDATE AND AUDIT MUTATION
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION update_quotation_status_atomic(
    p_quotation_id UUID,
    p_new_status VARCHAR(30),
    p_internal_notes TEXT,
    p_admin_id UUID,
    p_ip_address VARCHAR(45)
)
RETURNS JSONB AS $$
DECLARE
    v_old_status VARCHAR(30);
    v_admin_role VARCHAR(30);
BEGIN
    SELECT role INTO v_admin_role
    FROM admin_users
    WHERE id = p_admin_id AND is_active = true;

    IF v_admin_role IS NULL OR v_admin_role NOT IN ('admin', 'super_admin') THEN
        RAISE EXCEPTION 'Authorization Error: Insufficient permissions to modify quotation status';
    END IF;

    IF p_new_status NOT IN ('submitted', 'under_review', 'quoted', 'negotiation', 'accepted', 'declined', 'cancelled') THEN
        RAISE EXCEPTION 'Validation Error: Invalid quotation status %', p_new_status;
    END IF;

    SELECT status INTO v_old_status
    FROM quotations
    WHERE id = p_quotation_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Not Found: Quotation % does not exist', p_quotation_id;
    END IF;

    UPDATE quotations
    SET status = p_new_status,
        internal_notes = COALESCE(p_internal_notes, internal_notes),
        updated_at = now()
    WHERE id = p_quotation_id;

    INSERT INTO audit_logs (
        admin_id,
        action,
        target_entity,
        target_id,
        metadata,
        ip_address
    ) VALUES (
        p_admin_id,
        'quotation.status_change',
        'quotations',
        p_quotation_id,
        jsonb_build_object(
            'old_status', v_old_status,
            'new_status', p_new_status,
            'notes_updated', (p_internal_notes IS NOT NULL)
        ),
        p_ip_address
    );

    RETURN jsonb_build_object('success', true, 'old_status', v_old_status, 'new_status', p_new_status);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

-- -----------------------------------------------------------------------------
-- 6. ATOMIC PRODUCT PUBLISHING AND AUDIT MUTATION
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_product_published_atomic(
    p_product_id UUID,
    p_new_published_state BOOLEAN,
    p_admin_id UUID,
    p_ip_address VARCHAR(45)
)
RETURNS JSONB AS $$
DECLARE
    v_admin_role VARCHAR(30);
    v_product_name VARCHAR(255);
    v_old_published_state BOOLEAN;
BEGIN
    -- 1. Identify the administrator securely and verify active status
    SELECT role INTO v_admin_role
    FROM admin_users
    WHERE id = p_admin_id AND is_active = true;

    IF v_admin_role IS NULL THEN
        RAISE EXCEPTION 'Authorization Error: Administrator not found or account is inactive';
    END IF;

    -- 2. Verify the role is admin or super_admin
    IF v_admin_role NOT IN ('admin', 'super_admin') THEN
        RAISE EXCEPTION 'Authorization Error: Insufficient permissions to publish or unpublish products';
    END IF;

    -- 3. Verify the product exists
    SELECT name, is_published INTO v_product_name, v_old_published_state
    FROM products
    WHERE id = p_product_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Not Found: Product with id % does not exist', p_product_id;
    END IF;

    -- 4. Update is_published
    UPDATE products
    SET is_published = p_new_published_state,
        updated_at = now()
    WHERE id = p_product_id;

    -- 5. Insert corresponding immutable audit record in the same transaction
    INSERT INTO audit_logs (
        admin_id,
        action,
        target_entity,
        target_id,
        metadata,
        ip_address
    ) VALUES (
        p_admin_id,
        CASE WHEN p_new_published_state THEN 'product.publish' ELSE 'product.unpublish' END,
        'products',
        p_product_id,
        jsonb_build_object(
            'product_name', v_product_name,
            'previous_state', v_old_published_state,
            'new_state', p_new_published_state
        ),
        p_ip_address
    );

    RETURN jsonb_build_object(
        'success', true,
        'product_id', p_product_id,
        'product_name', v_product_name,
        'is_published', p_new_published_state
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

REVOKE ALL ON FUNCTION claim_outbox_batch FROM PUBLIC;
REVOKE ALL ON FUNCTION mark_outbox_sent FROM PUBLIC;
REVOKE ALL ON FUNCTION mark_outbox_failed FROM PUBLIC;
REVOKE ALL ON FUNCTION trigger_outbox_retry_atomic FROM PUBLIC;
REVOKE ALL ON FUNCTION update_quotation_status_atomic FROM PUBLIC;
REVOKE ALL ON FUNCTION set_product_published_atomic FROM PUBLIC;
REVOKE ALL ON FUNCTION set_product_published_atomic FROM anon;
REVOKE ALL ON FUNCTION set_product_published_atomic FROM authenticated;

GRANT EXECUTE ON FUNCTION claim_outbox_batch TO service_role;
GRANT EXECUTE ON FUNCTION mark_outbox_sent TO service_role;
GRANT EXECUTE ON FUNCTION mark_outbox_failed TO service_role;
GRANT EXECUTE ON FUNCTION trigger_outbox_retry_atomic TO service_role;
GRANT EXECUTE ON FUNCTION update_quotation_status_atomic TO service_role;
GRANT EXECUTE ON FUNCTION set_product_published_atomic TO service_role;

