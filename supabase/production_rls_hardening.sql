-- =============================================================================
-- Morya Foodstuff Trading LLC - Production RLS & Security Hardening Script
-- Safe, Idempotent SQL Script (Run in Supabase Dashboard -> SQL Editor)
-- =============================================================================

-- 1. Ensure schema columns exist safely if migration 000004 was not yet applied
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE products ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ;
ALTER TABLE products ADD COLUMN IF NOT EXISTS storage_path TEXT;

CREATE INDEX IF NOT EXISTS idx_products_published_archived
ON products(is_published, is_archived, sort_order)
WHERE is_archived = false;

-- 2. Enforce Row Level Security across ALL application tables
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_reference_counters ENABLE ROW LEVEL SECURITY;

-- 3. Harden Public Product Visibility (Published AND Non-Archived Only)
DROP POLICY IF EXISTS "products_public_select" ON products;
CREATE POLICY "products_public_select"
ON products FOR SELECT
USING (is_published = true AND is_archived = false);

-- Ensure Admin CRUD Policies on products remain intact
DROP POLICY IF EXISTS "products_admin_select" ON products;
CREATE POLICY "products_admin_select"
ON products FOR SELECT
USING (is_active_admin());

DROP POLICY IF EXISTS "products_manager_insert" ON products;
CREATE POLICY "products_manager_insert"
ON products FOR INSERT
WITH CHECK (is_manager_or_higher());

DROP POLICY IF EXISTS "products_manager_update" ON products;
CREATE POLICY "products_manager_update"
ON products FOR UPDATE
USING (is_manager_or_higher())
WITH CHECK (is_manager_or_higher());

DROP POLICY IF EXISTS "products_manager_delete" ON products;
CREATE POLICY "products_manager_delete"
ON products FOR DELETE
USING (is_manager_or_higher());

-- 4. Ensure Zero Public (anon) SELECT/UPDATE/DELETE on Inquiries, Outbox & Admin Tables
-- All public quote/contact inserts flow exclusively through validated, rate-limited
-- server-side service_role RPCs (submit_quotation_atomic / submit_contact_atomic).
DROP POLICY IF EXISTS "quotations_public_select" ON quotations;
DROP POLICY IF EXISTS "quotations_public_insert" ON quotations;
DROP POLICY IF EXISTS "quotation_items_public_select" ON quotation_items;
DROP POLICY IF EXISTS "contact_inquiries_public_select" ON contact_inquiries;
DROP POLICY IF EXISTS "contact_inquiries_public_insert" ON contact_inquiries;

-- Ensure Authenticated Admin policies exist on quotations, quotation_items, contact_inquiries, outbox, audit_logs
DROP POLICY IF EXISTS "quotations_admin_select" ON quotations;
CREATE POLICY "quotations_admin_select"
ON quotations FOR SELECT
USING (is_active_admin());

DROP POLICY IF EXISTS "quotations_manager_update" ON quotations;
CREATE POLICY "quotations_manager_update"
ON quotations FOR UPDATE
USING (is_manager_or_higher())
WITH CHECK (is_manager_or_higher());

DROP POLICY IF EXISTS "quotations_superadmin_delete" ON quotations;
CREATE POLICY "quotations_superadmin_delete"
ON quotations FOR DELETE
USING (is_super_admin());

DROP POLICY IF EXISTS "quotation_items_admin_select" ON quotation_items;
CREATE POLICY "quotation_items_admin_select"
ON quotation_items FOR SELECT
USING (is_active_admin());

DROP POLICY IF EXISTS "quotation_items_superadmin_delete" ON quotation_items;
CREATE POLICY "quotation_items_superadmin_delete"
ON quotation_items FOR DELETE
USING (is_super_admin());

DROP POLICY IF EXISTS "contact_inquiries_admin_select" ON contact_inquiries;
CREATE POLICY "contact_inquiries_admin_select"
ON contact_inquiries FOR SELECT
USING (is_active_admin());

DROP POLICY IF EXISTS "contact_inquiries_manager_update" ON contact_inquiries;
CREATE POLICY "contact_inquiries_manager_update"
ON contact_inquiries FOR UPDATE
USING (is_manager_or_higher())
WITH CHECK (is_manager_or_higher());

DROP POLICY IF EXISTS "contact_inquiries_superadmin_delete" ON contact_inquiries;
CREATE POLICY "contact_inquiries_superadmin_delete"
ON contact_inquiries FOR DELETE
USING (is_super_admin());

DROP POLICY IF EXISTS "outbox_admin_select" ON notification_outbox;
CREATE POLICY "outbox_admin_select"
ON notification_outbox FOR SELECT
USING (is_active_admin());

DROP POLICY IF EXISTS "audit_logs_admin_select" ON audit_logs;
CREATE POLICY "audit_logs_admin_select"
ON audit_logs FOR SELECT
USING (is_active_admin());

-- 5. Harden Storage Bucket (product-images) RLS Policies
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'product-images',
    'product-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

DROP POLICY IF EXISTS "Public read access for product images" ON storage.objects;
CREATE POLICY "Public read access for product images"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Admin upload access for product images" ON storage.objects;
CREATE POLICY "Admin upload access for product images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'product-images' AND public.is_manager_or_higher());

DROP POLICY IF EXISTS "Admin update access for product images" ON storage.objects;
CREATE POLICY "Admin update access for product images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'product-images' AND public.is_manager_or_higher())
WITH CHECK (bucket_id = 'product-images' AND public.is_manager_or_higher());

DROP POLICY IF EXISTS "Admin delete access for product images" ON storage.objects;
CREATE POLICY "Admin delete access for product images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'product-images' AND public.is_manager_or_higher());

-- 6. Harden submit_quotation_atomic to reject archived products even if is_published was stale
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
    v_db_is_archived BOOLEAN;
    v_quantity NUMERIC(14, 2);
    v_unit VARCHAR(30);
    v_req VARCHAR(1000);
    v_pack VARCHAR(1000);
    v_item_count INTEGER;
    v_idempotency_key VARCHAR(64);
BEGIN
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

    INSERT INTO daily_reference_counters (date_key, last_counter)
    VALUES (CURRENT_DATE, 1)
    ON CONFLICT (date_key) DO UPDATE
    SET last_counter = daily_reference_counters.last_counter + 1
    RETURNING last_counter INTO v_counter;

    v_reference_no := 'MFT-' || to_char(CURRENT_DATE, 'YYYYMMDD') || '-' || lpad(v_counter::text, 6, '0');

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

        SELECT name, is_published, is_archived
        INTO v_db_product_name, v_db_is_published, v_db_is_archived
        FROM products
        WHERE id = v_product_id;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Validation Error: referenced product_id % does not exist', v_product_id;
        END IF;

        IF NOT v_db_is_published OR v_db_is_archived THEN
            RAISE EXCEPTION 'Security Violation: cannot request quote for unavailable product %', v_product_id;
        END IF;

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

    v_idempotency_key := encode(sha256(convert_to(v_quotation_id::text || '-quote-alert', 'UTF8')), 'hex');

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

-- 7. Harden submit_contact_atomic using built-in sha256 (avoids search_path/pgcrypto schema issues)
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

    v_idempotency_key := encode(sha256(convert_to(v_inquiry_id::text || '-contact-alert', 'UTF8')), 'hex');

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

REVOKE ALL ON FUNCTION submit_quotation_atomic FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION submit_quotation_atomic TO service_role;

REVOKE ALL ON FUNCTION submit_contact_atomic FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION submit_contact_atomic TO service_role;

REVOKE ALL ON FUNCTION check_rate_limit FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION check_rate_limit TO service_role;
