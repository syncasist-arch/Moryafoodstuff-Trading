"use server";

import { z } from "zod";
import { verifyAdminSession } from "@/lib/auth/verifyAdminSession";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createServiceRoleClient } from "@/lib/supabase/service";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

const allowedQuotationStatuses = [
  "submitted",
  "under_review",
  "quoted",
  "accepted",
  "declined",
] as const;

const updateQuotationStatusSchema = z.object({
  quotationId: z.string().uuid("Invalid quotation ID."),
  newStatus: z.enum(allowedQuotationStatuses, {
    errorMap: () => ({ message: "Invalid quotation status." }),
  }),
  internalNotes: z
    .string()
    .max(2000, "Internal notes cannot exceed 2000 characters.")
    .optional(),
});

const quotationIdSchema = z.string().uuid("Invalid quotation ID.");

export async function updateQuotationStatusAction(
  quotationId: string,
  newStatus: string,
  internalNotes?: string
) {
  // 1. Independent RBAC Verification
  const { admin } = await verifyAdminSession("admin");

  const parsed = updateQuotationStatusSchema.safeParse({
    quotationId,
    newStatus,
    internalNotes,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.errors.map((e) => e.message).join("; "),
    };
  }

  const headerList = await headers();
  const clientIp =
    headerList.get("x-real-ip") ||
    headerList.get("x-forwarded-for")?.split(",").pop()?.trim() ||
    "unknown";

  const supabase = createServiceRoleClient();

  // 2. Atomic Mutation and Audit Write
  const { data, error } = await supabase.rpc("update_quotation_status_atomic", {
    p_quotation_id: parsed.data.quotationId,
    p_new_status: parsed.data.newStatus,
    p_internal_notes: parsed.data.internalNotes || null,
    p_admin_id: admin.id,
    p_ip_address: clientIp,
  });

  if (error) {
    console.error("[updateQuotationStatusAction] RPC Error:", error);
    return { success: false, error: "Failed to update quotation status." };
  }

  revalidatePath(`/admin/quotations`);
  revalidatePath(`/admin/quotations/${parsed.data.quotationId}`);

  return { success: true, ...data };
}

export async function getAdminQuotationsAction(statusFilter?: string) {
  await verifyAdminSession("viewer"); // Viewers can read quotations

  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("quotations")
    .select(
      "id, reference_no, company_name, contact_person, email, phone, country, status, created_at, updated_at"
    )
    .order("created_at", { ascending: false });

  if (
    statusFilter &&
    statusFilter !== "all" &&
    (allowedQuotationStatuses as readonly string[]).includes(statusFilter)
  ) {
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

  const parsedId = quotationIdSchema.safeParse(quotationId);
  if (!parsedId.success) {
    throw new Error("Invalid quotation ID.");
  }

  const supabase = await createServerSupabaseClient();

  const { data: quotation, error: quoteError } = await supabase
    .from("quotations")
    .select("*")
    .eq("id", parsedId.data)
    .single();

  if (quoteError || !quotation) {
    throw new Error("Quotation not found.");
  }

  const { data: items, error: itemsError } = await supabase
    .from("quotation_items")
    .select("*")
    .eq("quotation_id", parsedId.data)
    .order("created_at", { ascending: true });

  if (itemsError) {
    throw new Error("Failed to load quotation line items.");
  }

  return {
    quotation,
    items: items || [],
  };
}
