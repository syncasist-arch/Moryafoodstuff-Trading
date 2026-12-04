"use server";

import { z } from "zod";
import { quotationFormSchema, type QuotationFormInput } from "@/lib/validations/quotation.schema";
import { enforceRateLimit } from "@/lib/security/rateLimiter";
import { createServiceRoleClient } from "@/lib/supabase/service";

export type SubmitQuotationResult =
  | { success: true; reference_no: string; quotation_id?: string }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

export async function submitQuotationAction(
  rawInput: QuotationFormInput
): Promise<SubmitQuotationResult> {
  try {
    // 1. Server-Side Zod Validation (Sanitized field validation errors preserved)
    const parsed = quotationFormSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        error: "Please correct the errors in the quotation form.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const data = parsed.data;

    // 2. Anti-Spam Honeypot Bot Trap
    if (data.mft_business_fax && data.mft_business_fax.trim().length > 0) {
      // Return synthetic generic success without database write, email dispatch, or revealing spam detection
      return {
        success: true,
        reference_no: "MFT-INQUIRY-RECEIVED",
      };
    }

    // 3. Concurrency-Safe Persistent Rate Limiter (Fail-Closed)
    await enforceRateLimit({
      endpoint: "submit_quotation",
      maxRequests: 5,
      windowSeconds: 900, // 5 requests per 15 minutes
    });

    // 4. Server-Trusted Notification Recipient Validation (Required & Server-Side Only)
    const rawRecipient = process.env.QUOTATION_NOTIFICATION_RECIPIENT?.trim();
    const recipientValidation = z.string().email().safeParse(rawRecipient);

    if (!recipientValidation.success || !rawRecipient) {
      console.error(
        "[submitQuotationAction] Configuration Error: QUOTATION_NOTIFICATION_RECIPIENT is missing or invalid in server environment."
      );
      return {
        success: false,
        error: "Quotation submission is temporarily unavailable. Please try again later or contact our trading desk directly.",
      };
    }

    const trustedRecipient = recipientValidation.data;

    // 5. Atomic RPC Execution via Trusted Service Role Client
    const supabase = createServiceRoleClient();

    const { data: rpcResult, error: rpcError } = await supabase.rpc(
      "submit_quotation_atomic",
      {
        p_company_name: data.company_name,
        p_contact_person: data.contact_person,
        p_email: data.email,
        p_phone: data.phone || null,
        p_country: data.country,
        p_general_notes: data.general_notes || null,
        p_items: data.items,
        p_trusted_notification_recipient: trustedRecipient,
      }
    );

    if (rpcError) {
      console.error("[submitQuotationAction] Atomic RPC Failed:", rpcError);
      return {
        success: false,
        error: "An error occurred while recording your quotation request. Please verify your selected items or contact our trading desk directly.",
      };
    }

    return {
      success: true,
      reference_no: rpcResult.reference_no,
      quotation_id: rpcResult.quotation_id,
    };
  } catch (err: unknown) {
    console.error("[submitQuotationAction] Execution Error:", err);
    const isRateLimit =
      err instanceof Error && err.message.toLowerCase().includes("rate limit");

    return {
      success: false,
      error: isRateLimit
        ? "Too many requests. Please wait a few moments before submitting again."
        : "Service temporarily unavailable. Please try again later or contact our trading desk directly.",
    };
  }
}
