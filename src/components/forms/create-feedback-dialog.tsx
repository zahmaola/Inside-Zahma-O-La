"use client";

import { useState } from "react";
import { createFeedback } from "@/app/actions/feedback";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { UploadProgressBar } from "@/components/ui/upload-progress";
import type { Employee, FeedbackSeverity } from "@/types/database";
import {
  DEFECT_ENVIRONMENTS,
  DEFECT_LABELS,
  DEFECT_MODULES,
  DEFECT_PLATFORMS,
  DEFECT_PRIORITIES,
  DEFECT_PROJECT,
  DEFECT_SEVERITY_OPTIONS,
  DEFECT_TEAM,
  composeDefectDescription,
} from "@/lib/feedback/defect-template";
import { uploadFeedbackMedia } from "@/lib/supabase/upload-with-progress";
import { Plus } from "lucide-react";
import { toastFail, toastOk } from "@/lib/toast";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

function toggleValue(list: string[], value: string) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function CreateFeedbackDialog({ employees }: { employees: Employee[] }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [employeeId, setEmployeeId] = useState("");
  const [module, setModule] = useState("");
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [environment, setEnvironment] = useState("");
  const [severity, setSeverity] = useState<FeedbackSeverity>("medium");
  const [priority, setPriority] = useState("Medium");
  const [labels, setLabels] = useState<string[]>(["Bugs"]);
  const [busy, setBusy] = useState(false);
  const [percent, setPercent] = useState(0);
  const [progressLabel, setProgressLabel] = useState("Saving…");
  const [stepLabel, setStepLabel] = useState("");
  const router = useRouter();

  function resetForm() {
    setEmployeeId("");
    setModule("");
    setPlatforms([]);
    setEnvironment("");
    setSeverity("medium");
    setPriority("Medium");
    setLabels(["Bugs"]);
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!employeeId) {
      setError("Who raised the defect is required.");
      return;
    }
    if (!module) {
      setError("Module / Feature is required.");
      return;
    }
    if (platforms.length === 0) {
      setError("Select at least one platform.");
      return;
    }

    const fd = new FormData(e.currentTarget);
    const details = {
      module,
      platforms,
      environment: environment || null,
      priority: priority || null,
      labels,
      steps_to_reproduce: String(fd.get("steps_to_reproduce") ?? "") || null,
      expected_results: String(fd.get("expected_results") ?? "") || null,
      observed_behaviour: String(fd.get("observed_behaviour") ?? "") || null,
      version: String(fd.get("version") ?? "") || null,
      developer_notes: String(fd.get("developer_notes") ?? "") || null,
      project: DEFECT_PROJECT,
      team: DEFECT_TEAM,
    };

    const evidenceBefore = fd.get("evidence_before");
    const evidenceAfter = fd.get("evidence_after");
    const media: File[] = [];
    if (evidenceBefore instanceof File && evidenceBefore.size > 0) {
      media.push(
        new File([evidenceBefore], `evidence-before-${evidenceBefore.name}`, {
          type: evidenceBefore.type,
        }),
      );
    }
    if (evidenceAfter instanceof File && evidenceAfter.size > 0) {
      media.push(
        new File([evidenceAfter], `expected-fix-${evidenceAfter.name}`, {
          type: evidenceAfter.type,
        }),
      );
    }

    setBusy(true);
    setPercent(media.length ? 2 : 25);
    setProgressLabel("Creating issue…");
    setStepLabel("");

    try {
      const result = await createFeedback({
        title: String(fd.get("title")),
        description: composeDefectDescription(details) || null,
        employee_id: employeeId,
        feature_module: module,
        category: "bug",
        severity,
        status: "under_review",
        is_duplicate: false,
        details,
      });

      if (result.error || !result.id) {
        throw new Error(result.error ?? "Could not create defect.");
      }

      for (let i = 0; i < media.length; i++) {
        const file = media[i];
        setProgressLabel(`Uploading ${i + 1} of ${media.length}`);
        setStepLabel(file.name);
        await uploadFeedbackMedia({
          feedbackId: result.id,
          file,
          onProgress: ({ percent: p }) => {
            const base = (i / media.length) * 100;
            setPercent(Math.round(base + p / media.length));
          },
        });
      }

      setPercent(100);
      toastOk("Done");
      resetForm();
      setOpen(false);
      router.refresh();
      router.push(`/feedback/${result.id}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update";
      setError(message);
      toastFail(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <UploadProgressBar
        open={busy}
        label={progressLabel}
        percent={percent}
        stepLabel={stepLabel}
      />
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (busy) return;
        setOpen(next);
        if (!next) resetForm();
      }}
    >
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          New feedback
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Defect raising</DialogTitle>
        </DialogHeader>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-500">
            Default properties
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-zinc-300">
              {DEFECT_PROJECT}
            </span>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300">
              In Review
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-zinc-300">
              {DEFECT_TEAM}
            </span>
            {employeeId ? (
              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs text-amber-200">
                Raised by{" "}
                {employees.find((e) => e.id === employeeId)?.full_name ?? "selected"}
              </span>
            ) : (
              <span className="rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs text-red-200">
                Raised by — select below
              </span>
            )}
          </div>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
          {error ? (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
              {error}
            </p>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="raised_by">Who raised the defect</Label>
            <Select value={employeeId} onValueChange={setEmployeeId}>
              <SelectTrigger id="raised_by">
                <SelectValue placeholder="Select reporter" />
              </SelectTrigger>
              <SelectContent>
                {employees.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              required
              minLength={3}
              placeholder="Enter issue title"
            />
          </div>

          <div className="space-y-2">
            <Label>Module / Feature</Label>
            <p className="text-xs text-zinc-500">Where the defect was found</p>
            <Select value={module} onValueChange={setModule}>
              <SelectTrigger>
                <SelectValue placeholder="Select an option" />
              </SelectTrigger>
              <SelectContent>
                {DEFECT_MODULES.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Platform</Label>
            <p className="text-xs text-zinc-500">iOS, Android, or Web</p>
            <div className="flex flex-wrap gap-2">
              {DEFECT_PLATFORMS.map((p) => {
                const active = platforms.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPlatforms((prev) => toggleValue(prev, p))}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-sm transition",
                      active
                        ? "border-white bg-white text-zinc-950"
                        : "border-white/15 text-zinc-300 hover:bg-white/5",
                    )}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Environment</Label>
              <Select value={environment} onValueChange={setEnvironment}>
                <SelectTrigger>
                  <SelectValue placeholder="Select an option" />
                </SelectTrigger>
                <SelectContent>
                  {DEFECT_ENVIRONMENTS.map((env) => (
                    <SelectItem key={env} value={env}>
                      {env}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Severity</Label>
              <Select
                value={severity}
                onValueChange={(v) => setSeverity(v as FeedbackSeverity)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DEFECT_SEVERITY_OPTIONS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="steps_to_reproduce">Steps to Reproduce</Label>
            <p className="text-xs text-zinc-500">Numbered, exact steps</p>
            <Textarea
              id="steps_to_reproduce"
              name="steps_to_reproduce"
              rows={4}
              required
              placeholder="1. …&#10;2. …&#10;3. …"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="expected_results">Expected Results</Label>
            <p className="text-xs text-zinc-500">What should happen</p>
            <Textarea
              id="expected_results"
              name="expected_results"
              rows={3}
              required
              placeholder="Enter text"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="observed_behaviour">Observed Behaviour</Label>
            <p className="text-xs text-zinc-500">What actually happened</p>
            <Textarea
              id="observed_behaviour"
              name="observed_behaviour"
              rows={3}
              required
              placeholder="Enter text"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="evidence_before">Evidence before fix</Label>
              <Input id="evidence_before" name="evidence_before" type="file" accept="image/*,video/*,.pdf" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="evidence_after">Expected results fix</Label>
              <Input id="evidence_after" name="evidence_after" type="file" accept="image/*,video/*,.pdf" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a priority" />
                </SelectTrigger>
                <SelectContent>
                  {DEFECT_PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="version">Version</Label>
              <Input id="version" name="version" placeholder="App / build version" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Labels</Label>
            <div className="flex flex-wrap gap-2">
              {DEFECT_LABELS.map((label) => {
                const active = labels.includes(label);
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setLabels((prev) => toggleValue(prev, label))}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs transition",
                      active
                        ? "border-white bg-white text-zinc-950"
                        : "border-white/15 text-zinc-400 hover:bg-white/5",
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="developer_notes">Developer notes</Label>
            <p className="text-xs text-zinc-500">Below need to be filled by the developer</p>
            <Textarea
              id="developer_notes"
              name="developer_notes"
              rows={3}
              placeholder="Enter text"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              disabled={busy}
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? `Working… ${percent}%` : "Create defect"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
    </>
  );
}
