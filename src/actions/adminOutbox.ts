"use server";

import { z } from "zod";
import { verifyAdminSession } from "@/lib/auth/verifyAdminSession";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createServiceRoleClient } from "@/lib/supabase/service";
import { revalidatePath } from "next/cache";

const outboxIdSchema = z.string().uuid("Invalid outbox record ID.");
const allowedOutboxStatuses = ["pending", "processing", "sent", "failed", "dead_letter"] as const;

export async function triggerOutboxRetryAction(outboxId: string) {
  const { admin } = await verifyAdminSession("admin");

  const parsedId = outboxIdSchema.safeParse(outboxId);
  if (!parsedId.success) {
    return { success: false, error: "Invalid outbox record ID." };
  }

  const supabase = createServiceRoleClient();

  const { data, error } = await supabase.rpc("trigger_outbox_retry_atomic", {
    p_outbox_id: parsedId.data,
    p_admin_id: admin.id,
  });

  if (error) {
    console.error("[triggerOutboxRetryAction] RPC Error:", error);
    return { success: false, error: "Failed to trigger outbox retry." };
  }

  revalidatePath("/admin/outbox");
  return { success: true, ...data };
}

export async function getOutboxDiagnosticsAction(statusFilter?: string) {
  const [, supabase] = await Promise.all([
    verifyAdminSession("viewer"),
    createServerSupabaseClient(),
  ]);

  let query = supabase
    .from("notification_outbox")
    .select(
      "id, entity_type, recipient, status, retry_count, max_retries, last_attempted_at, error_log, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(50);

  if (
    statusFilter &&
    statusFilter !== "all" &&
    (allowedOutboxStatuses as readonly string[]).includes(statusFilter)
  ) {
    query = query.eq("status", statusFilter);
  }

  const { data, error } = await query;

  if (error) {
    console.error("[getOutboxDiagnosticsAction] Query Error:", error);
    throw new Error("Failed to load notification outbox.");
  }

  return data || [];
}
