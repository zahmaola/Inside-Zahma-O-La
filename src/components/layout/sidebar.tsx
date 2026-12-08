"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "@/components/layout/nav-items";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createClient } from "@/lib/supabase/client";

const PRIMARY = NAV_ITEMS.slice(0, 4);
const SECONDARY = NAV_ITEMS.slice(4);

function NavLink({
  href,
  title,
  icon: Icon,
  active,
}: {
  href: string;
  title: string;
  icon: (typeof NAV_ITEMS)[number]["icon"];
  active: boolean;
}) {
  return (
    <Link
      href={href}
      prefetch
      className={cn(
        "flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px] leading-none transition-colors",
        active
          ? "bg-white/[0.08] font-medium text-white"
          : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200",
      )}
    >
      <Icon
        className={cn(
          "h-3.5 w-3.5 shrink-0 stroke-[1.75]",
          active ? "text-zinc-200" : "text-zinc-500",
        )}
      />
      <span className="truncate">{title}</span>
    </Link>
  );
}

export function Sidebar({ adminName = "Admin" }: { adminName?: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="glass-panel hidden h-full w-[220px] shrink-0 flex-col rounded-2xl lg:flex">
      <div className="flex shrink-0 items-center gap-2 px-3 pb-1 pt-3.5">
        <Link href="/overview" className="min-w-0 flex-1">
          <Image
            src="/brand/zahma-o-la-logo.png"
            alt="Zahma O La"
            width={1024}
            height={146}
            className="h-4 w-auto"
            priority
          />
        </Link>
      </div>

      <nav className="min-h-0 flex-1 space-y-5 overflow-y-auto px-2 py-3">
        <div>
          <p className="mb-1 px-2 text-[11px] font-medium text-zinc-500">Main</p>
          <div className="space-y-0.5">
            {PRIMARY.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                title={item.title}
                icon={item.icon}
                active={
                  pathname === item.href || pathname.startsWith(`${item.href}/`)
                }
              />
            ))}
          </div>
        </div>

        <div>
          <p className="mb-1 px-2 text-[11px] font-medium text-zinc-500">
            Insights
          </p>
          <div className="space-y-0.5">
            {SECONDARY.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                title={item.title}
                icon={item.icon}
                active={
                  pathname === item.href || pathname.startsWith(`${item.href}/`)
                }
              />
            ))}
          </div>
        </div>
      </nav>

      <div className="mt-auto shrink-0 border-t border-white/[0.06] p-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left transition hover:bg-white/[0.04]"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-[10px] font-medium text-zinc-200">
                {adminName.slice(0, 1).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1 truncate text-[13px] text-zinc-300">
                {adminName}
              </span>
              <ChevronDown className="h-3 w-3 text-zinc-600" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-52">
            <DropdownMenuItem onClick={() => router.push("/settings")}>
              Settings
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleSignOut}>
              <LogOut className="mr-2 h-3.5 w-3.5" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}
