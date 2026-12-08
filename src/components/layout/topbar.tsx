"use client";

import { useRouter } from "next/navigation";
import { Bell, Search } from "lucide-react";

export function Topbar({
  pendingFeedback = 0,
}: {
  pendingFeedback?: number;
  adminName?: string;
}) {
  const router = useRouter();

  return (
    <header className="flex items-center gap-2">
      <div className="glass-panel-soft relative flex h-9 min-w-0 flex-1 items-center rounded-lg px-3">
        <Search className="mr-2 h-3.5 w-3.5 shrink-0 stroke-[1.75] text-zinc-500" />
        <input
          type="search"
          placeholder="Search…"
          className="h-full w-full bg-transparent text-[13px] text-white outline-none placeholder:text-zinc-500"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              const q = (e.target as HTMLInputElement).value.trim();
              if (q) router.push(`/feedback?q=${encodeURIComponent(q)}`);
            }
          }}
        />
        <kbd className="ml-2 hidden shrink-0 items-center rounded border border-white/10 px-1.5 py-0.5 text-[10px] leading-none text-zinc-500 sm:inline-flex">
          ⌘K
        </kbd>
      </div>

      <button
        type="button"
        className="glass-panel-soft relative flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
        onClick={() => router.push("/feedback?status=new")}
        aria-label="Pending feedback"
      >
        <Bell className="h-3.5 w-3.5 stroke-[1.75]" />
        {pendingFeedback > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-white px-1 text-[9px] font-semibold text-black">
            {pendingFeedback > 99 ? "99+" : pendingFeedback}
          </span>
        ) : null}
      </button>
    </header>
  );
}
