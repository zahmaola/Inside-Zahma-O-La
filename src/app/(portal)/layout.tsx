import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionContext } from "@/lib/auth";
import { PortalShell } from "@/components/portal/portal-shell";
import { PortalListSkeleton } from "@/components/ui/skeleton";

async function PortalGate({ children }: { children: ReactNode }) {
  const ctx = await getSessionContext();
  if (!ctx?.employee) {
    redirect(ctx?.admin ? "/overview" : "/login");
  }

  return (
    <PortalShell name={ctx.employee.full_name} avatarUrl={ctx.employee.avatar_url}>
      <Suspense fallback={<PortalListSkeleton />}>{children}</Suspense>
    </PortalShell>
  );
}

export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh bg-[#090909] px-4 pt-4">
          <PortalListSkeleton />
        </div>
      }
    >
      <PortalGate>{children}</PortalGate>
    </Suspense>
  );
}
