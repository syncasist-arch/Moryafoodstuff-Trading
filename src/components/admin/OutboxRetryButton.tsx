"use client";

import { useState } from "react";
import { triggerOutboxRetryAction } from "@/actions/adminOutbox";
import { RotateCw, Loader2 } from "lucide-react";

interface OutboxRetryButtonProps {
  outboxId: string;
}

export function OutboxRetryButton({ outboxId }: OutboxRetryButtonProps) {
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = async () => {
    setIsRetrying(true);
    try {
      const res = await triggerOutboxRetryAction(outboxId);
      if (!res.success) {
        alert(`Retry failed: ${res.error}`);
      }
    } catch {
      alert("Failed to re-queue outbox item.");
    } finally {
      setIsRetrying(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleRetry}
      disabled={isRetrying}
      className="inline-flex items-center px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-gold text-charcoal hover:bg-gold-light disabled:opacity-50 rounded-xs transition-colors"
    >
      {isRetrying ? (
        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
      ) : (
        <RotateCw className="w-3 h-3 mr-1" />
      )}
      Retry
    </button>
  );
}
