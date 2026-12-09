"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { validateFeedback } from "@/app/actions/feedback";
import { toastResult } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { pointsForFeedback } from "@/lib/points/rules";
import type {
  FeedbackCategory,
  FeedbackSeverity,
  PointRules,
} from "@/types/database";

export function FeedbackValidateButton({
  id,
  category,
  severity,
  validated,
  hasReporter,
  rules,
}: {
  id: string;
  category: FeedbackCategory;
  severity: FeedbackSeverity;
  validated: boolean;
  hasReporter: boolean;
  rules: PointRules;
}) {
  const [done, setDone] = useState(validated);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const points = pointsForFeedback(category, severity, rules);

  if (done) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
        <Check className="h-3.5 w-3.5" />
        Validated
      </span>
    );
  }

  function onValidate(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setError(null);
    startTransition(async () => {
      const result = await validateFeedback(id);
      if (!toastResult(result, "Done")) {
        setError(result.error ?? "Failed to update");
        return;
      }
      setDone(true);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        type="button"
        size="sm"
        variant="accent"
        disabled={pending}
        onClick={onValidate}
        title={
          hasReporter
            ? `Award ${points} points for ${severity} severity`
            : `Validate (${points} pts — no reporter linked)`
        }
      >
        {pending ? "…" : `Validate · ${points} pts`}
      </Button>
      {error ? <p className="max-w-[10rem] text-right text-[10px] text-red-300">{error}</p> : null}
    </div>
  );
}
