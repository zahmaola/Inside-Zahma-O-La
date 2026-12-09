"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteFeedback, markFeedbackInvalid } from "@/app/actions/feedback";
import { toastResult } from "@/lib/toast";

export function FeedbackQuickActions({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <div className="flex justify-end gap-2">
      <button
        type="button"
        disabled={pending}
        className="text-[11px] text-zinc-500 hover:text-zinc-200 disabled:opacity-50"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          startTransition(async () => {
            const result = await markFeedbackInvalid(id);
            toastResult(result, "Marked duplicate");
            router.refresh();
          });
        }}
      >
        Duplicate
      </button>
      <button
        type="button"
        disabled={pending}
        className="text-[11px] text-zinc-500 hover:text-red-300 disabled:opacity-50"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!window.confirm("Delete this report?")) return;
          startTransition(async () => {
            const result = await deleteFeedback(id);
            toastResult(result, "Done");
            router.refresh();
          });
        }}
      >
        Delete
      </button>
    </div>
  );
}
