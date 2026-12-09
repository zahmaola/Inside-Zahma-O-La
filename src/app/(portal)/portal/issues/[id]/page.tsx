import { notFound } from "next/navigation";
import { getFeedback, listFeedbackAttachments } from "@/lib/data/feedback";
import { IssueDetailView } from "@/components/feedback/issue-detail-view";
import { FeedbackAttachmentForm } from "@/components/forms/feedback-attachment-form";

export default async function PortalIssuePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const feedback = await getFeedback(id);
  if (!feedback) notFound();

  const attachments = await listFeedbackAttachments(id);

  return (
    <IssueDetailView
      feedback={feedback}
      attachments={attachments}
      backHref="/portal"
      backLabel="Issues"
      compact
      actions={
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-white">Add media</h3>
          <FeedbackAttachmentForm feedbackId={id} />
        </div>
      }
    />
  );
}
