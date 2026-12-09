"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createFeedback } from "@/app/actions/feedback";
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
import { UploadProgressBar } from "@/components/ui/upload-progress";
import type { Employee, FeedbackSeverity } from "@/types/database";
import {
  DEFECT_ENVIRONMENTS,
  DEFECT_MODULES,
  DEFECT_PLATFORMS,
  DEFECT_PROJECT,
  DEFECT_SEVERITY_OPTIONS,
  DEFECT_TEAM,
  composeDefectDescription,
} from "@/lib/feedback/defect-template";
import { uploadFeedbackMedia } from "@/lib/supabase/upload-with-progress";
import { cn } from "@/lib/utils";

function toggleValue(list: string[], value: string) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function PortalIssueForm({
  employees,
  defaultEmployeeId,
  showReporterPicker = false,
}: {
  employees: Employee[];
  defaultEmployeeId: string;
  showReporterPicker?: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const [employeeId, setEmployeeId] = useState(defaultEmployeeId);
  const [module, setModule] = useState("");
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [environment, setEnvironment] = useState("");
  const [severity, setSeverity] = useState<FeedbackSeverity>("medium");
  const [busy, setBusy] = useState(false);
  const [percent, setPercent] = useState(0);
  const [progressLabel, setProgressLabel] = useState("Saving…");
  const [stepLabel, setStepLabel] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!employeeId) {
      setError("Who raised it is required.");
      return;
    }
    if (!module) {
      setError("Module is required.");
      return;
    }
    if (platforms.length === 0) {
      setError("Pick a platform.");
      return;
    }

    const fd = new FormData(e.currentTarget);
    const details = {
      module,
      platforms,
      environment: environment || null,
      priority: "Medium",
      labels: ["Bugs"],
      steps_to_reproduce: String(fd.get("steps_to_reproduce") ?? "") || null,
      expected_results: String(fd.get("expected_results") ?? "") || null,
      observed_behaviour: String(fd.get("observed_behaviour") ?? "") || null,
      version: String(fd.get("version") ?? "") || null,
      developer_notes: null,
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
    setPercent(media.length ? 2 : 20);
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
        throw new Error(result.error ?? "Could not create issue.");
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
            const slice = p / media.length;
            setPercent(Math.round(base + slice));
          },
        });
      }

      setPercent(100);
      setProgressLabel("Done");
      router.push(`/portal/issues/${result.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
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

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="title">Title</Label>
          <Input id="title" name="title" required placeholder="Short issue title" />
        </div>

        {showReporterPicker ? (
          <div className="space-y-1.5">
            <Label>Who raised it</Label>
            <Select value={employeeId} onValueChange={setEmployeeId}>
              <SelectTrigger>
                <SelectValue placeholder="Select person" />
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
        ) : null}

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
                  "rounded-lg border px-3 py-1.5 text-xs transition",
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
          <Label htmlFor="steps_to_reproduce">Steps</Label>
          <Textarea
            id="steps_to_reproduce"
            name="steps_to_reproduce"
            rows={3}
            placeholder="1. …"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="expected_results">Expected</Label>
          <Textarea id="expected_results" name="expected_results" rows={2} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="observed_behaviour">Observed</Label>
          <Textarea id="observed_behaviour" name="observed_behaviour" rows={2} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="version">Version</Label>
          <Input id="version" name="version" placeholder="Optional" />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="evidence_before">Evidence</Label>
            <Input
              id="evidence_before"
              name="evidence_before"
              type="file"
              accept="image/*,video/*"
              disabled={busy}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="evidence_after">Expected fix media</Label>
            <Input
              id="evidence_after"
              name="evidence_after"
              type="file"
              accept="image/*,video/*"
              disabled={busy}
            />
          </div>
        </div>

        {error ? <p className="text-sm text-rose-300">{error}</p> : null}

        <Button type="submit" disabled={busy} className="w-full">
          {busy ? `Working… ${percent}%` : "Submit"}
        </Button>
      </form>
    </>
  );
}
