"use client";

import { useState, useRef } from "react";
import { X, Upload, Loader2, AlertCircle, Image as ImageIcon } from "lucide-react";
import { createProductAction, updateProductAction } from "@/actions/adminProducts";
import { PRODUCT_CATEGORIES } from "@/lib/config/categories";

export interface ProductItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: string;
  image_url: string | null;
  storage_path: string | null;
  sort_order: number;
  is_published: boolean;
  is_archived?: boolean;
}

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: ProductItem | null;
  onSuccess: () => void;
}

interface FormInnerProps {
  product?: ProductItem | null;
  onClose: () => void;
  onSuccess: () => void;
}

function ProductFormModalInner({ product, onClose, onSuccess }: FormInnerProps) {
  const isEditing = Boolean(product);
  const [name, setName] = useState(product?.name || "");
  const [slug, setSlug] = useState(product?.slug || "");
  const [description, setDescription] = useState(product?.description || "");
  const [category, setCategory] = useState(
    product?.category || PRODUCT_CATEGORIES[0].name
  );
  const [sortOrder, setSortOrder] = useState(product?.sort_order?.toString() || "0");
  const [isPublished, setIsPublished] = useState(product?.is_published || false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(product?.image_url || null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setName(newName);
    if (!isEditing) {
      const generatedSlug = newName
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      setSlug(generatedSlug);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Allowed image formats: JPEG, PNG, WebP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image file size exceeds the 5MB limit.");
      return;
    }

    setError(null);
    setSelectedFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData();
    formData.append("name", name.trim());
    formData.append("slug", slug.trim().toLowerCase());
    formData.append("description", description.trim());
    formData.append("category", category.trim());
    formData.append("sort_order", sortOrder);
    formData.append("is_published", isPublished ? "true" : "false");

    if (selectedFile) {
      formData.append("image_file", selectedFile);
    }

    try {
      let result;
      if (isEditing && product) {
        formData.append("id", product.id);
        if (product.image_url) formData.append("existing_image_url", product.image_url);
        if (product.storage_path) formData.append("existing_storage_path", product.storage_path);
        result = await updateProductAction(formData);
      } else {
        result = await createProductAction(formData);
      }

      if (!result.success) {
        setError(result.error || "Failed to save commodity.");
      } else {
        onSuccess();
        onClose();
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An unexpected error occurred.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white border border-border rounded-sm shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
      {/* Modal Header */}
      <div className="flex items-center justify-between p-6 border-b border-border bg-ivory/50">
        <div>
          <h2 className="font-heading text-xl font-bold text-forest">
            {isEditing ? `Edit Commodity: ${product?.name}` : "Add New Commodity"}
          </h2>
          <p className="text-xs text-charcoal/60 mt-0.5">
            Configure commodity details, trade category, and public visibility state.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-sm text-charcoal/60 hover:text-charcoal hover:bg-ivory transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Form Body */}
      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-sm text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-charcoal uppercase tracking-wider mb-1">
              Commodity Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={handleNameChange}
              placeholder="e.g. Dry Whole Ginger"
              className="w-full px-3 py-2 text-xs border border-border rounded-sm focus:outline-none focus:border-forest"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal uppercase tracking-wider mb-1">
              URL Slug Identifier *
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              placeholder="e.g. dry-whole-ginger"
              className="w-full px-3 py-2 text-xs font-mono border border-border rounded-sm focus:outline-none focus:border-forest"
            />
            <span className="text-[10px] text-charcoal/50">Lowercase letters, numbers, and hyphens</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-charcoal uppercase tracking-wider mb-1">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-border rounded-sm focus:outline-none focus:border-forest bg-white"
            >
              {PRODUCT_CATEGORIES.map((cat) => (
                <option key={cat.slug} value={cat.name}>
                  {cat.name}
                </option>
              ))}
              {product?.category &&
                !PRODUCT_CATEGORIES.some(
                  (cat) => cat.name.toLowerCase() === product.category.toLowerCase()
                ) && <option value={product.category}>{product.category}</option>}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal uppercase tracking-wider mb-1">
              Display Order
            </label>
            <input
              type="number"
              min="0"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono border border-border rounded-sm focus:outline-none focus:border-forest"
            />
            <span className="text-[10px] text-charcoal/50">Lower numbers appear first (0, 1, 2...)</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-charcoal uppercase tracking-wider mb-1">
            Commodity Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Commercial trade description, harvest grade, or packaging summary..."
            className="w-full px-3 py-2 text-xs border border-border rounded-sm focus:outline-none focus:border-forest"
          />
        </div>

        {/* Image Upload Area */}
        <div>
          <label className="block text-xs font-semibold text-charcoal uppercase tracking-wider mb-1">
            Commodity Specimen Image
          </label>
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-ivory border border-border rounded-sm flex items-center justify-center overflow-hidden shrink-0">
              {imagePreview ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <ImageIcon className="w-8 h-8 text-charcoal/30" />
              )}
            </div>

            <div className="flex-1 space-y-1">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center px-3 py-1.5 rounded-sm text-xs font-semibold border border-border bg-ivory hover:bg-white text-charcoal transition-colors"
              >
                <Upload className="w-3.5 h-3.5 mr-1 text-gold" />
                <span>Choose Image File</span>
              </button>
              <p className="text-[11px] text-charcoal/50">
                JPEG, PNG, or WebP. Max 5MB. Uploaded securely to Supabase Storage.
              </p>
            </div>
          </div>
        </div>

        {/* Visibility Toggle */}
        <div className="pt-3 border-t border-border flex items-center space-x-3">
          <input
            type="checkbox"
            id="is_published"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="w-4 h-4 text-forest border-border rounded-xs focus:ring-forest cursor-pointer"
          />
          <label htmlFor="is_published" className="text-xs text-charcoal cursor-pointer">
            <strong className="font-semibold">Publish immediately to live catalogue</strong>
            <span className="block text-[11px] text-charcoal/60">
              When unchecked, the commodity remains in draft mode and is hidden from public view.
            </span>
          </label>
        </div>

        {/* Modal Actions */}
        <div className="pt-4 border-t border-border flex items-center justify-end space-x-3">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-sm border border-border text-charcoal hover:bg-ivory transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center px-5 py-2 text-xs font-semibold rounded-sm bg-forest text-ivory hover:bg-forest-light transition-colors shadow-xs"
          >
            {isSubmitting && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
            <span>{isEditing ? "Update Commodity" : "Create Commodity"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export function ProductFormModal({
  isOpen,
  onClose,
  product,
  onSuccess,
}: ProductFormModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/50 backdrop-blur-xs">
      <ProductFormModalInner
        key={product?.id || "new-product"}
        product={product}
        onClose={onClose}
        onSuccess={onSuccess}
      />
    </div>
  );
}
