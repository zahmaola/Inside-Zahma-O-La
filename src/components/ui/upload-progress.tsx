"use client";

import { cn } from "@/lib/utils";

export function UploadProgressBar({
  open,
  label,
  percent,
  stepLabel,
}: {
  open: boolean;
  label: string;
  percent: number;
  stepLabel?: string;
}) {
  if (!open) return null;

  const value = Math.max(0, Math.min(100, percent));

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/55 p-4 backdrop-blur-sm sm:items-center">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#121214] p-5 shadow-2xl">
        <p className="text-sm font-medium text-white">{label}</p>
        {stepLabel ? (
          <p className="mt-1 truncate text-xs text-zinc-500">{stepLabel}</p>
        ) : null}
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className={cn(
              "h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-600 transition-[width] duration-150 ease-out",
              value < 8 ? "min-w-[8%]" : null,
            )}
            style={{ width: `${value}%` }}
          />
        </div>
        <p className="mt-2 text-right text-xs tabular-nums text-zinc-400">
          {value}%
        </p>
      </div>
    </div>
  );
}
