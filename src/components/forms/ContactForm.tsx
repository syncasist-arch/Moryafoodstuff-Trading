"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactFormSchema, type ContactFormInput } from "@/lib/validations/contact.schema";
import { submitContactAction } from "@/actions/submitContact";
import { CheckCircle, AlertCircle, Loader2, Send } from "lucide-react";

export function ContactForm() {
  const [isSuccess, setIsSuccess] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormInput>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      full_name: "",
      company_name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
      mft_business_fax: "",
    },
  });

  const onSubmit = async (data: ContactFormInput) => {
    setIsSubmitting(true);
    setGlobalError(null);

    try {
      const result = await submitContactAction(data);
      if (!result.success) {
        setGlobalError(result.error);
      } else {
        setIsSuccess(true);
        reset();
      }
    } catch {
      setGlobalError("An unexpected error occurred. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="bg-white border border-border p-8 sm:p-10 rounded-sm shadow-xs text-center space-y-4">
        <div className="w-14 h-14 bg-forest/10 rounded-full flex items-center justify-center mx-auto text-forest">
          <CheckCircle className="w-8 h-8 text-forest" />
        </div>
        <h2 className="font-heading text-2xl font-bold text-forest">Message Dispatched</h2>
        <p className="text-sm text-charcoal/70 max-w-md mx-auto">
          Thank you for reaching out to Morya Foodstuff Trading LLC. Your inquiry has been routed to
          our trading desk.
        </p>
        <button
          type="button"
          onClick={() => setIsSuccess(false)}
          className="text-xs font-semibold uppercase tracking-wider text-forest hover:text-gold underline pt-2"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 bg-white border border-border p-6 sm:p-8 rounded-sm shadow-xs">
      {globalError && (
        <div className="bg-terracotta/10 border border-terracotta/30 p-4 rounded-sm flex items-start space-x-3 text-terracotta-dark text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{globalError}</span>
        </div>
      )}

      {/* Honeypot field */}
      <input
        type="text"
        aria-hidden="true"
        tabIndex={-1}
        autoComplete="off"
        style={{ position: "absolute", left: "-9999px", opacity: 0 }}
        {...register("mft_business_fax")}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1.5">
            Full Name *
          </label>
          <input
            type="text"
            placeholder="Your name"
            className="w-full px-3.5 py-2.5 text-sm bg-ivory-light border border-border rounded-sm focus:outline-none focus:border-forest"
            {...register("full_name")}
          />
          {errors.full_name && (
            <p className="text-xs text-terracotta mt-1">{errors.full_name.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1.5">
            Company Name
          </label>
          <input
            type="text"
            placeholder="Entity or trade name"
            className="w-full px-3.5 py-2.5 text-sm bg-ivory-light border border-border rounded-sm focus:outline-none focus:border-forest"
            {...register("company_name")}
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1.5">
            Corporate Email *
          </label>
          <input
            type="email"
            placeholder="name@company.com"
            className="w-full px-3.5 py-2.5 text-sm bg-ivory-light border border-border rounded-sm focus:outline-none focus:border-forest"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs text-terracotta mt-1">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1.5">
            Phone Number
          </label>
          <input
            type="tel"
            placeholder="+971 00 000 0000"
            className="w-full px-3.5 py-2.5 text-sm bg-ivory-light border border-border rounded-sm focus:outline-none focus:border-forest"
            {...register("phone")}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1.5">
            Subject *
          </label>
          <input
            type="text"
            placeholder="Inquiry topic"
            className="w-full px-3.5 py-2.5 text-sm bg-ivory-light border border-border rounded-sm focus:outline-none focus:border-forest"
            {...register("subject")}
          />
          {errors.subject && (
            <p className="text-xs text-terracotta mt-1">{errors.subject.message}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1.5">
            Message *
          </label>
          <textarea
            rows={5}
            placeholder="Please detail your commercial inquiry or question."
            className="w-full px-3.5 py-2.5 text-sm bg-ivory-light border border-border rounded-sm focus:outline-none focus:border-forest"
            {...register("message")}
          />
          {errors.message && (
            <p className="text-xs text-terracotta mt-1">{errors.message.message}</p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full inline-flex items-center justify-center px-6 py-3.5 rounded-sm text-sm font-semibold bg-forest text-ivory hover:bg-forest-light disabled:opacity-50 transition-all shadow-sm"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Transmitting...
          </>
        ) : (
          <>
            <Send className="w-4 h-4 mr-2" />
            Send Commercial Inquiry
          </>
        )}
      </button>
    </form>
  );
}
