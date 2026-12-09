import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSessionContext } from "@/lib/auth";
import { PortalShell } from "@/components/portal/portal-shell";

export default async function PortalLayout({ children }: { children: ReactNode }) {
  const ctx = await getSessionContext();
  if (!ctx?.employee) {
    redirect(ctx?.admin ? "/overview" : "/login");
  }

  return (
    <PortalShell name={ctx.employee.full_name} avatarUrl={ctx.employee.avatar_url}>
      {children}
    </PortalShell>
  );
}
