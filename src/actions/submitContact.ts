"use server";

import { z } from "zod";
import { contactFormSchema, type ContactFormInput } from "@/lib/validations/contact.schema";
import { enforceRateLimit } from "@/lib/security/rateLimiter";
import { createServiceRoleClient } from "@/lib/supabase/service";

export type SubmitContactResult =
  | { success: true; inquiry_id?: string }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

export async function submitContactAction(
  rawInput: ContactFormInput
): Promise<SubmitContactResult> {
  try {
    const parsed = contactFormSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        error: "Please correct the errors in the inquiry form.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const data = parsed.data;

    // Honeypot check
    if (data.mft_business_fax && data.mft_business_fax.trim().length > 0) {
      return { success: true };
    }

    // Rate limit
    await enforceRateLimit({
      endpoint: "submit_contact",
      maxRequests: 5,
      windowSeconds: 900,
    });

    const rawRecipient = process.env.QUOTATION_NOTIFICATION_RECIPIENT?.trim();
    const recipientValidation = z.string().email().safeParse(rawRecipient);

    if (!recipientValidation.success || !rawRecipient) {
      console.error(
        "[submitContactAction] Configuration Error: QUOTATION_NOTIFICATION_RECIPIENT is missing or invalid in server environment."
      );
      return {
        success: false,
        error: "Message submission is temporarily unavailable. Please try again later or contact us directly.",
      };
    }

    const trustedRecipient = recipientValidation.data;

    const supabase = createServiceRoleClient();

    const { data: rpcResult, error: rpcError } = await supabase.rpc(
      "submit_contact_atomic",
      {
        p_full_name: data.full_name,
        p_company_name: data.company_name || null,
        p_email: data.email,
        p_phone: data.phone || null,
        p_subject: data.subject,
        p_message: data.message,
        p_trusted_notification_recipient: trustedRecipient,
      }
    );

    if (rpcError) {
      console.error("[submitContactAction] RPC Error:", rpcError);
      return {
        success: false,
        error: "An error occurred while submitting your message. Please try again or contact us directly.",
      };
    }

    return {
      success: true,
      inquiry_id: rpcResult.inquiry_id,
    };
  } catch (err: unknown) {
    console.error("[submitContactAction] Execution Error:", err);
    const isRateLimit =
      err instanceof Error && err.message.toLowerCase().includes("rate limit");

    return {
      success: false,
      error: isRateLimit
        ? "Too many requests. Please wait a few moments before submitting again."
        : "Service temporarily unavailable. Please try again later.",
    };
  }
}
