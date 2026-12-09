import { notFound } from "next/navigation";
import { requireEmployee } from "@/lib/auth";
import { getFeedback, listFeedbackAttachments } from "@/lib/data/feedback";
import { IssueDetailView } from "@/components/feedback/issue-detail-view";
import { FeedbackAttachmentForm } from "@/components/forms/feedback-attachment-form";
import { PortalFeedbackEditForm } from "@/components/portal/portal-feedback-edit-form";

export default async function PortalFeedbackDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { employee } = await requireEmployee();
  const { id } = await params;
  const feedback = await getFeedback(id);
  if (!feedback || feedback.employee_id !== employee.id) notFound();

  const attachments = await listFeedbackAttachments(id);

  return (
    <IssueDetailView
      feedback={feedback}
      attachments={attachments}
      backHref="/portal/feedback"
      backLabel="My feedback"
      compact
      actions={
        <div className="space-y-6">
          <PortalFeedbackEditForm feedback={feedback} />
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-white">Add media</h3>
            <FeedbackAttachmentForm feedbackId={id} />
          </div>
        </div>
      }
    />
  );
}
