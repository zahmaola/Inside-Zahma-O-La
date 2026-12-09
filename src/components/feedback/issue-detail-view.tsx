import Link from "next/link";
import type { ReactNode } from "react";
import {
  DEFECT_SEVERITY_OPTIONS,
  parseDefectDetails,
} from "@/lib/feedback/defect-template";
import {
  attachmentSectionLabel,
  isImageMime,
  isVideoMime,
  issueKey,
} from "@/lib/feedback/issue-key";
import type { Feedback, FeedbackAttachment } from "@/types/database";
import { cn } from "@/lib/utils";

type AttachmentWithUrl = FeedbackAttachment & { url?: string | null };

const STATUS_LABEL: Record<string, string> = {
  new: "New",
  under_review: "In Review",
  in_progress: "In Progress",
  resolved: "Resolved",
  rejected: "Rejected",
};

function MetaRow({ label, children }: { label: string; children: ReactNode }) {
  if (!children) return null;
  return (
    <div className="space-y-1.5">
      <p className="text-[13px] font-medium text-zinc-500">{label}</p>
      <div className="text-[15px] leading-relaxed text-zinc-100">{children}</div>
    </div>
  );
}

function ProseBlock({ title, body }: { title: string; body?: string | null }) {
  if (!body?.trim()) return null;
  return (
    <section className="space-y-3">
      <h2 className="text-[15px] font-semibold text-white">{title}</h2>
      <div className="whitespace-pre-wrap text-[15px] leading-7 text-zinc-300">
        {body.trim()}
      </div>
    </section>
  );
}

function SeverityDot({ severity }: { severity: string }) {
  const color =
    DEFECT_SEVERITY_OPTIONS.find((o) => o.value === severity)?.color ?? "#a3a3a3";
  const label =
    DEFECT_SEVERITY_OPTIONS.find((o) => o.value === severity)?.label ?? severity;
  return (
    <span className="inline-flex items-center gap-2 text-[15px] text-zinc-100">
      <span
        className="inline-block h-2.5 w-2.5 rounded-full"
        style={{ backgroundColor: color }}
      />
      {label}
    </span>
  );
}

function PropertyRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="flex items-start gap-2.5 py-1.5 text-sm">
      <span className="mt-0.5 text-zinc-500" aria-hidden>
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="sr-only">{label}</p>
        <div className="truncate text-zinc-200">{value}</div>
      </div>
    </div>
  );
}

function EvidenceGallery({
  attachments,
}: {
  attachments: AttachmentWithUrl[];
}) {
  if (attachments.length === 0) return null;

  const groups = new Map<string, AttachmentWithUrl[]>();
  for (const file of attachments) {
    const label = attachmentSectionLabel(file.file_name);
    const list = groups.get(label) ?? [];
    list.push(file);
    groups.set(label, list);
  }

  return (
    <div className="space-y-8">
      {[...groups.entries()].map(([label, files]) => (
        <section key={label} className="space-y-3">
          <h2 className="text-[15px] font-semibold text-white">{label}</h2>
          <div className="space-y-4">
            {files.map((file) => {
              const image = isImageMime(file.mime_type, file.file_name);
              const video = isVideoMime(file.mime_type, file.file_name);
              if (image && file.url) {
                return (
                  <a
                    key={file.id}
                    href={file.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block overflow-hidden rounded-xl border border-white/10 bg-black/40"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={file.url}
                      alt={file.file_name ?? "Evidence"}
                      className="max-h-[70vh] w-full object-contain"
                      loading="lazy"
                    />
                  </a>
                );
              }
              if (video && file.url) {
                return (
                  <div
                    key={file.id}
                    className="overflow-hidden rounded-xl border border-white/10 bg-black/40"
                  >
                    <video
                      src={file.url}
                      controls
                      playsInline
                      preload="metadata"
                      className="max-h-[70vh] w-full"
                    />
                  </div>
                );
              }
              return (
                <div
                  key={file.id}
                  className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-zinc-300"
                >
                  {file.url ? (
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-amber-300 underline-offset-4 hover:underline"
                    >
                      {file.file_name ?? file.storage_path}
                    </a>
                  ) : (
                    file.file_name ?? file.storage_path
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

export function IssueDetailView({
  feedback,
  attachments,
  backHref,
  backLabel = "Back",
  actions,
  compact = false,
}: {
  feedback: Feedback;
  attachments: AttachmentWithUrl[];
  backHref: string;
  backLabel?: string;
  actions?: ReactNode;
  compact?: boolean;
}) {
  const d = parseDefectDetails(feedback.details);
  const key = issueKey(feedback.id);
  const hasStructured =
    d.steps_to_reproduce ||
    d.expected_results ||
    d.observed_behaviour ||
    d.platforms?.length ||
    d.environment ||
    d.module ||
    feedback.feature_module;

  return (
    <div className={cn("mx-auto w-full", compact ? "max-w-3xl" : "max-w-6xl")}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link
          href={backHref}
          className="text-sm text-zinc-500 transition hover:text-zinc-200"
        >
          ← {backLabel}
        </Link>
        <p className="truncate text-xs text-zinc-500">{key}</p>
      </div>

      <div
        className={cn(
          "grid gap-10",
          compact ? "gap-8" : "lg:grid-cols-[minmax(0,1fr)_240px]",
        )}
      >
        <div className={cn("min-w-0", compact ? "space-y-6" : "space-y-8")}>
          <header>
            <h1
              className={cn(
                "font-semibold tracking-tight text-white",
                compact ? "text-2xl" : "text-3xl md:text-4xl",
              )}
            >
              {feedback.title}
            </h1>
            {compact ? (
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-zinc-400">
                <span>{STATUS_LABEL[feedback.status] ?? feedback.status}</span>
                <span>·</span>
                <SeverityDot severity={feedback.severity} />
                {d.platforms?.length ? (
                  <>
                    <span>·</span>
                    <span>{d.platforms.join(", ")}</span>
                  </>
                ) : null}
              </div>
            ) : null}
          </header>

          <div className="space-y-5 border-b border-white/5 pb-8">
            <MetaRow label="Module/Feature">
              {d.module ?? feedback.feature_module ?? null}
            </MetaRow>
            <MetaRow label="Platform">
              {d.platforms?.length ? d.platforms.join(", ") : null}
            </MetaRow>
            <MetaRow label="Environment">{d.environment ?? null}</MetaRow>
            <MetaRow label="Severity">
              <SeverityDot severity={feedback.severity} />
            </MetaRow>
          </div>

          {hasStructured ? (
            <>
              <ProseBlock title="Steps to Reproduce" body={d.steps_to_reproduce} />
              <ProseBlock title="Expected Results" body={d.expected_results} />
              <ProseBlock title="Observed Behaviour" body={d.observed_behaviour} />
            </>
          ) : (
            <ProseBlock
              title="Description"
              body={feedback.description ?? "No description provided."}
            />
          )}

          <EvidenceGallery attachments={attachments} />

          {(d.environment || d.version || d.developer_notes) && (
            <div className="space-y-5 border-t border-white/5 pt-8">
              <MetaRow label="THE ENVIRONMENT">{d.environment ?? "—"}</MetaRow>
              <MetaRow label="The Version">{d.version ?? "—"}</MetaRow>
              <ProseBlock title="Developer notes" body={d.developer_notes} />
            </div>
          )}

          {actions ? <div className="border-t border-white/5 pt-6">{actions}</div> : null}
        </div>

        {compact ? null : (
          <aside className="space-y-8 lg:sticky lg:top-4 lg:self-start">
            <div>
              <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500">
                Properties
              </p>
              <div className="space-y-0.5">
                <PropertyRow
                  icon={<span className="text-amber-400">◐</span>}
                  label="Status"
                  value={STATUS_LABEL[feedback.status] ?? feedback.status}
                />
                <PropertyRow
                  icon={<span className="text-violet-400">◈</span>}
                  label="Team"
                  value={d.team ?? "6 — Testing & QA"}
                />
                <PropertyRow
                  icon={<span className="text-zinc-400">☰</span>}
                  label="Priority"
                  value={d.priority ?? "Medium"}
                />
                <PropertyRow
                  icon={<span className="text-zinc-400">◎</span>}
                  label="Reporter"
                  value={feedback.employees?.full_name ?? "Unknown"}
                />
              </div>
            </div>

            {d.labels?.length ? (
              <div>
                <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500">
                  Labels
                </p>
                <div className="flex flex-wrap gap-2">
                  {d.labels.map((label) => (
                    <span
                      key={label}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-zinc-200",
                      )}
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          label.toLowerCase().includes("bug")
                            ? "bg-rose-400"
                            : "bg-sky-400",
                        )}
                      />
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            <div>
              <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500">
                Project
              </p>
              <div className="space-y-1 text-sm text-zinc-200">
                <p>{d.project ?? "Zahma O La v2"}</p>
                <p className="text-zinc-500">{d.team ?? "6 — Testing & QA"}</p>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
