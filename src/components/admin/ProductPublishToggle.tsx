"use client";

import { useState } from "react";
import { toggleProductPublishAction } from "@/actions/adminProducts";
import { Loader2 } from "lucide-react";

interface ProductPublishToggleProps {
  productId: string;
  initialPublished: boolean;
  productName: string;
}

export function ProductPublishToggle({
  productId,
  initialPublished,
  productName,
}: ProductPublishToggleProps) {
  const [isPublished, setIsPublished] = useState(initialPublished);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleToggle = async () => {
    const nextState = !isPublished;
    setIsUpdating(true);

    try {
      const res = await toggleProductPublishAction(productId, nextState);
      if (res.success) {
        setIsPublished(nextState);
      } else {
        alert(`Failed to update ${productName}: ${res.error}`);
      }
    } catch {
      alert("Network or authorization error while toggling product publishing status.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isUpdating}
      className={`inline-flex items-center px-3 py-1 rounded-xs text-[10px] font-bold uppercase tracking-wider transition-colors ${
        isPublished
          ? "bg-forest/15 text-forest hover:bg-forest/25"
          : "bg-terracotta/15 text-terracotta hover:bg-terracotta/25"
      }`}
    >
      {isUpdating && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
      {isPublished ? "Published (Live)" : "Draft (Hidden)"}
    </button>
  );
}
