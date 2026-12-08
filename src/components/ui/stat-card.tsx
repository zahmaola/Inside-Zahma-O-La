import { type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  className,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
  className?: string;
}) {
  return (
    <Card className={cn("transition hover:bg-white/[0.05]", className)}>
      <CardContent className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-zinc-500">{label}</p>
            <p className="mt-1.5 text-xl font-medium tracking-tight text-white">
              {value}
            </p>
            {hint ? <p className="mt-1 text-[11px] text-zinc-600">{hint}</p> : null}
          </div>
          {Icon ? (
            <div className="rounded-md border border-white/10 bg-white/[0.03] p-1.5 text-zinc-400">
              <Icon className="h-3.5 w-3.5 stroke-[1.75]" />
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
