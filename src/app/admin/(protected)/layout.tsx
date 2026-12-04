import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/auth/verifyAdminSession";
import Link from "next/link";
import {
  LayoutDashboard,
  FileSpreadsheet,
  PackageCheck,
  Send,
  LogOut,
  ExternalLink,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let adminSession;
  try {
    adminSession = await verifyAdminSession("viewer");
  } catch {
    redirect("/admin/login");
  }

  const { admin } = adminSession;

  return (
    <div className="min-h-screen bg-ivory-light flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-forest text-ivory flex flex-col justify-between p-6 border-r border-forest-dark shrink-0">
        <div className="space-y-8">
          <div>
            <span className="font-heading text-xl font-bold tracking-wider text-ivory">
              MORYA ADMIN
            </span>
            <div className="flex items-center space-x-2 mt-1">
              <span className="text-[10px] uppercase tracking-widest text-gold font-medium">
                Trading Desk
              </span>
              <span className="text-[9px] px-1.5 py-0.5 rounded-sm bg-white/10 uppercase tracking-wider text-ivory/80 font-bold">
                {admin.role}
              </span>
            </div>
          </div>

          <nav className="space-y-1 text-sm font-medium">
            <Link
              href="/admin/dashboard"
              className="flex items-center space-x-3 px-3 py-2.5 rounded-sm hover:bg-white/10 text-ivory/90 hover:text-ivory transition-colors"
            >
              <LayoutDashboard className="w-4 h-4 text-gold" />
              <span>Dashboard</span>
            </Link>
            <Link
              href="/admin/quotations"
              className="flex items-center space-x-3 px-3 py-2.5 rounded-sm hover:bg-white/10 text-ivory/90 hover:text-ivory transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4 text-gold" />
              <span>Quotations</span>
            </Link>
            <Link
              href="/admin/products"
              className="flex items-center space-x-3 px-3 py-2.5 rounded-sm hover:bg-white/10 text-ivory/90 hover:text-ivory transition-colors"
            >
              <PackageCheck className="w-4 h-4 text-gold" />
              <span>Products</span>
            </Link>
            <Link
              href="/admin/outbox"
              className="flex items-center space-x-3 px-3 py-2.5 rounded-sm hover:bg-white/10 text-ivory/90 hover:text-ivory transition-colors"
            >
              <Send className="w-4 h-4 text-gold" />
              <span>Outbox Diagnostics</span>
            </Link>
          </nav>
        </div>

        <div className="pt-6 border-t border-white/10 space-y-4">
          <div className="text-xs">
            <p className="text-ivory/60">Signed in as:</p>
            <p className="font-medium text-ivory truncate">{admin.email}</p>
          </div>

          <div className="flex items-center justify-between pt-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center text-xs text-gold hover:text-gold-light"
            >
              <span>Public Site</span>
              <ExternalLink className="w-3 h-3 ml-1" />
            </Link>
            <Link
              href="/admin/login"
              className="inline-flex items-center text-xs text-ivory/60 hover:text-terracotta"
            >
              <LogOut className="w-3.5 h-3.5 mr-1" />
              <span>Exit</span>
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Administrative Workspace */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">{children}</main>
    </div>
  );
}
