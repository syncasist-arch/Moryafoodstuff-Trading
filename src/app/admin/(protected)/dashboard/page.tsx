import { verifyAdminSession } from "@/lib/auth/verifyAdminSession";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import Link from "next/link";
import {
  FileSpreadsheet,
  PackageCheck,
  Send,
  ArrowRight,
  Plus,
  Inbox,
  CheckCircle2,
} from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Trading Dashboard — Admin Console",
  description: "Commercial B2B overview of quotations, commodity publishing, and notification health.",
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const { admin } = await verifyAdminSession("viewer");
  const supabase = await createServerSupabaseClient();

  // Quotation metrics
  const { count: quoteCount } = await supabase
    .from("quotations")
    .select("*", { count: "exact", head: true });

  const { count: pendingQuotes } = await supabase
    .from("quotations")
    .select("*", { count: "exact", head: true })
    .eq("status", "submitted");

  const { count: quotedQuotes } = await supabase
    .from("quotations")
    .select("*", { count: "exact", head: true })
    .eq("status", "quoted");

  // Product metrics
  const { count: publishedProducts } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("is_published", true)
    .eq("is_archived", false);

  const { count: draftProducts } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("is_published", false)
    .eq("is_archived", false);

  const { count: archivedProducts } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("is_archived", true);

  // Outbox metrics
  const { count: pendingOutbox } = await supabase
    .from("notification_outbox")
    .select("*", { count: "exact", head: true })
    .eq("status", "pending");

  const { count: failedOutbox } = await supabase
    .from("notification_outbox")
    .select("*", { count: "exact", head: true })
    .in("status", ["failed", "dead_letter"]);

  const { count: sentOutbox } = await supabase
    .from("notification_outbox")
    .select("*", { count: "exact", head: true })
    .eq("status", "sent");

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border/80">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs uppercase tracking-widest text-gold font-semibold mb-1">
            <span className="w-2 h-2 rounded-full bg-gold animate-pulse" />
            <span>Commercial Trading Desk</span>
          </div>
          <h1 className="font-heading text-3xl font-bold text-forest">
            Welcome, {admin.full_name || admin.email}
          </h1>
          <p className="text-xs text-charcoal/60 mt-0.5">
            Monitor inbound quotation requests, manage commodity catalogue visibility, and review outbox delivery status.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            href="/admin/products"
            className="inline-flex items-center px-4 py-2 text-xs font-semibold rounded-sm bg-forest text-ivory hover:bg-forest-light transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            <span>Manage Commodities</span>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total RFQs */}
        <div className="bg-white border border-border p-5 rounded-sm shadow-xs space-y-2">
          <div className="flex items-center justify-between text-charcoal/60">
            <span className="text-xs font-semibold uppercase tracking-wider">Total RFQs</span>
            <FileSpreadsheet className="w-4 h-4 text-forest" />
          </div>
          <p className="font-heading text-3xl font-bold text-forest">{quoteCount ?? 0}</p>
          <div className="flex items-center justify-between text-[11px] text-charcoal/60 pt-1 border-t border-border/60">
            <span>{pendingQuotes ?? 0} pending review</span>
            <span>{quotedQuotes ?? 0} quoted</span>
          </div>
        </div>

        {/* Live Published Commodities */}
        <div className="bg-white border border-border p-5 rounded-sm shadow-xs space-y-2">
          <div className="flex items-center justify-between text-charcoal/60">
            <span className="text-xs font-semibold uppercase tracking-wider">Published Catalogue</span>
            <PackageCheck className="w-4 h-4 text-forest" />
          </div>
          <p className="font-heading text-3xl font-bold text-forest">{publishedProducts ?? 0}</p>
          <div className="flex items-center justify-between text-[11px] text-charcoal/60 pt-1 border-t border-border/60">
            <span>{draftProducts ?? 0} drafts</span>
            <span>{archivedProducts ?? 0} archived</span>
          </div>
        </div>

        {/* Outbox Health */}
        <div className="bg-white border border-border p-5 rounded-sm shadow-xs space-y-2">
          <div className="flex items-center justify-between text-charcoal/60">
            <span className="text-xs font-semibold uppercase tracking-wider">Outbox Alerts</span>
            <Inbox className="w-4 h-4 text-gold" />
          </div>
          <p className="font-heading text-3xl font-bold text-charcoal">{sentOutbox ?? 0}</p>
          <div className="flex items-center justify-between text-[11px] text-charcoal/60 pt-1 border-t border-border/60">
            <span>{pendingOutbox ?? 0} pending</span>
            <span className={Number(failedOutbox) > 0 ? "text-terracotta font-semibold" : ""}>
              {failedOutbox ?? 0} failed
            </span>
          </div>
        </div>

        {/* Administrator Role & Session */}
        <div className="bg-white border border-border p-5 rounded-sm shadow-xs space-y-2">
          <div className="flex items-center justify-between text-charcoal/60">
            <span className="text-xs font-semibold uppercase tracking-wider">Administrator Role</span>
            <Send className="w-4 h-4 text-gold" />
          </div>
          <p className="font-heading text-2xl font-bold text-charcoal capitalize">{admin.role}</p>
          <div className="flex items-center space-x-1.5 text-[11px] text-forest pt-1 border-t border-border/60">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Active authenticated session</span>
          </div>
        </div>
      </div>

      {/* Quick Navigation Panels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-border p-6 rounded-sm shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h2 className="font-heading text-xl font-bold text-charcoal">
              Quotation Pipeline
            </h2>
            <p className="text-xs text-charcoal/70 leading-relaxed">
              Review inbound commercial RFQs, update inquiry status (under review, quoted, accepted),
              and append internal accounting notes.
            </p>
          </div>
          <Link
            href="/admin/quotations"
            className="inline-flex items-center text-xs font-semibold uppercase tracking-wider text-forest hover:text-gold transition-colors pt-2 border-t border-border"
          >
            <span>Open Quotations Board</span>
            <ArrowRight className="ml-1 w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white border border-border p-6 rounded-sm shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h2 className="font-heading text-xl font-bold text-charcoal">
              Commodity Management
            </h2>
            <p className="text-xs text-charcoal/70 leading-relaxed">
              Add new agricultural products, edit trade specifications, upload specimen imagery to
              Supabase Storage, and manage public catalogue toggles.
            </p>
          </div>
          <Link
            href="/admin/products"
            className="inline-flex items-center text-xs font-semibold uppercase tracking-wider text-forest hover:text-gold transition-colors pt-2 border-t border-border"
          >
            <span>Manage Products</span>
            <ArrowRight className="ml-1 w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white border border-border p-6 rounded-sm shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h2 className="font-heading text-xl font-bold text-charcoal">
              Outbox Diagnostics
            </h2>
            <p className="text-xs text-charcoal/70 leading-relaxed">
              Inspect durable notification outbox queue, monitor delivery attempts, and manually
              re-queue failed administrative alert emails.
            </p>
          </div>
          <Link
            href="/admin/outbox"
            className="inline-flex items-center text-xs font-semibold uppercase tracking-wider text-forest hover:text-gold transition-colors pt-2 border-t border-border"
          >
            <span>Inspect Outbox Queue</span>
            <ArrowRight className="ml-1 w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
