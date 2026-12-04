-- =============================================================================
-- Morya Foodstuff Trading LLC - Row Level Security & RBAC Policies
-- Migration: 20261117000002_rls_policies.sql
-- =============================================================================

-- Enable RLS across all tables
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_reference_counters ENABLE ROW LEVEL SECURITY;

-- Helper Functions (SECURITY DEFINER with safe search_path)
CREATE OR REPLACE FUNCTION get_current_admin_role()
RETURNS VARCHAR AS $$
DECLARE
    v_role VARCHAR;
BEGIN
    SELECT role INTO v_role
    FROM public.admin_users
    WHERE id = auth.uid() AND is_active = true;
    RETURN v_role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION is_active_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN get_current_admin_role() IN ('super_admin', 'admin', 'viewer');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION is_manager_or_higher()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN get_current_admin_role() IN ('super_admin', 'admin');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN get_current_admin_role() = 'super_admin';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

-- -----------------------------------------------------------------------------
-- 1. PRODUCTS POLICIES
-- -----------------------------------------------------------------------------
CREATE POLICY "products_public_select"
ON products FOR SELECT
USING (is_published = true);

CREATE POLICY "products_admin_select"
ON products FOR SELECT
USING (is_active_admin());

CREATE POLICY "products_manager_insert"
ON products FOR INSERT
WITH CHECK (is_manager_or_higher());

CREATE POLICY "products_manager_update"
ON products FOR UPDATE
USING (is_manager_or_higher())
WITH CHECK (is_manager_or_higher());

CREATE POLICY "products_manager_delete"
ON products FOR DELETE
USING (is_manager_or_higher());

-- -----------------------------------------------------------------------------
-- 2. QUOTATIONS POLICIES (ZERO PUBLIC ACCESS)
-- -----------------------------------------------------------------------------
CREATE POLICY "quotations_admin_select"
ON quotations FOR SELECT
USING (is_active_admin());

CREATE POLICY "quotations_manager_update"
ON quotations FOR UPDATE
USING (is_manager_or_higher())
WITH CHECK (is_manager_or_higher());

CREATE POLICY "quotations_superadmin_delete"
ON quotations FOR DELETE
USING (is_super_admin());

-- Note: NO public INSERT policy exists. Insertions happen strictly via submit_quotation_atomic RPC.

-- -----------------------------------------------------------------------------
-- 3. QUOTATION ITEMS POLICIES (ZERO PUBLIC ACCESS)
-- -----------------------------------------------------------------------------
CREATE POLICY "quotation_items_admin_select"
ON quotation_items FOR SELECT
USING (is_active_admin());

CREATE POLICY "quotation_items_superadmin_delete"
ON quotation_items FOR DELETE
USING (is_super_admin());

-- -----------------------------------------------------------------------------
-- 4. CONTACT INQUIRIES POLICIES (ZERO PUBLIC ACCESS)
-- -----------------------------------------------------------------------------
CREATE POLICY "contact_inquiries_admin_select"
ON contact_inquiries FOR SELECT
USING (is_active_admin());

CREATE POLICY "contact_inquiries_manager_update"
ON contact_inquiries FOR UPDATE
USING (is_manager_or_higher())
WITH CHECK (is_manager_or_higher());

CREATE POLICY "contact_inquiries_superadmin_delete"
ON contact_inquiries FOR DELETE
USING (is_super_admin());

-- -----------------------------------------------------------------------------
-- 5. NOTIFICATION OUTBOX POLICIES (ZERO PUBLIC ACCESS)
-- -----------------------------------------------------------------------------
CREATE POLICY "outbox_admin_select"
ON notification_outbox FOR SELECT
USING (is_active_admin());

-- -----------------------------------------------------------------------------
-- 6. ADMIN USERS POLICIES (NON-RECURSIVE)
-- -----------------------------------------------------------------------------
CREATE POLICY "admin_users_read_self"
ON admin_users FOR SELECT
USING (auth.uid() = id OR is_super_admin());

CREATE POLICY "admin_users_superadmin_insert"
ON admin_users FOR INSERT
WITH CHECK (is_super_admin());

CREATE POLICY "admin_users_superadmin_update"
ON admin_users FOR UPDATE
USING (is_super_admin())
WITH CHECK (is_super_admin());

CREATE POLICY "admin_users_superadmin_delete"
ON admin_users FOR DELETE
USING (is_super_admin());

-- Self-Role-Escalation Prevention Trigger
CREATE OR REPLACE FUNCTION prevent_admin_self_escalation()
RETURNS TRIGGER AS $$
BEGIN
    IF auth.uid() = OLD.id AND NEW.role <> OLD.role THEN
        RAISE EXCEPTION 'Security Violation: Administrators are not permitted to alter their own role.';
    END IF;

    IF auth.uid() = OLD.id AND NEW.is_active <> OLD.is_active THEN
        RAISE EXCEPTION 'Security Violation: Administrators are not permitted to change their own active status.';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

CREATE TRIGGER trg_protect_admin_self_escalation
BEFORE UPDATE ON admin_users
FOR EACH ROW EXECUTE FUNCTION prevent_admin_self_escalation();

-- -----------------------------------------------------------------------------
-- 7. AUDIT LOGS POLICIES (STRICT APPEND-ONLY)
-- -----------------------------------------------------------------------------
CREATE POLICY "audit_logs_admin_select"
ON audit_logs FOR SELECT
USING (is_active_admin());

REVOKE UPDATE, DELETE ON audit_logs FROM PUBLIC, authenticated, anon;
