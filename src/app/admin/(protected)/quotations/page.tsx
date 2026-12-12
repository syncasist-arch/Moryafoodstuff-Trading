import { verifyAdminSession } from "@/lib/auth/verifyAdminSession";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Eye } from "lucide-react";

interface QuotationsPageProps {
  searchParams: Promise<{ status?: string }>;
}

export default async function AdminQuotationsPage({ searchParams }: QuotationsPageProps) {
  const [, { status }, supabase] = await Promise.all([
    verifyAdminSession("viewer"),
    searchParams,
    createServerSupabaseClient(),
  ]);

  let query = supabase
    .from("quotations")
    .select("id, reference_no, company_name, contact_person, email, status, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  const { data: quotations } = await query;

  const statusFilters = [
    { label: "All", value: "all" },
    { label: "Submitted", value: "submitted" },
    { label: "Under Review", value: "under_review" },
    { label: "Quoted", value: "quoted" },
    { label: "Accepted", value: "accepted" },
    { label: "Declined", value: "declined" },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-forest">Quotations Board</h1>
          <p className="text-xs text-charcoal/60 mt-1">
            Review commercial quotation inquiries and monitor trade statuses.
          </p>
        </div>

        {/* Status Filters */}
        <div className="flex flex-wrap gap-1.5 bg-white p-1 rounded-sm border border-border">
          {statusFilters.map((f) => {
            const isActive = (status || "all") === f.value;
            return (
              <Link
                key={f.value}
                href={`/admin/quotations${f.value === "all" ? "" : `?status=${f.value}`}`}
                className={`px-3 py-1 text-xs font-semibold rounded-xs transition-colors ${
                  isActive
                    ? "bg-forest text-ivory"
                    : "text-charcoal/70 hover:text-charcoal hover:bg-ivory"
                }`}
              >
                {f.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Quotations Table */}
      <div className="bg-white border border-border rounded-sm shadow-xs overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-ivory/80 border-b border-border text-charcoal/70 uppercase tracking-wider font-bold">
              <th className="py-3 px-4">Reference No</th>
              <th className="py-3 px-4">Entity / Buyer</th>
              <th className="py-3 px-4">Contact</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Submission Date</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {!quotations || quotations.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-charcoal/50">
                  No quotation requests match the selected filter.
                </td>
              </tr>
            ) : (
              quotations.map((q) => (
                <tr key={q.id} className="hover:bg-ivory/40 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-forest">
                    {q.reference_no}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-charcoal">
                    {q.company_name}
                  </td>
                  <td className="py-3.5 px-4 text-charcoal/80">
                    <div>{q.contact_person}</div>
                    <div className="text-[11px] text-charcoal/50">{q.email}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-xs text-[10px] font-bold uppercase tracking-wider ${
                        q.status === "submitted"
                          ? "bg-gold/15 text-gold-dark"
                          : q.status === "quoted"
                          ? "bg-forest/15 text-forest"
                          : q.status === "accepted"
                          ? "bg-green-100 text-green-800"
                          : "bg-charcoal/10 text-charcoal"
                      }`}
                    >
                      {q.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-charcoal/60">
                    {new Date(q.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Link
                      href={`/admin/quotations/${q.id}`}
                      className="inline-flex items-center text-xs font-semibold text-forest hover:text-gold"
                    >
                      <Eye className="w-3.5 h-3.5 mr-1" />
                      View Detail
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
