"use client";

import { useState, useTransition } from "react";
import {
  addAdminNotes,
  deleteFeedback,
  markFeedbackInvalid,
  reassignFeedback,
  updateFeedback,
  validateFeedback,
} from "@/app/actions/feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FEEDBACK_SEVERITIES,
  FEEDBACK_STATUSES,
  type Employee,
  type Feedback,
  type FeedbackSeverity,
  type FeedbackStatus,
  type PointRules,
} from "@/types/database";
import { pointsForFeedback } from "@/lib/points/rules";
import { toastFail, toastResult } from "@/lib/toast";
import { useRouter } from "next/navigation";

export function FeedbackDetailActions({
  feedback,
  rules,
  employeeName,
  employees,
}: {
  feedback: Feedback;
  rules: PointRules;
  employeeName?: string | null;
  employees: Employee[];
}) {
  const [status, setStatus] = useState<FeedbackStatus>(feedback.status);
  const [severity, setSeverity] = useState<FeedbackSeverity>(feedback.severity);
  const [assigneeId, setAssigneeId] = useState(feedback.employee_id ?? "");
  const [override, setOverride] = useState("");
  const [notes, setNotes] = useState(feedback.admin_notes ?? "");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const isSuggestion = feedback.category === "feature_suggestion";
  const suggestedPoints = pointsForFeedback(feedback.category, severity, rules);
  const overrideValue = override.trim() === "" ? undefined : Number(override);
  const finalPoints =
    overrideValue !== undefined && Number.isFinite(overrideValue)
      ? overrideValue
      : suggestedPoints;
  const hasEmployee = Boolean(feedback.employee_id);
  const activeEmployees = employees.filter((e) => e.status === "active");

  function saveStatus() {
    startTransition(async () => {
      const result = await updateFeedback(feedback.id, { status });
      toastResult(result, "Updated");
      router.refresh();
    });
  }

  function saveNotes() {
    startTransition(async () => {
      const result = await addAdminNotes({ id: feedback.id, admin_notes: notes });
      toastResult(result, "Updated");
      router.refresh();
    });
  }

  function onValidate() {
    startTransition(async () => {
      const result = await validateFeedback(feedback.id, {
        severity,
        ...(overrideValue !== undefined && Number.isFinite(overrideValue)
          ? { points_override: overrideValue }
          : {}),
      });
      toastResult(
        result,
        hasEmployee && finalPoints > 0
          ? `Done — ${finalPoints} pts to ${employeeName ?? "reporter"}`
          : "Done",
      );
      router.refresh();
    });
  }

  function onInvalid() {
    startTransition(async () => {
      const result = await markFeedbackInvalid(feedback.id);
      toastResult(result, "Marked duplicate");
      router.refresh();
    });
  }

  function onReassign() {
    if (!assigneeId) {
      toastFail("Pick an employee");
      return;
    }
    startTransition(async () => {
      const result = await reassignFeedback({
        id: feedback.id,
        employee_id: assigneeId,
      });
      toastResult(result, "Updated");
      router.refresh();
    });
  }

  function onDelete() {
    if (!window.confirm("Delete this report? Points for it will be removed.")) return;
    startTransition(async () => {
      const result = await deleteFeedback(feedback.id);
      if (!toastResult(result, "Done")) return;
      router.push("/feedback");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>Status</Label>
        <div className="flex gap-2">
          <Select value={status} onValueChange={(v) => setStatus(v as FeedbackStatus)}>
            <SelectTrigger className="flex-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FEEDBACK_STATUSES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button type="button" variant="secondary" disabled={pending} onClick={saveStatus}>
            Update
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Assign to</Label>
        <div className="flex gap-2">
          <Select value={assigneeId} onValueChange={setAssigneeId}>
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Employee" />
            </SelectTrigger>
            <SelectContent>
              {activeEmployees.map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.full_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button type="button" variant="secondary" disabled={pending} onClick={onReassign}>
            Switch
          </Button>
        </div>
        <p className="text-[11px] text-zinc-500">
          After validation, points move to the new person.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="admin_notes">Admin notes</Label>
        <Textarea
          id="admin_notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={4}
        />
        <Button type="button" variant="secondary" disabled={pending} onClick={saveNotes}>
          Save notes
        </Button>
      </div>

      <div className="glass-panel-soft space-y-4 rounded-2xl p-4">
        <div>
          <p className="text-sm font-medium text-white">Validation &amp; points</p>
          <p className="mt-1 text-xs text-zinc-500">
            Points are only awarded when you validate.
          </p>
        </div>

        {feedback.validated ? (
          <p className="text-sm text-emerald-400">
            Validated ·{" "}
            {feedback.points_awarded
              ? "points awarded"
              : hasEmployee
                ? "no points awarded"
                : "no reporter linked"}
          </p>
        ) : (
          <>
            {feedback.is_duplicate ? (
              <p className="text-sm text-red-300">
                Marked invalid / duplicate. You can still validate it to override.
              </p>
            ) : null}

            {!isSuggestion ? (
              <div className="space-y-2">
                <Label>Severity (adjust if needed)</Label>
                <Select
                  value={severity}
                  onValueChange={(v) => setSeverity(v as FeedbackSeverity)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FEEDBACK_SEVERITIES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor="points_override">
                Custom points (optional — default {suggestedPoints})
              </Label>
              <Input
                id="points_override"
                type="number"
                min={0}
                placeholder={String(suggestedPoints)}
                value={override}
                onChange={(e) => setOverride(e.target.value)}
              />
            </div>

            <p className="text-sm text-zinc-300">
              {hasEmployee ? (
                <>
                  Awards{" "}
                  <span className="font-medium text-white">{finalPoints} pts</span>{" "}
                  to {employeeName ?? "the reporter"}
                </>
              ) : (
                "No employee is linked to this report, so no points will be awarded."
              )}
            </p>
          </>
        )}

        <div className="flex flex-wrap gap-2">
          {!feedback.validated ? (
            <Button type="button" disabled={pending} onClick={onValidate}>
              Validate &amp; award points
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={onInvalid}
          >
            Mark duplicate
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={pending}
            onClick={onDelete}
          >
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}
