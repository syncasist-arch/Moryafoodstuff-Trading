"use client";

import { useState } from "react";
import { Trash2, AlertTriangle, Loader2 } from "lucide-react";
import { archiveProductAction } from "@/actions/adminProducts";

interface ProductArchiveButtonProps {
  productId: string;
  productName: string;
  isArchived?: boolean;
  onSuccess: () => void;
}

export function ProductArchiveButton({
  productId,
  productName,
  isArchived = false,
  onSuccess,
}: ProductArchiveButtonProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isArchived) {
    return (
      <span className="text-[11px] text-charcoal/40 italic font-medium">
        Archived
      </span>
    );
  }

  const handleArchive = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await archiveProductAction(productId);
      if (!result.success) {
        setError(result.error || "Failed to archive product.");
      } else {
        setShowConfirm(false);
        onSuccess();
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An unexpected error occurred.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setShowConfirm(true)}
        className="inline-flex items-center text-xs text-red-600 hover:text-red-800 p-1 rounded-sm hover:bg-red-50 transition-colors"
        title={`Archive ${productName}`}
      >
        <Trash2 className="w-3.5 h-3.5 mr-1" />
        <span>Archive</span>
      </button>

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/50 backdrop-blur-xs">
          <div className="bg-white border border-border rounded-sm shadow-xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center space-x-3 text-red-600">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-bold text-charcoal">
                  Archive Commodity?
                </h3>
                <p className="text-[11px] text-charcoal/60">
                  Action will remove commodity from active management.
                </p>
              </div>
            </div>

            <p className="text-xs text-charcoal/80 leading-relaxed">
              Are you sure you want to archive <strong>{productName}</strong>? It will be immediately unpublished from the public website catalogue.
            </p>

            {error && (
              <p className="text-xs text-red-600 font-semibold">{error}</p>
            )}

            <div className="pt-2 flex items-center justify-end space-x-2">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => setShowConfirm(false)}
                className="px-3 py-1.5 text-xs font-semibold rounded-sm border border-border text-charcoal hover:bg-ivory transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isLoading}
                onClick={handleArchive}
                className="inline-flex items-center px-4 py-1.5 text-xs font-semibold rounded-sm bg-red-600 text-white hover:bg-red-700 transition-colors"
              >
                {isLoading && <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />}
                <span>Confirm Archive</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
