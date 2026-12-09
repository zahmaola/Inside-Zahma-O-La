import Link from "next/link";
import { requireEmployee } from "@/lib/auth";
import { listFeedback } from "@/lib/data/feedback";
import { issueKey } from "@/lib/feedback/issue-key";
import { DEFECT_SEVERITY_OPTIONS } from "@/lib/feedback/defect-template";
import { Plus } from "lucide-react";

const STATUS_SHORT: Record<string, string> = {
  new: "New",
  under_review: "Review",
  in_progress: "Active",
  resolved: "Done",
  rejected: "Rejected",
};

export default async function PortalFeedbackPage() {
  const { employee } = await requireEmployee();
  const issues = await listFeedback({ employeeId: employee.id });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-medium text-white">My feedback</h2>
          <p className="text-xs text-zinc-500">{issues.length} reports</p>
        </div>
        <Link
          href="/portal/new"
          className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-950"
        >
          <Plus className="h-3.5 w-3.5" />
          New
        </Link>
      </div>

      <div className="divide-y divide-white/[0.06]">
        {issues.length === 0 ? (
          <p className="py-12 text-center text-sm text-zinc-500">No feedback yet.</p>
        ) : (
          issues.map((issue) => {
            const color =
              DEFECT_SEVERITY_OPTIONS.find((o) => o.value === issue.severity)?.color ??
              "#71717a";
            return (
              <Link
                key={issue.id}
                href={`/portal/feedback/${issue.id}`}
                className="flex items-center gap-3 py-3.5"
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] text-white">{issue.title}</p>
                  <p className="mt-0.5 text-[11px] text-zinc-500">{issueKey(issue.id)}</p>
                </div>
                <span className="shrink-0 text-[11px] text-zinc-500">
                  {STATUS_SHORT[issue.status] ?? issue.status}
                </span>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
