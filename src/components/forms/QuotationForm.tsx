"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  quotationFormSchema,
  type QuotationFormInput,
  allowedQuotationUnits,
} from "@/lib/validations/quotation.schema";
import { submitQuotationAction } from "@/actions/submitQuotation";
import { PRODUCT_CATEGORIES } from "@/lib/config/categories";
import { Plus, Trash2, CheckCircle, AlertCircle, Loader2, FileText } from "lucide-react";
import Link from "next/link";

export interface QuotationProductOption {
  id: string;
  name: string;
  slug: string;
  category: string;
}

interface QuotationFormProps {
  initialProductName?: string;
  availableProducts?: QuotationProductOption[];
}

export function QuotationForm({ initialProductName, availableProducts }: QuotationFormProps) {
  const searchParams = useSearchParams();
  const urlProductParam = searchParams.get("product");
  const targetProductQuery = initialProductName || urlProductParam || undefined;

  const [submissionSuccess, setSubmissionSuccess] = useState<string | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const productsList = availableProducts || [];

  // Determine initial product ID dynamically from available products
  const matchedProduct = targetProductQuery
    ? productsList.find(
        (p) =>
          p.name.toLowerCase() === targetProductQuery.toLowerCase() ||
          p.slug.toLowerCase() === targetProductQuery.toLowerCase()
      )
    : undefined;

  const defaultProductId = matchedProduct ? matchedProduct.id : productsList[0]?.id || "";

  // Group commodities by the 7 official categories for structured B2B selection
  const groupedProducts = PRODUCT_CATEGORIES.map((cat) => ({
    label: cat.name,
    items: productsList.filter(
      (p) => p.category.toLowerCase() === cat.name.toLowerCase()
    ),
  })).filter((group) => group.items.length > 0);

  const ungroupedProducts = productsList.filter(
    (p) =>
      !PRODUCT_CATEGORIES.some(
        (cat) => cat.name.toLowerCase() === p.category.toLowerCase()
      )
  );

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<QuotationFormInput>({
    resolver: zodResolver(quotationFormSchema),
    defaultValues: {
      company_name: "",
      contact_person: "",
      email: "",
      phone: "",
      country: "United Arab Emirates",
      general_notes: "",
      mft_business_fax: "",
      items: [
        {
          product_id: defaultProductId,
          quantity: 1,
          unit: "MT",
          product_specific_requirements: "",
          packaging_requirements: "",
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const onSubmit = async (data: QuotationFormInput) => {
    setIsSubmitting(true);
    setGlobalError(null);

    try {
      const result = await submitQuotationAction(data);

      if (!result.success) {
        setGlobalError(result.error);
      } else {
        setSubmissionSuccess(result.reference_no);
      }
    } catch {
      setGlobalError("An unexpected error occurred. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submissionSuccess) {
    return (
      <div className="bg-white border border-border p-8 sm:p-12 rounded-sm shadow-xs text-center space-y-6">
        <div className="w-16 h-16 bg-forest/10 rounded-full flex items-center justify-center mx-auto text-forest">
          <CheckCircle className="w-10 h-10 text-forest" />
        </div>
        <div className="space-y-2">
          <h2 className="font-heading text-3xl font-bold text-forest">
            Quotation Request Received
          </h2>
          <p className="text-sm text-charcoal/70 max-w-lg mx-auto leading-relaxed">
            Your commercial quotation request has been recorded. Please retain the reference number for future correspondence.
          </p>
        </div>

        <div className="bg-ivory p-6 rounded-sm border border-border inline-block max-w-md w-full">
          <p className="text-xs font-semibold uppercase tracking-wider text-charcoal/60">
            Quotation Reference Number
          </p>
          <p className="font-heading text-2xl sm:text-3xl font-bold text-forest tracking-wider mt-1">
            {submissionSuccess}
          </p>
          <p className="text-[11px] text-charcoal/50 mt-2">
            Please retain this reference number for all future correspondence.
          </p>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/products"
            className="text-xs font-semibold uppercase tracking-wider text-forest hover:text-gold transition-colors"
          >
            &larr; Return to Catalogue
          </Link>
          <button
            type="button"
            onClick={() => setSubmissionSuccess(null)}
            className="text-xs font-semibold uppercase tracking-wider text-charcoal/70 hover:text-charcoal underline"
          >
            Submit Another Request
          </button>
        </div>
      </div>
    );
  }

  if (productsList.length === 0) {
    return (
      <div className="bg-white border border-border p-8 rounded-sm text-center max-w-xl mx-auto space-y-4 shadow-xs">
        <div className="w-12 h-12 rounded-sm bg-forest/10 flex items-center justify-center text-forest mx-auto">
          <FileText className="w-6 h-6 text-forest" />
        </div>
        <h2 className="font-heading text-xl font-bold text-charcoal">
          Quotation Desk Notice
        </h2>
        <p className="text-sm text-charcoal/70 leading-relaxed">
          No commodity catalogues are currently published for direct online quotation.
          Please submit your commercial inquiry directly through our trading desk.
        </p>
        <div className="pt-2">
          <Link
            href="/contact"
            className="inline-flex items-center px-6 py-2.5 rounded-sm text-xs font-semibold uppercase tracking-wider bg-forest text-ivory hover:bg-forest-light transition-colors"
          >
            Contact Trading Desk
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
      {/* Global Error Notice */}
      {globalError && (
        <div className="bg-terracotta/10 border border-terracotta/30 p-4 rounded-sm flex items-start space-x-3 text-terracotta-dark text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{globalError}</span>
        </div>
      )}

      {/* Honeypot Anti-Spam Field */}
      <input
        type="text"
        aria-hidden="true"
        tabIndex={-1}
        autoComplete="off"
        style={{ position: "absolute", left: "-9999px", opacity: 0 }}
        {...register("mft_business_fax")}
      />

      {/* SECTION 1: Commercial Header Details */}
      <div className="bg-white border border-border p-6 sm:p-8 rounded-sm shadow-xs space-y-6">
        <div className="border-b border-border pb-4">
          <h2 className="font-heading text-2xl font-bold text-forest">
            1. Commercial Buyer Information
          </h2>
          <p className="text-xs text-charcoal/70 mt-1">
            Official business details for quotation documentation.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1.5">
              Company / Entity Name *
            </label>
            <input
              type="text"
              placeholder="e.g., Al Barakah General Trading LLC"
              className="w-full px-3.5 py-2.5 text-sm bg-ivory-light border border-border rounded-sm focus:outline-none focus:border-forest transition-colors"
              {...register("company_name")}
            />
            {errors.company_name && (
              <p className="text-xs text-terracotta mt-1">{errors.company_name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1.5">
              Authorized Contact Person *
            </label>
            <input
              type="text"
              placeholder="e.g., Mohammed Al Qasimi"
              className="w-full px-3.5 py-2.5 text-sm bg-ivory-light border border-border rounded-sm focus:outline-none focus:border-forest transition-colors"
              {...register("contact_person")}
            />
            {errors.contact_person && (
              <p className="text-xs text-terracotta mt-1">{errors.contact_person.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1.5">
              Corporate Email Address *
            </label>
            <input
              type="email"
              placeholder="procurement@company.ae"
              className="w-full px-3.5 py-2.5 text-sm bg-ivory-light border border-border rounded-sm focus:outline-none focus:border-forest transition-colors"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs text-terracotta mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1.5">
              Contact Telephone / Mobile
            </label>
            <input
              type="tel"
              placeholder="+971 50 000 0000"
              className="w-full px-3.5 py-2.5 text-sm bg-ivory-light border border-border rounded-sm focus:outline-none focus:border-forest transition-colors"
              {...register("phone")}
            />
            {errors.phone && (
              <p className="text-xs text-terracotta mt-1">{errors.phone.message}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1.5">
              Operating Country *
            </label>
            <input
              type="text"
              className="w-full px-3.5 py-2.5 text-sm bg-ivory-light border border-border rounded-sm focus:outline-none focus:border-forest transition-colors"
              {...register("country")}
            />
            {errors.country && (
              <p className="text-xs text-terracotta mt-1">{errors.country.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 2: Dynamic Quotation Line Items */}
      <div className="bg-white border border-border p-6 sm:p-8 rounded-sm shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <h2 className="font-heading text-2xl font-bold text-forest">
              2. Commodity Requirements ({fields.length} Line Items)
            </h2>
            <p className="text-xs text-charcoal/70 mt-1">
              Add individual commodities with quantities and required specifications.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              append({
                product_id: productsList[0].id,
                quantity: 1,
                unit: "MT",
                product_specific_requirements: "",
                packaging_requirements: "",
              })
            }
            className="inline-flex items-center px-3.5 py-2 text-xs font-semibold uppercase tracking-wider bg-gold text-charcoal hover:bg-gold-light rounded-sm transition-colors"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            Add Commodity
          </button>
        </div>

        {errors.items?.message && (
          <p className="text-xs text-terracotta font-medium">{errors.items.message}</p>
        )}

        <div className="space-y-6">
          {fields.map((field, index) => (
            <div
              key={field.id}
              className="p-5 bg-ivory/50 border border-border rounded-sm space-y-4 relative"
            >
              <div className="flex items-center justify-between border-b border-border/70 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-forest">
                  Line Item #{index + 1}
                </span>
                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="inline-flex items-center text-xs text-terracotta hover:text-terracotta-dark"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1" />
                    Remove
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Product Selection */}
                <div>
                  <label className="block text-xs font-medium text-charcoal mb-1">
                    Commodity *
                  </label>
                  <select
                    className="w-full px-3 py-2 text-sm bg-white border border-border rounded-sm focus:outline-none focus:border-forest"
                    {...register(`items.${index}.product_id`)}
                  >
                    {groupedProducts.map((group) => (
                      <optgroup key={group.label} label={group.label}>
                        {group.items.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                    {ungroupedProducts.length > 0 && (
                      <optgroup label="Additional Commodities">
                        {ungroupedProducts.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>

                {/* Quantity Input */}
                <div>
                  <label className="block text-xs font-medium text-charcoal mb-1">
                    Volume / Quantity *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="e.g., 20"
                    className="w-full px-3 py-2 text-sm bg-white border border-border rounded-sm focus:outline-none focus:border-forest"
                    {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                  />
                  {errors.items?.[index]?.quantity && (
                    <p className="text-[11px] text-terracotta mt-0.5">
                      {errors.items[index]?.quantity?.message}
                    </p>
                  )}
                </div>

                {/* Unit Selection */}
                <div>
                  <label className="block text-xs font-medium text-charcoal mb-1">
                    Trade Unit *
                  </label>
                  <select
                    className="w-full px-3 py-2 text-sm bg-white border border-border rounded-sm focus:outline-none focus:border-forest"
                    {...register(`items.${index}.unit`)}
                  >
                    {allowedQuotationUnits.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Product Requirements */}
                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-charcoal mb-1">
                    Commodity Sizing / Cut Requirements (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Specific cut, unpolished, or sorting preferences"
                    className="w-full px-3 py-2 text-sm bg-white border border-border rounded-sm focus:outline-none focus:border-forest"
                    {...register(`items.${index}.product_specific_requirements`)}
                  />
                </div>

                {/* Packaging Requirements */}
                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-charcoal mb-1">
                    Packaging Specification (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., 25kg PP bags, 50kg jute bags, or carton packaging"
                    className="w-full px-3 py-2 text-sm bg-white border border-border rounded-sm focus:outline-none focus:border-forest"
                    {...register(`items.${index}.packaging_requirements`)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 3: General Notes & Submission */}
      <div className="bg-white border border-border p-6 sm:p-8 rounded-sm shadow-xs space-y-6">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1.5">
            General Inquiries / Delivery Schedules (Optional)
          </label>
          <textarea
            rows={3}
            placeholder="Add any general logistics, delivery timing, or commercial remarks."
            className="w-full px-3.5 py-2.5 text-sm bg-ivory-light border border-border rounded-sm focus:outline-none focus:border-forest"
            {...register("general_notes")}
          />
        </div>

        {/* Privacy Notice */}
        <p className="text-xs text-charcoal/60 leading-relaxed">
          Notice: By submitting this quotation inquiry, you authorize Morya Foodstuff Trading LLC to
          contact your entity regarding commercial quotation details. Commercial details are
          handled in accordance with standard business confidentiality.
        </p>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full inline-flex items-center justify-center px-8 py-4 rounded-sm text-sm font-semibold bg-forest text-ivory hover:bg-forest-light disabled:opacity-50 transition-all shadow-md"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Processing Quotation Request...
            </>
          ) : (
            <>
              <FileText className="w-4 h-4 mr-2" />
              Submit Formal Quotation Request
            </>
          )}
        </button>
      </div>
    </form>
  );
}
