import { Suspense } from "react";
import {
  getLeaderboard,
  type LeaderboardPeriod,
} from "@/lib/data/leaderboard";
import { requireEmployee } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { LeaderboardTabs } from "@/components/forms/leaderboard-tabs";
import { formatNumber } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { Department } from "@/types/database";

export default async function PortalLeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string; department?: string }>;
}) {
  const { employee } = await requireEmployee();
  const { period: periodParam, department } = await searchParams;
  const period = (periodParam as LeaderboardPeriod) ?? "all_time";

  const supabase = await createClient();
  const { data: departments } = await supabase
    .from("departments")
    .select("id, name, slug, active, created_at, updated_at")
    .eq("active", true)
    .order("name");

  const deptList = (departments ?? []) as Department[];
  const board = await getLeaderboard(
    period,
    period === "department" ? department ?? deptList[0]?.id : null,
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-medium text-white">Leaderboard</h2>
        <p className="mt-1 text-xs text-zinc-500">View only</p>
      </div>

      <Suspense fallback={null}>
        <LeaderboardTabs
          period={period}
          departmentId={department ?? deptList[0]?.id}
          departments={deptList}
        />
      </Suspense>

      <div className="divide-y divide-white/[0.06]">
        {board.entries.map((entry) => {
          const mine = entry.employeeId === employee.id;
          return (
            <div
              key={entry.employeeId}
              className={cn(
                "flex items-center gap-3 py-3",
                mine && "rounded-lg bg-white/[0.04] px-2",
              )}
            >
              <span className="w-6 text-xs tabular-nums text-zinc-500">
                {entry.rank}
              </span>
              <div className="min-w-0 flex-1">
                <p className={cn("truncate text-sm", mine ? "text-white" : "text-zinc-200")}>
                  {entry.fullName}
                  {mine ? " (you)" : null}
                </p>
                <p className="truncate text-[11px] text-zinc-500">
                  {entry.departmentName ?? "—"} · {entry.feedbackCount} reports
                </p>
              </div>
              <span className="text-sm tabular-nums text-white">
                {formatNumber(entry.points)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
