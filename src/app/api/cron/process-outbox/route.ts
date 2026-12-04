import { type NextRequest, NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/service";
import { Resend } from "resend";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  // Verify Bearer Token
  const authHeader = request.headers.get("authorization");
  const expectedSecret = process.env.CRON_SECRET;

  if (!expectedSecret || authHeader !== `Bearer ${expectedSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceRoleClient();
  const resendApiKey = process.env.RESEND_API_KEY;
  const senderEmail = process.env.NOTIFICATION_SENDER_EMAIL || "notifications@your-domain-placeholder.com";

  const workerId = `worker-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

  // 1. Claim Batch via Stored Procedure with FOR UPDATE SKIP LOCKED
  const { data: claimedMessages, error: claimError } = await supabase.rpc(
    "claim_outbox_batch",
    {
      p_batch_size: 10,
      p_worker_id: workerId,
    }
  );

  if (claimError) {
    console.error("[process-outbox] Claim Error:", claimError);
    return NextResponse.json({ error: claimError.message }, { status: 500 });
  }

  if (!claimedMessages || claimedMessages.length === 0) {
    return NextResponse.json({ processed: 0, message: "Outbox empty." });
  }

  if (!resendApiKey || resendApiKey.includes("placeholder")) {
    // Record failure due to unconfigured Resend credentials
    for (const msg of claimedMessages) {
      await supabase.rpc("mark_outbox_failed", {
        p_id: msg.id,
        p_error_log: "Resend API key not configured in environment.",
      });
    }
    return NextResponse.json({
      processed: claimedMessages.length,
      warning: "Resend API key unconfigured; records flagged as failed.",
    });
  }

  const resend = new Resend(resendApiKey);
  let successCount = 0;
  let failureCount = 0;

  for (const msg of claimedMessages) {
    try {
      const payload = msg.payload as Record<string, unknown>;
      const subject =
        msg.entity_type === "quotation"
          ? `[New Quotation] ${payload.company_name} — Ref: ${payload.reference_no}`
          : `[New Inquiry] ${payload.full_name} — ${payload.subject}`;

      const textBody =
        msg.entity_type === "quotation"
          ? `New commercial quotation received.\nReference: ${payload.reference_no}\nCompany: ${payload.company_name}\nContact: ${payload.contact_person}\nEmail: ${payload.email}\nItem Count: ${payload.item_count}`
          : `New contact inquiry received.\nFrom: ${payload.full_name}\nCompany: ${payload.company_name || "N/A"}\nEmail: ${payload.email}\nSubject: ${payload.subject}`;

      const { error: sendError } = await resend.emails.send({
        from: senderEmail,
        to: [msg.recipient],
        subject,
        text: textBody,
        headers: {
          "Idempotency-Key": msg.idempotency_key,
        },
      });

      if (sendError) {
        await supabase.rpc("mark_outbox_failed", {
          p_id: msg.id,
          p_error_log: sendError.message,
        });
        failureCount++;
      } else {
        await supabase.rpc("mark_outbox_sent", { p_id: msg.id });
        successCount++;
      }
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Unknown send error";
      await supabase.rpc("mark_outbox_failed", {
        p_id: msg.id,
        p_error_log: errMsg,
      });
      failureCount++;
    }
  }

  return NextResponse.json({
    processed: claimedMessages.length,
    success: successCount,
    failed: failureCount,
  });
}
