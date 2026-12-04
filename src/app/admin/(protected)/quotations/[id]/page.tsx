import { notFound } from "next/navigation";
import { getAdminQuotationDetailAction } from "@/actions/adminQuotations";
import { QuotationDetailManager } from "@/components/admin/QuotationDetailManager";
import Link from "next/link";
import { ArrowLeft, Building2, User, Mail, Phone, Globe } from "lucide-react";

interface QuotationDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminQuotationDetailPage({ params }: QuotationDetailPageProps) {
  const { id } = await params;

  let data;
  try {
    data = await getAdminQuotationDetailAction(id);
  } catch {
    notFound();
  }

  const { quotation, items } = data;

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Top Breadcrumb */}
      <div>
        <Link
          href="/admin/quotations"
          className="inline-flex items-center text-xs font-semibold uppercase tracking-wider text-charcoal/70 hover:text-forest"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
          Back to Quotations Board
        </Link>
      </div>

      {/* Header Bar */}
      <div className="bg-white border border-border p-6 rounded-sm shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-gold font-bold">
            Formal Quotation Detail
          </span>
          <h1 className="font-heading text-3xl font-bold text-forest">
            {quotation.reference_no}
          </h1>
          <p className="text-xs text-charcoal/60 mt-0.5">
            Submitted on {new Date(quotation.created_at).toLocaleString()}
          </p>
        </div>

        <div>
          <span
            className={`inline-block px-3 py-1 rounded-xs text-xs font-bold uppercase tracking-wider ${
              quotation.status === "submitted"
                ? "bg-gold/15 text-gold-dark"
                : quotation.status === "quoted"
                ? "bg-forest/15 text-forest"
                : quotation.status === "accepted"
                ? "bg-green-100 text-green-800"
                : "bg-charcoal/10 text-charcoal"
            }`}
          >
            {quotation.status.replace("_", " ")}
          </span>
        </div>
      </div>

      {/* Buyer Profile & Commodity Line Items */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Buyer Info */}
        <div className="bg-white border border-border p-6 rounded-sm shadow-xs space-y-4">
          <h2 className="font-heading text-lg font-bold text-forest border-b border-border pb-2">
            Commercial Buyer Details
          </h2>

          <div className="space-y-3 text-xs text-charcoal/80">
            <div className="flex items-start space-x-2.5">
              <Building2 className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] text-charcoal/50 uppercase font-bold">Entity</p>
                <p className="font-semibold text-charcoal">{quotation.company_name}</p>
              </div>
            </div>

            <div className="flex items-start space-x-2.5">
              <User className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] text-charcoal/50 uppercase font-bold">Contact Person</p>
                <p className="font-medium text-charcoal">{quotation.contact_person}</p>
              </div>
            </div>

            <div className="flex items-start space-x-2.5">
              <Mail className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] text-charcoal/50 uppercase font-bold">Email</p>
                <p className="font-mono text-charcoal">{quotation.email}</p>
              </div>
            </div>

            {quotation.phone && (
              <div className="flex items-start space-x-2.5">
                <Phone className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] text-charcoal/50 uppercase font-bold">Phone</p>
                  <p className="font-mono text-charcoal">{quotation.phone}</p>
                </div>
              </div>
            )}

            <div className="flex items-start space-x-2.5">
              <Globe className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] text-charcoal/50 uppercase font-bold">Country</p>
                <p className="text-charcoal">{quotation.country}</p>
              </div>
            </div>
          </div>

          {quotation.general_notes && (
            <div className="pt-3 border-t border-border">
              <p className="text-[10px] text-charcoal/50 uppercase font-bold mb-1">
                General Buyer Remarks
              </p>
              <p className="text-xs text-charcoal/75 bg-ivory p-3 rounded-xs leading-relaxed">
                {quotation.general_notes}
              </p>
            </div>
          )}
        </div>

        {/* Commodity Line Items */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white border border-border p-6 rounded-sm shadow-xs space-y-4">
            <h2 className="font-heading text-lg font-bold text-forest border-b border-border pb-2">
              Quotation Line Items ({items.length})
            </h2>

            <div className="divide-y divide-border">
              {items.map((item, idx) => (
                <div key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-heading text-base font-bold text-charcoal">
                      #{idx + 1}. {item.product_name_snapshot}
                    </span>
                    <span className="font-mono font-bold text-xs bg-forest/10 text-forest px-2.5 py-1 rounded-xs">
                      {item.quantity} {item.unit}
                    </span>
                  </div>

                  {item.product_specific_requirements && (
                    <div className="text-xs text-charcoal/70">
                      <span className="font-semibold text-charcoal">Sizing/Cut:</span>{" "}
                      {item.product_specific_requirements}
                    </div>
                  )}

                  {item.packaging_requirements && (
                    <div className="text-xs text-charcoal/70">
                      <span className="font-semibold text-charcoal">Packaging:</span>{" "}
                      {item.packaging_requirements}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Status & Audit Manager */}
          <QuotationDetailManager
            quotationId={quotation.id}
            initialStatus={quotation.status}
            initialNotes={quotation.internal_notes}
          />
        </div>
      </div>
    </div>
  );
}
