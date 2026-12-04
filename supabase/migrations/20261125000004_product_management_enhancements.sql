-- =============================================================================
-- Morya Foodstuff Trading LLC - Sequential Migration 000004
-- Migration: 20261125000004_product_management_enhancements.sql
-- Purpose: Product CRUD, Soft-Archive, Supabase Storage, Atomic Stored Procedures
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. SCHEMA ENHANCEMENTS ON products TABLE
-- -----------------------------------------------------------------------------
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE products ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ;
ALTER TABLE products ADD COLUMN IF NOT EXISTS storage_path TEXT;

-- Composite index for fast public catalog queries (filtering published and non-archived)
CREATE INDEX IF NOT EXISTS idx_products_published_archived 
ON products(is_published, is_archived, sort_order) 
WHERE is_archived = false;

-- -----------------------------------------------------------------------------
-- 2. SUPABASE STORAGE BUCKET CONFIGURATION (product-images)
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'product-images',
    'product-images',
    true,
    5242880, -- 5MB limit in bytes
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- Storage RLS Policies
-- Allow public unauthenticated read access to commodity images in product-images bucket
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND schemaname = 'storage' 
        AND policyname = 'Public read access for product images'
    ) THEN
        CREATE POLICY "Public read access for product images"
        ON storage.objects FOR SELECT
        USING (bucket_id = 'product-images');
    END IF;
END $$;

-- -----------------------------------------------------------------------------
-- 3. ATOMIC STORED PROCEDURE: create_product_atomic
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION create_product_atomic(
    p_name VARCHAR(255),
    p_slug VARCHAR(255),
    p_description TEXT,
    p_category VARCHAR(100),
    p_image_url TEXT,
    p_storage_path TEXT,
    p_sort_order INTEGER,
    p_is_published BOOLEAN,
    p_admin_id UUID,
    p_ip_address VARCHAR(45)
)
RETURNS JSONB AS $$
DECLARE
    v_admin_role VARCHAR(30);
    v_new_product_id UUID;
    v_clean_slug VARCHAR(255);
BEGIN
    -- 1. Verify administrator credentials and role
    SELECT role INTO v_admin_role
    FROM admin_users
    WHERE id = p_admin_id AND is_active = true;

    IF v_admin_role IS NULL THEN
        RAISE EXCEPTION 'Authorization Error: Administrator not found or account is inactive';
    END IF;

    IF v_admin_role NOT IN ('admin', 'super_admin') THEN
        RAISE EXCEPTION 'Authorization Error: Insufficient permissions to create products';
    END IF;

    -- 2. Input validation
    IF p_name IS NULL OR length(trim(p_name)) < 2 OR length(p_name) > 255 THEN
        RAISE EXCEPTION 'Validation Error: product name must be between 2 and 255 characters';
    END IF;

    v_clean_slug := lower(trim(p_slug));
    IF v_clean_slug IS NULL OR length(v_clean_slug) < 2 OR length(v_clean_slug) > 255 THEN
        RAISE EXCEPTION 'Validation Error: product slug must be between 2 and 255 characters';
    END IF;

    IF v_clean_slug !~* '^[a-z0-9]+(?:-[a-z0-9]+)*$' THEN
        RAISE EXCEPTION 'Validation Error: product slug must be lowercase alphanumeric with hyphens only';
    END IF;

    -- Check slug uniqueness
    IF EXISTS (SELECT 1 FROM products WHERE slug = v_clean_slug) THEN
        RAISE EXCEPTION 'Validation Error: a product with slug % already exists', v_clean_slug;
    END IF;

    IF p_category IS NULL OR length(trim(p_category)) < 2 OR length(p_category) > 100 THEN
        RAISE EXCEPTION 'Validation Error: category must be between 2 and 100 characters';
    END IF;

    -- 3. Insert product
    INSERT INTO products (
        name,
        slug,
        description,
        category,
        image_url,
        storage_path,
        sort_order,
        is_published,
        is_archived
    ) VALUES (
        trim(p_name),
        v_clean_slug,
        trim(p_description),
        trim(p_category),
        p_image_url,
        p_storage_path,
        COALESCE(p_sort_order, 0),
        COALESCE(p_is_published, false),
        false
    ) RETURNING id INTO v_new_product_id;

    -- 4. Insert immutable audit log in the same atomic transaction
    INSERT INTO audit_logs (
        admin_id,
        action,
        target_entity,
        target_id,
        metadata,
        ip_address
    ) VALUES (
        p_admin_id,
        'product.create',
        'products',
        v_new_product_id,
        jsonb_build_object(
            'name', trim(p_name),
            'slug', v_clean_slug,
            'category', trim(p_category),
            'is_published', COALESCE(p_is_published, false),
            'has_image', (p_image_url IS NOT NULL)
        ),
        p_ip_address
    );

    RETURN jsonb_build_object(
        'success', true,
        'product_id', v_new_product_id,
        'name', trim(p_name),
        'slug', v_clean_slug
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

-- -----------------------------------------------------------------------------
-- 4. ATOMIC STORED PROCEDURE: update_product_atomic
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION update_product_atomic(
    p_product_id UUID,
    p_name VARCHAR(255),
    p_slug VARCHAR(255),
    p_description TEXT,
    p_category VARCHAR(100),
    p_image_url TEXT,
    p_storage_path TEXT,
    p_sort_order INTEGER,
    p_is_published BOOLEAN,
    p_admin_id UUID,
    p_ip_address VARCHAR(45)
)
RETURNS JSONB AS $$
DECLARE
    v_admin_role VARCHAR(30);
    v_clean_slug VARCHAR(255);
    v_old_name VARCHAR(255);
    v_old_slug VARCHAR(255);
    v_is_archived BOOLEAN;
BEGIN
    -- 1. Verify administrator credentials and role
    SELECT role INTO v_admin_role
    FROM admin_users
    WHERE id = p_admin_id AND is_active = true;

    IF v_admin_role IS NULL THEN
        RAISE EXCEPTION 'Authorization Error: Administrator not found or account is inactive';
    END IF;

    IF v_admin_role NOT IN ('admin', 'super_admin') THEN
        RAISE EXCEPTION 'Authorization Error: Insufficient permissions to modify products';
    END IF;

    -- 2. Verify target product exists and is not archived
    SELECT name, slug, is_archived INTO v_old_name, v_old_slug, v_is_archived
    FROM products
    WHERE id = p_product_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Not Found: Product with id % does not exist', p_product_id;
    END IF;

    IF v_is_archived THEN
        RAISE EXCEPTION 'Validation Error: Cannot modify an archived product';
    END IF;

    -- 3. Validate inputs
    IF p_name IS NULL OR length(trim(p_name)) < 2 OR length(p_name) > 255 THEN
        RAISE EXCEPTION 'Validation Error: product name must be between 2 and 255 characters';
    END IF;

    v_clean_slug := lower(trim(p_slug));
    IF v_clean_slug IS NULL OR length(v_clean_slug) < 2 OR length(v_clean_slug) > 255 THEN
        RAISE EXCEPTION 'Validation Error: product slug must be between 2 and 255 characters';
    END IF;

    IF v_clean_slug !~* '^[a-z0-9]+(?:-[a-z0-9]+)*$' THEN
        RAISE EXCEPTION 'Validation Error: product slug must be lowercase alphanumeric with hyphens only';
    END IF;

    -- Check slug uniqueness against other products
    IF EXISTS (SELECT 1 FROM products WHERE slug = v_clean_slug AND id <> p_product_id) THEN
        RAISE EXCEPTION 'Validation Error: another product already uses slug %', v_clean_slug;
    END IF;

    IF p_category IS NULL OR length(trim(p_category)) < 2 OR length(p_category) > 100 THEN
        RAISE EXCEPTION 'Validation Error: category must be between 2 and 100 characters';
    END IF;

    -- 4. Update product
    UPDATE products
    SET name = trim(p_name),
        slug = v_clean_slug,
        description = trim(p_description),
        category = trim(p_category),
        image_url = COALESCE(p_image_url, image_url),
        storage_path = COALESCE(p_storage_path, storage_path),
        sort_order = COALESCE(p_sort_order, sort_order),
        is_published = COALESCE(p_is_published, is_published),
        updated_at = now()
    WHERE id = p_product_id;

    -- 5. Insert immutable audit log in the same atomic transaction
    INSERT INTO audit_logs (
        admin_id,
        action,
        target_entity,
        target_id,
        metadata,
        ip_address
    ) VALUES (
        p_admin_id,
        'product.update',
        'products',
        p_product_id,
        jsonb_build_object(
            'old_name', v_old_name,
            'new_name', trim(p_name),
            'old_slug', v_old_slug,
            'new_slug', v_clean_slug,
            'category', trim(p_category),
            'is_published', p_is_published
        ),
        p_ip_address
    );

    RETURN jsonb_build_object(
        'success', true,
        'product_id', p_product_id,
        'name', trim(p_name),
        'slug', v_clean_slug
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

-- -----------------------------------------------------------------------------
-- 5. ATOMIC STORED PROCEDURE: archive_product_atomic (Soft-Delete)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION archive_product_atomic(
    p_product_id UUID,
    p_admin_id UUID,
    p_ip_address VARCHAR(45)
)
RETURNS JSONB AS $$
DECLARE
    v_admin_role VARCHAR(30);
    v_product_name VARCHAR(255);
    v_is_already_archived BOOLEAN;
BEGIN
    -- 1. Verify administrator credentials and role
    SELECT role INTO v_admin_role
    FROM admin_users
    WHERE id = p_admin_id AND is_active = true;

    IF v_admin_role IS NULL THEN
        RAISE EXCEPTION 'Authorization Error: Administrator not found or account is inactive';
    END IF;

    IF v_admin_role NOT IN ('admin', 'super_admin') THEN
        RAISE EXCEPTION 'Authorization Error: Insufficient permissions to archive products';
    END IF;

    -- 2. Verify target product exists
    SELECT name, is_archived INTO v_product_name, v_is_already_archived
    FROM products
    WHERE id = p_product_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Not Found: Product with id % does not exist', p_product_id;
    END IF;

    IF v_is_already_archived THEN
        RAISE EXCEPTION 'Validation Error: Product is already archived';
    END IF;

    -- 3. Soft-archive: Mark is_archived = true, unpublish, set archived_at
    UPDATE products
    SET is_archived = true,
        is_published = false,
        archived_at = now(),
        updated_at = now()
    WHERE id = p_product_id;

    -- 4. Insert audit record in same transaction
    INSERT INTO audit_logs (
        admin_id,
        action,
        target_entity,
        target_id,
        metadata,
        ip_address
    ) VALUES (
        p_admin_id,
        'product.archive',
        'products',
        p_product_id,
        jsonb_build_object(
            'product_name', v_product_name,
            'archived_at', now()
        ),
        p_ip_address
    );

    RETURN jsonb_build_object(
        'success', true,
        'product_id', p_product_id,
        'product_name', v_product_name,
        'is_archived', true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

-- -----------------------------------------------------------------------------
-- 6. ATOMIC STORED PROCEDURE: reorder_products_atomic
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION reorder_products_atomic(
    p_order_mappings JSONB,
    p_admin_id UUID,
    p_ip_address VARCHAR(45)
)
RETURNS JSONB AS $$
DECLARE
    v_admin_role VARCHAR(30);
    v_item JSONB;
    v_product_id UUID;
    v_sort_order INTEGER;
    v_updated_count INTEGER := 0;
BEGIN
    -- 1. Verify administrator credentials and role
    SELECT role INTO v_admin_role
    FROM admin_users
    WHERE id = p_admin_id AND is_active = true;

    IF v_admin_role IS NULL THEN
        RAISE EXCEPTION 'Authorization Error: Administrator not found or account is inactive';
    END IF;

    IF v_admin_role NOT IN ('admin', 'super_admin') THEN
        RAISE EXCEPTION 'Authorization Error: Insufficient permissions to reorder products';
    END IF;

    -- 2. Validate JSON array
    IF p_order_mappings IS NULL OR jsonb_typeof(p_order_mappings) <> 'array' THEN
        RAISE EXCEPTION 'Validation Error: p_order_mappings must be a JSON array of {id, sort_order}';
    END IF;

    -- 3. Iterate and update
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_order_mappings)
    LOOP
        BEGIN
            v_product_id := (v_item->>'id')::UUID;
            v_sort_order := (v_item->>'sort_order')::INTEGER;
        EXCEPTION WHEN OTHERS THEN
            RAISE EXCEPTION 'Validation Error: invalid UUID or sort_order in reorder mappings';
        END;

        UPDATE products
        SET sort_order = v_sort_order,
            updated_at = now()
        WHERE id = v_product_id AND is_archived = false;

        v_updated_count := v_updated_count + 1;
    END LOOP;

    -- 4. Audit log
    INSERT INTO audit_logs (
        admin_id,
        action,
        target_entity,
        target_id,
        metadata,
        ip_address
    ) VALUES (
        p_admin_id,
        'product.reorder',
        'products',
        p_admin_id,
        jsonb_build_object(
            'updated_count', v_updated_count,
            'timestamp', now()
        ),
        p_ip_address
    );

    RETURN jsonb_build_object('success', true, 'updated_count', v_updated_count);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

-- -----------------------------------------------------------------------------
-- 7. REINFORCE set_product_published_atomic (Prevent publishing archived products)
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
    v_is_archived BOOLEAN;
BEGIN
    SELECT role INTO v_admin_role
    FROM admin_users
    WHERE id = p_admin_id AND is_active = true;

    IF v_admin_role IS NULL THEN
        RAISE EXCEPTION 'Authorization Error: Administrator not found or account is inactive';
    END IF;

    IF v_admin_role NOT IN ('admin', 'super_admin') THEN
        RAISE EXCEPTION 'Authorization Error: Insufficient permissions to publish or unpublish products';
    END IF;

    SELECT name, is_published, is_archived INTO v_product_name, v_old_published_state, v_is_archived
    FROM products
    WHERE id = p_product_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Not Found: Product with id % does not exist', p_product_id;
    END IF;

    IF v_is_archived AND p_new_published_state = true THEN
        RAISE EXCEPTION 'Validation Error: Cannot publish an archived product. Restore it first.';
    END IF;

    UPDATE products
    SET is_published = p_new_published_state,
        updated_at = now()
    WHERE id = p_product_id;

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

-- -----------------------------------------------------------------------------
-- 8. REVOKE & GRANT PRIVILEGES (Strict Fail-Closed Security)
-- -----------------------------------------------------------------------------
REVOKE ALL ON FUNCTION create_product_atomic FROM PUBLIC;
REVOKE ALL ON FUNCTION create_product_atomic FROM anon;
REVOKE ALL ON FUNCTION create_product_atomic FROM authenticated;

REVOKE ALL ON FUNCTION update_product_atomic FROM PUBLIC;
REVOKE ALL ON FUNCTION update_product_atomic FROM anon;
REVOKE ALL ON FUNCTION update_product_atomic FROM authenticated;

REVOKE ALL ON FUNCTION archive_product_atomic FROM PUBLIC;
REVOKE ALL ON FUNCTION archive_product_atomic FROM anon;
REVOKE ALL ON FUNCTION archive_product_atomic FROM authenticated;

REVOKE ALL ON FUNCTION reorder_products_atomic FROM PUBLIC;
REVOKE ALL ON FUNCTION reorder_products_atomic FROM anon;
REVOKE ALL ON FUNCTION reorder_products_atomic FROM authenticated;

GRANT EXECUTE ON FUNCTION create_product_atomic TO service_role;
GRANT EXECUTE ON FUNCTION update_product_atomic TO service_role;
GRANT EXECUTE ON FUNCTION archive_product_atomic TO service_role;
GRANT EXECUTE ON FUNCTION reorder_products_atomic TO service_role;
