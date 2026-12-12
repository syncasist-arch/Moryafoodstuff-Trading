import { type NextRequest, NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/service";
import { Resend } from "resend";
import {
  buildContactEmail,
  buildQuotationEmail,
  type QuotationLineItemRecord,
} from "@/lib/email/templates";

export const dynamic = "force-dynamic";

function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return "https://www.moryafoodstuff.com";
  return raw.replace(/\/+$/, "");
}

export async function GET(request: NextRequest) {
  // Verify Bearer Token
  const authHeader = request.headers.get("authorization");
  const expectedSecret = process.env.CRON_SECRET;

  if (!expectedSecret || authHeader !== `Bearer ${expectedSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceRoleClient();
  const resendApiKey = process.env.RESEND_API_KEY;
  const senderEmail =
    process.env.NOTIFICATION_SENDER_EMAIL || "Morya Trading Desk <notifications@moryafoodstuff.com>";
  const siteUrl = resolveSiteUrl();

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
    return NextResponse.json({ error: "Failed to claim outbox batch." }, { status: 500 });
  }

  if (!claimedMessages || claimedMessages.length === 0) {
    return NextResponse.json({ processed: 0, message: "Outbox empty." });
  }

  if (!resendApiKey || resendApiKey.includes("placeholder")) {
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
      const payload = (msg.payload || {}) as Record<string, unknown>;
      let emailContent: { subject: string; html: string; text: string };
      let buyerReplyTo: string | undefined;

      if (msg.entity_type === "quotation") {
        const [{ data: quote }, { data: items }] = await Promise.all([
          supabase
            .from("quotations")
            .select(
              "id, reference_no, company_name, contact_person, email, phone, country, general_notes, created_at"
            )
            .eq("id", msg.entity_id)
            .maybeSingle(),
          supabase
            .from("quotation_items")
            .select(
              "product_name_snapshot, quantity, unit, product_specific_requirements, packaging_requirements"
            )
            .eq("quotation_id", msg.entity_id)
            .order("created_at", { ascending: true }),
        ]);

        const buyerEmail = String(quote?.email || payload.email || "");
        if (buyerEmail.includes("@")) buyerReplyTo = buyerEmail;

        emailContent = buildQuotationEmail({
          quotationId: String(quote?.id || msg.entity_id),
          referenceNo: String(quote?.reference_no || payload.reference_no || "N/A"),
          companyName: String(quote?.company_name || payload.company_name || "Commercial Buyer"),
          contactPerson: String(quote?.contact_person || payload.contact_person || "Authorized Contact"),
          email: buyerEmail || "N/A",
          phone: quote?.phone || null,
          country: quote?.country || null,
          generalNotes: quote?.general_notes || null,
          createdAt: quote?.created_at || msg.created_at,
          items: (items as QuotationLineItemRecord[] | null) || [],
          siteUrl,
        });
      } else {
        const { data: inquiry } = await supabase
          .from("contact_inquiries")
          .select("id, full_name, company_name, email, phone, subject, message, created_at")
          .eq("id", msg.entity_id)
          .maybeSingle();

        const senderContactEmail = String(inquiry?.email || payload.email || "");
        if (senderContactEmail.includes("@")) buyerReplyTo = senderContactEmail;

        emailContent = buildContactEmail({
          inquiryId: String(inquiry?.id || msg.entity_id),
          fullName: String(inquiry?.full_name || payload.full_name || "Visitor"),
          companyName: inquiry?.company_name || (payload.company_name ? String(payload.company_name) : null),
          email: senderContactEmail || "N/A",
          phone: inquiry?.phone || null,
          subject: String(inquiry?.subject || payload.subject || "Commercial Inquiry"),
          message: String(inquiry?.message || "Please review full message in the Admin portal."),
          createdAt: inquiry?.created_at || msg.created_at,
          siteUrl,
        });
      }

      const { error: sendError } = await resend.emails.send({
        from: senderEmail,
        to: [msg.recipient],
        replyTo: buyerReplyTo,
        subject: emailContent.subject,
        html: emailContent.html,
        text: emailContent.text,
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
