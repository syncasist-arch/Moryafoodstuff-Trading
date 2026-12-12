import { verifyAdminSession } from "@/lib/auth/verifyAdminSession";
import { getOutboxDiagnosticsAction } from "@/actions/adminOutbox";
import { OutboxRetryButton } from "@/components/admin/OutboxRetryButton";
import Link from "next/link";

interface OutboxPageProps {
  searchParams: Promise<{ status?: string }>;
}

export default async function AdminOutboxPage({ searchParams }: OutboxPageProps) {
  await verifyAdminSession("viewer");
  const { status } = await searchParams;

  let outboxRecords: Awaited<ReturnType<typeof getOutboxDiagnosticsAction>> = [];
  try {
    outboxRecords = await getOutboxDiagnosticsAction(status);
  } catch {
    outboxRecords = [];
  }

  const filters = [
    { label: "All", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Failed", value: "failed" },
    { label: "Sent", value: "sent" },
    { label: "Dead Letter", value: "dead_letter" },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-forest">
            Notification Outbox Diagnostics
          </h1>
          <p className="text-xs text-charcoal/60 mt-1">
            Transactional email outbox queue with exponential backoff recovery and manual dispatch.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-white p-1 rounded-sm border border-border">
          {filters.map((f) => {
            const isActive = (status || "all") === f.value;
            return (
              <Link
                key={f.value}
                href={`/admin/outbox${f.value === "all" ? "" : `?status=${f.value}`}`}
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

      <div className="bg-white border border-border rounded-sm shadow-xs overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-ivory/80 border-b border-border text-charcoal/70 uppercase tracking-wider font-bold">
              <th className="py-3 px-4">Entity Type</th>
              <th className="py-3 px-4">Recipient</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Retries</th>
              <th className="py-3 px-4">Last Attempt</th>
              <th className="py-3 px-4">Error Log</th>
              <th className="py-3 px-4 text-right">Recovery</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {!outboxRecords || outboxRecords.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-charcoal/50">
                  No notification outbox records match the current filter.
                </td>
              </tr>
            ) : (
              outboxRecords.map((msg) => (
                <tr key={msg.id} className="hover:bg-ivory/40 transition-colors">
                  <td className="py-3.5 px-4 font-mono uppercase font-bold text-forest">
                    {msg.entity_type}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-charcoal/80">
                    {msg.recipient}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-xs text-[10px] font-bold uppercase tracking-wider ${
                        msg.status === "sent"
                          ? "bg-green-100 text-green-800"
                          : msg.status === "failed"
                          ? "bg-terracotta/15 text-terracotta"
                          : msg.status === "processing"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gold/15 text-gold-dark"
                      }`}
                    >
                      {msg.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-charcoal/70">
                    {msg.retry_count} / {msg.max_retries}
                  </td>
                  <td className="py-3.5 px-4 text-charcoal/60">
                    {msg.last_attempted_at
                      ? new Date(msg.last_attempted_at).toLocaleTimeString()
                      : "Never"}
                  </td>
                  <td className="py-3.5 px-4 text-charcoal/70 max-w-xs truncate font-mono text-[11px]">
                    {msg.error_log || "—"}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {msg.status !== "sent" ? (
                      <OutboxRetryButton outboxId={msg.id} />
                    ) : (
                      <span className="text-[11px] text-green-700 font-semibold">Delivered</span>
                    )}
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
