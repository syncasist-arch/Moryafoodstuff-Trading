"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Plus,
  Search,
  Edit2,
  ExternalLink,
  Layers,
  Image as ImageIcon,
} from "lucide-react";
import { ProductPublishToggle } from "@/components/admin/ProductPublishToggle";
import type { ProductItem } from "@/components/admin/ProductFormModal";
import { ProductArchiveButton } from "@/components/admin/ProductArchiveButton";
import { PRODUCT_CATEGORIES } from "@/lib/config/categories";

const DynamicProductFormModal = dynamic(
  () => import("@/components/admin/ProductFormModal").then((m) => m.ProductFormModal),
  { ssr: false }
);

interface AdminProductsManagerProps {
  initialProducts: ProductItem[];
}

export function AdminProductsManager({ initialProducts }: AdminProductsManagerProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [activeTab, setActiveTab] = useState<"active" | "archived">("active");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (product: ProductItem) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleSuccess = () => {
    router.refresh();
  };

  const filteredProducts = initialProducts.filter((p) => {
    const isArchived = Boolean(p.is_archived);
    if (activeTab === "active" && isArchived) return false;
    if (activeTab === "archived" && !isArchived) return false;

    if (
      selectedCategory !== "ALL" &&
      p.category.toLowerCase() !== selectedCategory.toLowerCase()
    ) {
      return false;
    }

    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      p.name.toLowerCase().includes(term) ||
      p.slug.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term)
    );
  });

  const activeCount = initialProducts.filter((p) => !p.is_archived).length;
  const archivedCount = initialProducts.filter((p) => p.is_archived).length;

  return (
    <div className="space-y-6">
      {/* Top Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search & Category Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div className="relative max-w-sm w-full">
            <Search className="w-4 h-4 text-charcoal/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by commodity name, slug, or category..."
              className="w-full pl-9 pr-4 py-2 text-xs border border-border rounded-sm bg-white focus:outline-none focus:border-forest"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by category"
            className="px-3 py-2 text-xs border border-border rounded-sm bg-white focus:outline-none focus:border-forest sm:max-w-[230px]"
          >
            <option value="ALL">All Categories ({initialProducts.length})</option>
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat.slug} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-sm bg-forest text-ivory hover:bg-forest-light transition-colors shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          <span>Add New Commodity</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 border-b border-border">
        <button
          type="button"
          onClick={() => setActiveTab("active")}
          className={`pb-2.5 px-3 text-xs font-semibold transition-colors relative ${
            activeTab === "active"
              ? "text-forest border-b-2 border-forest"
              : "text-charcoal/60 hover:text-charcoal"
          }`}
        >
          <span>Active Commodities</span>
          <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-forest/10 text-forest text-[10px]">
            {activeCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("archived")}
          className={`pb-2.5 px-3 text-xs font-semibold transition-colors relative ${
            activeTab === "archived"
              ? "text-forest border-b-2 border-forest"
              : "text-charcoal/60 hover:text-charcoal"
          }`}
        >
          <span>Archived</span>
          <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-charcoal/10 text-charcoal/70 text-[10px]">
            {archivedCount}
          </span>
        </button>
      </div>

      {/* Products Table */}
      <div className="bg-white border border-border rounded-sm shadow-xs overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-ivory/80 border-b border-border text-charcoal/70 uppercase tracking-wider font-bold">
              <th className="py-3 px-4 w-12">Visual</th>
              <th className="py-3 px-4">Commodity Name</th>
              <th className="py-3 px-4">Slug Identifier</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4 text-center">Order</th>
              <th className="py-3 px-4">Visibility</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-charcoal/50">
                  <Layers className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="text-xs">
                    {searchTerm
                      ? "No commodities match your search query."
                      : activeTab === "active"
                      ? "No active commodities found. Click 'Add New Commodity' to create one."
                      : "No archived commodities."}
                  </p>
                </td>
              </tr>
            ) : (
              filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-ivory/40 transition-colors">
                  {/* Visual Frame */}
                  <td className="py-3 px-4">
                    <div className="w-10 h-10 rounded-sm bg-ivory border border-border flex items-center justify-center overflow-hidden">
                      {p.image_url ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={p.image_url}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="w-4 h-4 text-charcoal/30" />
                      )}
                    </div>
                  </td>

                  {/* Name & Description Preview */}
                  <td className="py-3.5 px-4">
                    <span className="font-heading text-sm font-bold text-forest block">
                      {p.name}
                    </span>
                    {p.description && (
                      <span className="text-[11px] text-charcoal/60 block line-clamp-1 max-w-xs">
                        {p.description}
                      </span>
                    )}
                  </td>

                  {/* Slug */}
                  <td className="py-3.5 px-4 font-mono text-charcoal/60">
                    {p.slug}
                  </td>

                  {/* Category */}
                  <td className="py-3.5 px-4">
                    <span className="inline-block text-[10px] font-semibold text-gold bg-gold/10 px-2 py-0.5 rounded-xs border border-gold/20">
                      {p.category}
                    </span>
                  </td>

                  {/* Sort Order */}
                  <td className="py-3.5 px-4 font-mono text-charcoal/70 text-center">
                    {p.sort_order}
                  </td>

                  {/* Visibility State */}
                  <td className="py-3.5 px-4">
                    {p.is_archived ? (
                      <span className="text-[10px] uppercase font-semibold text-charcoal/50 bg-charcoal/10 px-2 py-0.5 rounded-xs">
                        Archived (Hidden)
                      </span>
                    ) : (
                      <ProductPublishToggle
                        productId={p.id}
                        initialPublished={p.is_published}
                        productName={p.name}
                      />
                    )}
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(p)}
                        className="inline-flex items-center text-xs font-semibold text-charcoal/70 hover:text-forest p-1 rounded-sm hover:bg-ivory transition-colors"
                        title="Edit commodity"
                      >
                        <Edit2 className="w-3.5 h-3.5 mr-1" />
                        <span>Edit</span>
                      </button>

                      {!p.is_archived && (
                        <ProductArchiveButton
                          productId={p.id}
                          productName={p.name}
                          isArchived={p.is_archived}
                          onSuccess={handleSuccess}
                        />
                      )}

                      {!p.is_archived && p.is_published && (
                        <Link
                          href={`/products/${p.slug}`}
                          target="_blank"
                          className="inline-flex items-center text-xs text-charcoal/60 hover:text-forest p-1 rounded-sm hover:bg-ivory transition-colors"
                          title="View public commodity page"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Lazy-Loaded Form Modal */}
      {modalOpen && (
        <DynamicProductFormModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          product={editingProduct}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
}
