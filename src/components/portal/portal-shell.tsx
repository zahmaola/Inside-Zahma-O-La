"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { PageTransition } from "@/components/ui/page-transition";
import { cn } from "@/lib/utils";
import { Home, ListTodo, Trophy, UserRound, LogOut } from "lucide-react";

const NAV = [
  { href: "/portal", label: "Home", icon: Home, match: (p: string) => p === "/portal" },
  {
    href: "/portal/feedback",
    label: "Mine",
    icon: ListTodo,
    match: (p: string) => p.startsWith("/portal/feedback") || p.startsWith("/portal/new"),
  },
  {
    href: "/portal/leaderboard",
    label: "Board",
    icon: Trophy,
    match: (p: string) => p.startsWith("/portal/leaderboard"),
  },
  {
    href: "/portal/profile",
    label: "Profile",
    icon: UserRound,
    match: (p: string) => p.startsWith("/portal/profile"),
  },
];

export function PortalShell({
  name,
  avatarUrl,
  children,
}: {
  name: string;
  avatarUrl?: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-dvh bg-[#090909] text-zinc-100">
      <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 pb-24 pt-4">
        <header className="mb-4 flex items-center justify-between gap-3 print:hidden">
          <div className="flex min-w-0 items-center gap-2.5">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt=""
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-xs font-medium text-zinc-300">
                {name.slice(0, 1).toUpperCase()}
              </div>
            )}
            <p className="truncate text-sm font-medium text-white">{name}</p>
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            aria-label="Sign out"
            className="rounded-lg p-2 text-zinc-500 transition hover:bg-white/[0.06] hover:text-zinc-200"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </header>

        <main className="flex-1">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#090909]/95 backdrop-blur-md print:hidden">
        <div className="mx-auto grid max-w-3xl grid-cols-4 px-1 py-1.5">
          {NAV.map((item) => {
            const active = item.match(pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-lg px-2 py-2 text-[10px] font-medium transition-colors duration-150 ease-out",
                  active ? "bg-white/[0.08] text-white" : "text-zinc-500 hover:text-zinc-300",
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
