import Link from "next/link";
import { X } from "lucide-react";
import type { ReactNode } from "react";

export function PresentShell({
  exitHref,
  children,
}: {
  exitHref: string;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex min-h-screen flex-col overflow-y-auto bg-[#0A0A0A] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(245,158,11,0.15),_transparent_60%)]" />
      <Link
        href={exitHref}
        className="absolute right-6 top-6 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/50 text-zinc-400 hover:text-white"
        aria-label="Exit presentation"
      >
        <X className="h-5 w-5" />
      </Link>
      <div className="relative flex flex-1 flex-col px-8 py-14 md:px-16 lg:px-20">
        {children}
      </div>
    </div>
  );
}
