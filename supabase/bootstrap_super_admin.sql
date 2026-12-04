-- =============================================================================
-- Morya Foodstuff Trading LLC - Super Admin Bootstrap Script
-- Executed ONCE via Supabase CLI or Database Console with environment parameters
-- =============================================================================

DO $$
DECLARE
    v_admin_email VARCHAR(255) := current_setting('app.initial_admin_email', true);
    v_temp_password VARCHAR(255) := current_setting('app.initial_admin_secret', true);
    v_admin_user_id UUID := gen_random_uuid();
BEGIN
    -- Fallback to random secure credentials if not supplied via session configuration
    IF v_admin_email IS NULL OR v_admin_email = '' THEN
        v_admin_email := 'admin-bootstrap@' || encode(gen_random_bytes(6), 'hex') || '.internal';
    END IF;

    IF v_temp_password IS NULL OR v_temp_password = '' THEN
        v_temp_password := encode(gen_random_bytes(24), 'base64');
    END IF;

    -- Abort if a super_admin account already exists in the system
    IF EXISTS (SELECT 1 FROM admin_users WHERE role = 'super_admin') THEN
        RAISE NOTICE 'Bootstrap Aborted: A super_admin account already exists in the system.';
        RETURN;
    END IF;

    -- 1. Create User in Supabase auth.users
    INSERT INTO auth.users (
        instance_id,
        id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        raw_app_meta_data,
        raw_user_meta_data,
        created_at,
        updated_at
    ) VALUES (
        '00000000-0000-0000-0000-000000000000',
        v_admin_user_id,
        'authenticated',
        'authenticated',
        v_admin_email,
        crypt(v_temp_password, gen_salt('bf', 12)),
        now(),
        '{"provider":"email","providers":["email"]}',
        '{"full_name":"Initial Super Administrator"}',
        now(),
        now()
    );

    -- 2. Link User in public.admin_users
    INSERT INTO public.admin_users (
        id,
        email,
        role,
        full_name,
        is_active
    ) VALUES (
        v_admin_user_id,
        v_admin_email,
        'super_admin',
        'Initial Super Administrator',
        true
    );

    -- 3. Log One-Time Audit Record
    INSERT INTO public.audit_logs (
        admin_id,
        action,
        target_entity,
        target_id,
        metadata
    ) VALUES (
        v_admin_user_id,
        'system.bootstrap_super_admin',
        'admin_users',
        v_admin_user_id,
        jsonb_build_object('email', v_admin_email, 'timestamp', now())
    );

    RAISE NOTICE '---------------------------------------------------------';
    RAISE NOTICE 'SUPER ADMIN CREATED SUCCESSFULLY';
    RAISE NOTICE 'Email: %', v_admin_email;
    RAISE NOTICE 'Temporary Secret: %', v_temp_password;
    RAISE NOTICE 'SAVE THIS SECRET IMMEDIATELY. IT WILL NOT BE SHOWN AGAIN.';
    RAISE NOTICE '---------------------------------------------------------';
END $$;
