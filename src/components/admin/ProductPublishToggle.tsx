"use client";

import { useState, useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";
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
  const router = useRouter();
  const [confirmedPublished, setConfirmedPublished] = useState(initialPublished);
  const [optimisticPublished, setOptimisticPublished] = useOptimistic(
    confirmedPublished,
    (_current: boolean, nextState: boolean) => nextState
  );
  const [isPending, startTransition] = useTransition();
  const [errorTip, setErrorTip] = useState<string | null>(null);

  const handleToggle = () => {
    const nextState = !optimisticPublished;
    setErrorTip(null);

    startTransition(async () => {
      // Immediate 0ms UI flip; automatically reverts on unmount/error unless confirmed
      setOptimisticPublished(nextState);
      try {
        const res = await toggleProductPublishAction(productId, nextState);
        if (res.success) {
          setConfirmedPublished(nextState);
          router.refresh();
        } else {
          setErrorTip(`Failed to update ${productName}: ${res.error}`);
        }
      } catch {
        setErrorTip("Authorization or network error while updating visibility.");
      }
    });
  };

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleToggle}
        disabled={isPending}
        className={`inline-flex items-center px-3 py-1 rounded-xs text-[10px] font-bold uppercase tracking-wider transition-colors ${
          optimisticPublished
            ? "bg-forest/15 text-forest hover:bg-forest/25"
            : "bg-terracotta/15 text-terracotta hover:bg-terracotta/25"
        }`}
      >
        {isPending && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
        {optimisticPublished ? "Published (Live)" : "Draft (Hidden)"}
      </button>
      {errorTip && (
        <span className="text-[10px] text-terracotta font-medium max-w-[200px]">
          {errorTip}
        </span>
      )}
    </div>
  );
}
