import { getAnalytics } from "@/lib/data/analytics";
import { formatRangeLabel, resolveDateRange, type DateRangePreset } from "@/lib/dates/week";
import { PresentShell } from "@/components/layout/present-shell";
import { AnalyticsCharts } from "@/components/charts/analytics-charts";
import { formatNumber, formatPercent } from "@/lib/utils";
import { labelCategory } from "@/lib/format-labels";

export default async function AnalyticsPresentPage({
  searchParams,
}: {
  searchParams: Promise<{ preset?: string }>;
}) {
  const { preset: presetParam } = await searchParams;
  const preset = (presetParam as DateRangePreset) ?? "this_week";
  const data = await getAnalytics(preset);
  const range = resolveDateRange(preset);
  const exitHref = presetParam ? `/analytics?preset=${presetParam}` : "/analytics";

  const topCategories = [...data.feedbackByCategory]
    .sort((a, b) => b.value - a.value)
    .slice(0, 4);
  const topSeverities = [...data.feedbackBySeverity].sort((a, b) => b.value - a.value);

  return (
    <PresentShell exitHref={exitHref}>
      <p className="text-sm uppercase tracking-[0.35em] text-amber-400/90">INSIDE ZAHMA</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-6xl">Analytics</h1>
      <p className="mt-3 text-xl text-zinc-400">
        {formatRangeLabel(range.start, range.end)}
      </p>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <p className="text-5xl font-semibold text-amber-400 md:text-6xl">
            {formatPercent(data.participation.participationRate)}
          </p>
          <p className="mt-2 text-zinc-500">Participation</p>
          <p className="mt-1 text-sm text-zinc-600">
            {data.participation.participatingEmployees}/
            {data.participation.activeEmployees} active
          </p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <p className="text-5xl font-semibold md:text-6xl">
            {formatNumber(data.participation.feedbackCount)}
          </p>
          <p className="mt-2 text-zinc-500">Feedback</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <p className="text-5xl font-semibold md:text-6xl">
            {formatNumber(data.participation.sessionsCount)}
          </p>
          <p className="mt-2 text-zinc-500">Sessions</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <ul className="space-y-2">
            {topSeverities.map((s) => (
              <li key={s.name} className="flex justify-between text-lg">
                <span className="capitalize text-zinc-400">{s.name}</span>
                <span className="font-medium text-white">{s.value}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-zinc-500">By severity</p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="min-w-0">
          <AnalyticsCharts data={data} />
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <p className="text-sm uppercase tracking-widest text-zinc-500">Top categories</p>
          <ul className="mt-6 space-y-4">
            {topCategories.map((c) => (
              <li key={c.name} className="flex items-baseline justify-between gap-3">
                <span className="text-lg text-zinc-300">{labelCategory(c.name)}</span>
                <span className="text-xl font-medium text-amber-300">{c.value}</span>
              </li>
            ))}
            {topCategories.length === 0 ? (
              <li className="text-zinc-500">No feedback in this range.</li>
            ) : null}
          </ul>
        </div>
      </div>
    </PresentShell>
  );
}
