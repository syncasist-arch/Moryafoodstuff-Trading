import { verifyAdminSession } from "@/lib/auth/verifyAdminSession";
import { getAdminProductsAction } from "@/actions/adminProducts";
import { AdminProductsManager } from "@/components/admin/AdminProductsManager";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Commodity Management — Admin Console",
  description: "Create, edit, archive, and manage visibility of agricultural commodities.",
};

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  await verifyAdminSession("viewer");

  let products: Awaited<ReturnType<typeof getAdminProductsAction>> = [];
  try {
    products = await getAdminProductsAction();
  } catch (err) {
    console.error("[AdminProductsPage] Error loading commodities:", err);
    products = [];
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="font-heading text-3xl font-bold text-forest">Commodity Management</h1>
        <p className="text-xs text-charcoal/60 mt-1">
          Create new commodities, update specifications, upload specimen images, manage public visibility, and soft-archive obsolete items.
        </p>
      </div>

      <AdminProductsManager initialProducts={products} />
    </div>
  );
}

