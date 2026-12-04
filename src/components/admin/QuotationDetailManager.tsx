"use client";

import { useState } from "react";
import { updateQuotationStatusAction } from "@/actions/adminQuotations";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";

interface QuotationDetailManagerProps {
  quotationId: string;
  initialStatus: string;
  initialNotes: string | null;
}

const STATUS_OPTIONS = [
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under Review" },
  { value: "quoted", label: "Quoted" },
  { value: "negotiation", label: "In Negotiation" },
  { value: "accepted", label: "Accepted" },
  { value: "declined", label: "Declined" },
  { value: "cancelled", label: "Cancelled" },
];

export function QuotationDetailManager({
  quotationId,
  initialStatus,
  initialNotes,
}: QuotationDetailManagerProps) {
  const [status, setStatus] = useState(initialStatus);
  const [internalNotes, setInternalNotes] = useState(initialNotes || "");
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg(null);
    setSuccessMsg(false);

    try {
      const result = await updateQuotationStatusAction(quotationId, status, internalNotes);

      if (!result.success) {
        setErrorMsg(result.error);
      } else {
        setSuccessMsg(true);
        setTimeout(() => setSuccessMsg(false), 4000);
      }
    } catch {
      setErrorMsg("Failed to update quotation. Please check your admin privileges.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleUpdate} className="bg-white border border-border p-6 rounded-sm shadow-xs space-y-5">
      <div className="border-b border-border pb-3">
        <h3 className="font-heading text-lg font-bold text-forest">
          Quotation Status & Internal Trade Notes
        </h3>
        <p className="text-xs text-charcoal/60 mt-0.5">
          All modifications are appended to immutable audit logs with admin timestamps.
        </p>
      </div>

      {successMsg && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-sm flex items-center space-x-2 text-xs text-green-800">
          <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
          <span>Status and internal notes saved successfully to PostgreSQL audit log.</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-terracotta/10 border border-terracotta/30 rounded-sm flex items-center space-x-2 text-xs text-terracotta-dark">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1.5">
            Quotation Lifecycle Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-ivory-light border border-border rounded-sm focus:outline-none focus:border-forest"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1.5">
            Private Internal Notes (Admin-Only)
          </label>
          <textarea
            rows={4}
            value={internalNotes}
            onChange={(e) => setInternalNotes(e.target.value)}
            placeholder="Record freight rate quotes, supplier availability notes, or negotiation terms here. Invisible to the customer."
            className="w-full px-3.5 py-2.5 text-xs bg-ivory-light border border-border rounded-sm focus:outline-none focus:border-forest"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isSaving}
        className="inline-flex items-center justify-center px-5 py-2.5 rounded-sm text-xs font-semibold uppercase tracking-wider bg-forest text-ivory hover:bg-forest-light disabled:opacity-50 transition-colors"
      >
        {isSaving ? (
          <>
            <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
            Committing Audit Mutation...
          </>
        ) : (
          "Save Status & Log Audit"
        )}
      </button>
    </form>
  );
}
