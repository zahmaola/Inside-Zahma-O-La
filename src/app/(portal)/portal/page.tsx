import Link from "next/link";
import { requireEmployee } from "@/lib/auth";
import { getEmployeeStats } from "@/lib/data/employees";
import { listFeedback } from "@/lib/data/feedback";
import { issueKey } from "@/lib/feedback/issue-key";
import { formatNumber } from "@/lib/utils";

export default async function PortalOverviewPage() {
  const { employee } = await requireEmployee();
  const [stats, mine] = await Promise.all([
    getEmployeeStats(employee.id),
    listFeedback({ employeeId: employee.id }),
  ]);

  const open = mine.filter((f) => !["resolved", "rejected"].includes(f.status)).length;
  const recent = mine.slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-medium text-white">Overview</h2>
        <p className="mt-1 text-xs text-zinc-500">Your testing activity only</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3">
          <p className="text-[11px] text-zinc-500">Points</p>
          <p className="mt-1 text-xl font-semibold text-white">
            {formatNumber(stats.totalPoints)}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3">
          <p className="text-[11px] text-zinc-500">Rank</p>
          <p className="mt-1 text-xl font-semibold text-white">
            {stats.rank ? `#${stats.rank}` : "—"}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3">
          <p className="text-[11px] text-zinc-500">My reports</p>
          <p className="mt-1 text-xl font-semibold text-white">{stats.feedbackCount}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3">
          <p className="text-[11px] text-zinc-500">Open</p>
          <p className="mt-1 text-xl font-semibold text-white">{open}</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-white">Recent</h3>
        <Link href="/portal/feedback" className="text-xs text-zinc-500 hover:text-zinc-300">
          See all
        </Link>
      </div>

      <div className="divide-y divide-white/[0.06]">
        {recent.length === 0 ? (
          <p className="py-8 text-center text-sm text-zinc-500">
            No reports yet.{" "}
            <Link href="/portal/new" className="text-zinc-300 underline-offset-2 hover:underline">
              Add one
            </Link>
          </p>
        ) : (
          recent.map((issue) => (
            <Link
              key={issue.id}
              href={`/portal/feedback/${issue.id}`}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm text-white">{issue.title}</p>
                <p className="mt-0.5 text-[11px] text-zinc-500">{issueKey(issue.id)}</p>
              </div>
              <span className="shrink-0 text-[11px] text-zinc-500">{issue.status}</span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
