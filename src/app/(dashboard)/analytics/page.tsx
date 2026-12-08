import Link from "next/link";
import { Suspense } from "react";
import { getAnalytics } from "@/lib/data/analytics";
import { AnalyticsCharts } from "@/components/charts/analytics-charts";
import { AnalyticsPreset } from "@/components/forms/analytics-preset";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import type { DateRangePreset } from "@/lib/dates/week";
import { formatPercent } from "@/lib/utils";
import { formatRangeLabel, resolveDateRange } from "@/lib/dates/week";
import { PageHeader } from "@/components/layout/page-header";
import { Presentation } from "lucide-react";

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ preset?: string }>;
}) {
  const { preset: presetParam } = await searchParams;
  const preset = (presetParam as DateRangePreset) ?? "this_week";
  const data = await getAnalytics(preset);
  const range = resolveDateRange(preset);
  const presentHref = `/analytics/present?preset=${preset}`;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Insights"
        title="Analytics"
        description={formatRangeLabel(range.start, range.end)}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Suspense fallback={null}>
              <AnalyticsPreset preset={preset} />
            </Suspense>
            <Button variant="secondary" asChild className="gap-2">
              <Link href={presentHref}>
                <Presentation className="h-4 w-4" />
                Presentation
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Participation rate"
          value={formatPercent(data.participation.participationRate)}
          hint={`${data.participation.participatingEmployees}/${data.participation.activeEmployees} active`}
        />
        <StatCard label="Sessions" value={data.participation.sessionsCount} />
        <StatCard label="Feedback" value={data.participation.feedbackCount} />
        <StatCard label="Range" value={data.range.start.slice(5)} hint={`to ${data.range.end}`} />
      </div>

      <AnalyticsCharts data={data} />
    </div>
  );
}