import type { ReactNode } from "react";
import { Suspense } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { DemoModeBanner } from "@/components/layout/demo-banner";
import { PageTransition } from "@/components/ui/page-transition";
import { isDemoMode } from "@/lib/demo/data";
import { getCurrentAdmin } from "@/lib/auth";
import { getPendingFeedbackCount } from "@/lib/data/feedback";

async function SidebarSlot() {
  const adminCtx = await getCurrentAdmin();
  const adminName =
    adminCtx?.admin?.display_name ??
    adminCtx?.user?.email?.split("@")[0] ??
    "Admin";
  return <Sidebar adminName={adminName} />;
}

async function TopbarSlot() {
  const [pending, adminCtx] = await Promise.all([
    getPendingFeedbackCount(),
    getCurrentAdmin(),
  ]);
  const adminName =
    adminCtx?.admin?.display_name ??
    adminCtx?.user?.email?.split("@")[0] ??
    "Admin";
  return <Topbar pendingFeedback={pending} adminName={adminName} />;
}

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="dashboard-atmosphere h-dvh overflow-hidden">
      <div className="flex h-full w-full gap-4 p-4 lg:gap-5">
        <Suspense
          fallback={
            <aside className="glass-panel hidden h-full w-[220px] shrink-0 rounded-2xl lg:block" />
          }
        >
          <SidebarSlot />
        </Suspense>

        <div className="glass-panel flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl">
          {isDemoMode() ? <DemoModeBanner /> : null}
          <div className="shrink-0 px-3 pt-3 md:px-4 md:pt-4">
            <Suspense
              fallback={
                <div className="glass-panel-soft h-9 animate-pulse rounded-lg" />
              }
            >
              <TopbarSlot />
            </Suspense>
          </div>
          <main className="min-h-0 flex-1 overflow-y-auto p-3 md:p-4">
            <Suspense fallback={null}>
              <PageTransition>{children}</PageTransition>
            </Suspense>
          </main>
        </div>
      </div>
      <Suspense fallback={null}>
        <MobileNav />
      </Suspense>
    </div>
  );
}
