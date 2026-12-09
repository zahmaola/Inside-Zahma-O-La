"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateOwnFeedback } from "@/app/actions/portal";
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
import type { Feedback, FeedbackSeverity } from "@/types/database";
import {
  DEFECT_ENVIRONMENTS,
  DEFECT_MODULES,
  DEFECT_PLATFORMS,
  DEFECT_SEVERITY_OPTIONS,
  parseDefectDetails,
} from "@/lib/feedback/defect-template";
import { cn } from "@/lib/utils";
import { toastResult } from "@/lib/toast";

function toggleValue(list: string[], value: string) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function PortalFeedbackEditForm({ feedback }: { feedback: Feedback }) {
  const d = parseDefectDetails(feedback.details);
  const [title, setTitle] = useState(feedback.title);
  const [module, setModule] = useState(d.module ?? feedback.feature_module ?? "");
  const [platforms, setPlatforms] = useState<string[]>(d.platforms ?? []);
  const [environment, setEnvironment] = useState(d.environment ?? "");
  const [severity, setSeverity] = useState<FeedbackSeverity>(feedback.severity);
  const [steps, setSteps] = useState(d.steps_to_reproduce ?? "");
  const [expected, setExpected] = useState(d.expected_results ?? "");
  const [observed, setObserved] = useState(d.observed_behaviour ?? "");
  const [version, setVersion] = useState(d.version ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const router = useRouter();

  async function onSave() {
    setError(null);
    setSaved(false);
    setBusy(true);
    try {
      const details = {
        ...d,
        module: module || null,
        platforms,
        environment: environment || null,
        steps_to_reproduce: steps || null,
        expected_results: expected || null,
        observed_behaviour: observed || null,
        version: version || null,
      };
      const result = await updateOwnFeedback({
        id: feedback.id,
        title,
        feature_module: module || null,
        severity,
        details,
      });
      if (!toastResult(result, "Updated")) {
        setError(result.error ?? "Failed to update");
        return;
      }
      setSaved(true);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4 rounded-xl border border-white/10 bg-white/[0.02] p-4">
      <h3 className="text-sm font-medium text-white">Edit your report</h3>

      <div className="space-y-1.5">
        <Label htmlFor="edit-title">Title</Label>
        <Input id="edit-title" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>

      <div className="space-y-1.5">
        <Label>Module</Label>
        <Select value={module} onValueChange={setModule}>
          <SelectTrigger>
            <SelectValue placeholder="Select" />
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

      <div className="space-y-1.5">
        <Label>Platform</Label>
        <div className="flex flex-wrap gap-2">
          {DEFECT_PLATFORMS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPlatforms((prev) => toggleValue(prev, p))}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-xs",
                platforms.includes(p)
                  ? "border-white/25 bg-white text-zinc-950"
                  : "border-white/10 text-zinc-400",
              )}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Environment</Label>
          <Select value={environment} onValueChange={setEnvironment}>
            <SelectTrigger>
              <SelectValue placeholder="Select" />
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
        <div className="space-y-1.5">
          <Label>Severity</Label>
          <Select
            value={severity}
            onValueChange={(v) => setSeverity(v as FeedbackSeverity)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DEFECT_SEVERITY_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Steps</Label>
        <Textarea value={steps} onChange={(e) => setSteps(e.target.value)} rows={3} />
      </div>
      <div className="space-y-1.5">
        <Label>Expected</Label>
        <Textarea value={expected} onChange={(e) => setExpected(e.target.value)} rows={2} />
      </div>
      <div className="space-y-1.5">
        <Label>Observed</Label>
        <Textarea value={observed} onChange={(e) => setObserved(e.target.value)} rows={2} />
      </div>
      <div className="space-y-1.5">
        <Label>Version</Label>
        <Input value={version} onChange={(e) => setVersion(e.target.value)} />
      </div>

      {error ? <p className="text-sm text-rose-300">{error}</p> : null}
      {saved ? <p className="text-sm text-emerald-300">Saved.</p> : null}

      <Button type="button" disabled={busy} onClick={() => void onSave()} className="w-full">
        {busy ? "Saving…" : "Save changes"}
      </Button>
      <p className="text-[11px] text-zinc-500">
        Status and validation are admin-only — you can edit the report content.
      </p>
    </div>
  );
}
