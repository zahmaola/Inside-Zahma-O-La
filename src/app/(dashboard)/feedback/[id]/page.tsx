import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getFeedback,
  findSimilarFeedback,
  listFeedbackAttachments,
} from "@/lib/data/feedback";
import { getPointRules } from "@/lib/data/settings";
import { listEmployees } from "@/lib/data/employees";
import { IssueDetailView } from "@/components/feedback/issue-detail-view";
import { FeedbackDetailActions } from "@/components/forms/feedback-detail-actions";
import { FeedbackAttachmentForm } from "@/components/forms/feedback-attachment-form";
import { AlertTriangle } from "lucide-react";

export default async function FeedbackDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const feedback = await getFeedback(id);
  if (!feedback) notFound();

  const [similar, attachments, rules, employees] = await Promise.all([
    findSimilarFeedback(feedback.title, feedback.employee_id, 0.55),
    listFeedbackAttachments(id),
    getPointRules(),
    listEmployees(),
  ]);
  const others = similar.filter((s) => s.id !== feedback.id);

  return (
    <div className="space-y-8">
      {others.length > 0 ? (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-amber-200">
            <AlertTriangle className="h-4 w-4" />
            Similar reports
          </div>
          <div className="space-y-1">
            {others.map((s) => (
              <Link
                key={s.id}
                href={`/feedback/${s.id}`}
                className="block text-sm text-amber-100/90 hover:underline"
              >
                {s.title} ({s.status})
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      <IssueDetailView
        feedback={feedback}
        attachments={attachments}
        backHref="/feedback"
        backLabel="Back to feedback"
        actions={
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-white">Admin actions</h3>
              <FeedbackDetailActions
                feedback={feedback}
                rules={rules}
                employeeName={feedback.employees?.full_name ?? null}
                employees={employees}
              />
            </div>
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-white">Add attachment</h3>
              <FeedbackAttachmentForm feedbackId={id} />
            </div>
          </div>
        }
      />
    </div>
  );
}
