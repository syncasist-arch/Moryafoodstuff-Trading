import { cache } from "react";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type AdminRole = "viewer" | "admin" | "super_admin";

const ROLE_HIERARCHY: Record<AdminRole, number> = {
  viewer: 1,
  admin: 2,
  super_admin: 3,
};

/**
 * Per-request cached authentication & admin lookup.
 * Ensures AdminProtectedLayout, child Server Components, and nested queries
 * during the same HTTP request hit Supabase Auth and `admin_users` ONCE.
 */
const getAuthenticatedAdminSession = cache(async () => {
  const supabase = await createServerSupabaseClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Unauthorized: Invalid or expired session.");
  }

  const { data: adminRecord, error: adminError } = await supabase
    .from("admin_users")
    .select("id, email, role, full_name, is_active")
    .eq("id", user.id)
    .single();

  if (adminError || !adminRecord) {
    throw new Error("Forbidden: Not an authorized administrator account.");
  }

  if (!adminRecord.is_active) {
    throw new Error("Forbidden: This administrator account is currently inactive.");
  }

  return {
    user,
    admin: adminRecord,
  };
});

export async function verifyAdminSession(minimumRequiredRole: AdminRole = "viewer") {
  const { user, admin } = await getAuthenticatedAdminSession();

  const userRoleLevel = ROLE_HIERARCHY[admin.role as AdminRole] || 0;
  const requiredRoleLevel = ROLE_HIERARCHY[minimumRequiredRole];

  if (userRoleLevel < requiredRoleLevel) {
    throw new Error(
      `Forbidden: Insufficient privileges. Required role: ${minimumRequiredRole}, Current role: ${admin.role}.`
    );
  }

  return {
    user,
    admin,
  };
}
