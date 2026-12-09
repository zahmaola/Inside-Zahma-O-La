import { parseDefectDetails } from "@/lib/feedback/defect-template";
import {
  attachmentSectionLabel,
  isImageMime,
  isVideoMime,
  issueKey,
} from "@/lib/feedback/issue-key";
import type { Feedback, FeedbackAttachment } from "@/types/database";
import { format } from "date-fns";

type AttachmentWithUrl = FeedbackAttachment & { url?: string | null };

export type ExportIssue = Feedback & {
  attachments: AttachmentWithUrl[];
};

export function IssuesExportDocument({
  issues,
  title = "All issues export",
}: {
  issues: ExportIssue[];
  title?: string;
}) {
  return (
    <div className="issues-export mx-auto max-w-4xl px-4 py-8 text-zinc-100 print:max-w-none print:px-0 print:py-0 print:text-black">
      <header className="mb-10 border-b border-white/10 pb-6 print:border-black/20">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500 print:text-zinc-600">
          Inside Zahma
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-zinc-400 print:text-zinc-600">
          {issues.length} issues · exported {format(new Date(), "PPpp")}
        </p>
      </header>

      <div className="space-y-14">
        {issues.map((issue) => {
          const d = parseDefectDetails(issue.details);
          return (
            <article
              key={issue.id}
              className="break-inside-avoid space-y-5 border-b border-white/10 pb-12 print:border-black/15"
            >
              <div>
                <p className="text-xs text-zinc-500 print:text-zinc-600">
                  {issueKey(issue.id)} · {issue.status} · {issue.severity}
                </p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                  {issue.title}
                </h2>
                <p className="mt-2 text-sm text-zinc-400 print:text-zinc-600">
                  {issue.employees?.full_name ?? "Unknown"} ·{" "}
                  {format(new Date(issue.reported_at), "PPP")}
                </p>
              </div>

              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-zinc-500">Module/Feature</dt>
                  <dd>{d.module ?? issue.feature_module ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-zinc-500">Platform</dt>
                  <dd>{d.platforms?.length ? d.platforms.join(", ") : "—"}</dd>
                </div>
                <div>
                  <dt className="text-zinc-500">Environment</dt>
                  <dd>{d.environment ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-zinc-500">Version</dt>
                  <dd>{d.version ?? "—"}</dd>
                </div>
              </dl>

              {d.steps_to_reproduce ? (
                <section>
                  <h3 className="text-sm font-semibold">Steps to Reproduce</h3>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-zinc-300 print:text-zinc-800">
                    {d.steps_to_reproduce}
                  </p>
                </section>
              ) : null}
              {d.expected_results ? (
                <section>
                  <h3 className="text-sm font-semibold">Expected Results</h3>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-zinc-300 print:text-zinc-800">
                    {d.expected_results}
                  </p>
                </section>
              ) : null}
              {d.observed_behaviour ? (
                <section>
                  <h3 className="text-sm font-semibold">Observed Behaviour</h3>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-zinc-300 print:text-zinc-800">
                    {d.observed_behaviour}
                  </p>
                </section>
              ) : null}
              {!d.steps_to_reproduce && issue.description ? (
                <section>
                  <h3 className="text-sm font-semibold">Description</h3>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-zinc-300 print:text-zinc-800">
                    {issue.description}
                  </p>
                </section>
              ) : null}

              {issue.attachments.length > 0 ? (
                <div className="space-y-4">
                  {issue.attachments.map((file) => (
                    <figure key={file.id} className="space-y-2">
                      <figcaption className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                        {attachmentSectionLabel(file.file_name)}
                        {file.file_name ? ` · ${file.file_name}` : null}
                      </figcaption>
                      {isImageMime(file.mime_type, file.file_name) && file.url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={file.url}
                          alt={file.file_name ?? "Evidence"}
                          className="max-h-[520px] w-full rounded-lg border border-white/10 object-contain print:border-black/20"
                          loading="lazy"
                        />
                      ) : isVideoMime(file.mime_type, file.file_name) && file.url ? (
                        <video
                          src={file.url}
                          controls
                          playsInline
                          preload="metadata"
                          className="max-h-[520px] w-full rounded-lg border border-white/10 print:border-black/20"
                        />
                      ) : (
                        <p className="text-sm text-zinc-400">
                          {file.file_name ?? file.storage_path}
                        </p>
                      )}
                    </figure>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-zinc-500">No attachments</p>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
