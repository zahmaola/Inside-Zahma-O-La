import {
  getLeaderboard,
  getLeaderboardRange,
  getRecognition,
  type LeaderboardPeriod,
} from "@/lib/data/leaderboard";
import { formatRangeLabel } from "@/lib/dates/week";
import { getSettings } from "@/lib/data/settings";
import { PresentShell } from "@/components/layout/present-shell";
import { Podium } from "@/components/podium";
import { formatNumber } from "@/lib/utils";

const PERIOD_LABEL: Record<LeaderboardPeriod, string> = {
  weekly: "This week",
  monthly: "This month",
  all_time: "All time",
  department: "Department",
};

export default async function LeaderboardPresentPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string; department?: string }>;
}) {
  const { period: periodParam, department } = await searchParams;
  const period = (periodParam as LeaderboardPeriod) ?? "all_time";
  const settings = await getSettings();
  const departmentId =
    period === "department" ? department ?? settings.departments[0]?.id : null;
  const range = getLeaderboardRange(period);
  const rangeLabel = range ? formatRangeLabel(range.start, range.end) : "All time";

  const [board, recognition] = await Promise.all([
    getLeaderboard(period, departmentId),
    getRecognition(6, period),
  ]);

  const top = board.entries.slice(0, 8);
  const exitParams = new URLSearchParams();
  if (periodParam) exitParams.set("period", periodParam);
  if (department) exitParams.set("department", department);
  const exitQs = exitParams.toString();
  const exitHref = exitQs ? `/leaderboard?${exitQs}` : "/leaderboard";

  return (
    <PresentShell exitHref={exitHref}>
      <p className="text-sm uppercase tracking-[0.35em] text-amber-400/90">INSIDE ZAHMA</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-6xl">Leaderboard</h1>
      <p className="mt-3 text-xl text-zinc-400">
        {PERIOD_LABEL[period]} · {rangeLabel}
      </p>

      <div className="mt-10">
        <Podium entries={board.entries} />
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 md:p-8">
          <p className="text-sm uppercase tracking-widest text-zinc-500">Top contributors</p>
          <ul className="mt-6 space-y-4">
            {top.map((e) => (
              <li key={e.employeeId} className="flex items-baseline justify-between gap-4">
                <span className="w-10 text-2xl text-amber-500/80">#{e.rank}</span>
                <span className="min-w-0 flex-1 truncate text-xl md:text-2xl">{e.fullName}</span>
                <span className="text-lg text-zinc-500">{e.feedbackCount} fb</span>
                <span className="text-xl font-medium text-amber-300 md:text-2xl">
                  {formatNumber(e.points)}
                </span>
              </li>
            ))}
            {top.length === 0 ? (
              <li className="text-zinc-500">No points in this period yet.</li>
            ) : null}
          </ul>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 md:p-8">
          <p className="text-sm uppercase tracking-widest text-zinc-500">Recent recognition</p>
          <ul className="mt-6 space-y-5">
            {recognition.map((item) => (
              <li key={item.id}>
                <p className="text-lg font-medium text-white">{item.employeeName}</p>
                <p className="mt-1 line-clamp-2 text-sm text-zinc-400">{item.reason}</p>
                <p className="mt-1 text-amber-300">+{item.amount} pts</p>
              </li>
            ))}
            {recognition.length === 0 ? (
              <li className="text-zinc-500">No recognition items in this period.</li>
            ) : null}
          </ul>
        </div>
      </div>
    </PresentShell>
  );
}
