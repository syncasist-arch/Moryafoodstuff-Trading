"use server";

import { verifyAdminSession } from "@/lib/auth/verifyAdminSession";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createServiceRoleClient } from "@/lib/supabase/service";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

export async function updateQuotationStatusAction(
  quotationId: string,
  newStatus: string,
  internalNotes?: string
) {
  // 1. Independent RBAC Verification
  const { admin } = await verifyAdminSession("admin");

  const headerList = await headers();
  const clientIp = headerList.get("x-real-ip") || "unknown";

  const supabase = createServiceRoleClient();

  // 2. Atomic Mutation and Audit Write
  const { data, error } = await supabase.rpc("update_quotation_status_atomic", {
    p_quotation_id: quotationId,
    p_new_status: newStatus,
    p_internal_notes: internalNotes || null,
    p_admin_id: admin.id,
    p_ip_address: clientIp,
  });

  if (error) {
    console.error("[updateQuotationStatusAction] RPC Error:", error);
    return { success: false, error: error.message };
  }

  revalidatePath(`/admin/quotations`);
  revalidatePath(`/admin/quotations/${quotationId}`);

  return { success: true, ...data };
}

export async function getAdminQuotationsAction(statusFilter?: string) {
  await verifyAdminSession("viewer"); // Viewers can read quotations

  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("quotations")
    .select("id, reference_no, company_name, contact_person, email, phone, country, status, created_at, updated_at")
    .order("created_at", { ascending: false });

  if (statusFilter && statusFilter !== "all") {
    query = query.eq("status", statusFilter);
  }

  const { data, error } = await query;

  if (error) {
    console.error("[getAdminQuotationsAction] Query Error:", error);
    throw new Error("Failed to load quotations list.");
  }

  return data;
}

export async function getAdminQuotationDetailAction(quotationId: string) {
  await verifyAdminSession("viewer");

  const supabase = await createServerSupabaseClient();

  const { data: quotation, error: quoteError } = await supabase
    .from("quotations")
    .select("*")
    .eq("id", quotationId)
    .single();

  if (quoteError || !quotation) {
    throw new Error("Quotation not found.");
  }

  const { data: items, error: itemsError } = await supabase
    .from("quotation_items")
    .select("*")
    .eq("quotation_id", quotationId)
    .order("created_at", { ascending: true });

  if (itemsError) {
    throw new Error("Failed to load quotation line items.");
  }

  return {
    quotation,
    items: items || [],
  };
}
