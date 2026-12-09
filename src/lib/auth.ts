import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Admin, Employee } from "@/types/database";

export type SessionContext = {
  user: { id: string; email?: string | null };
  admin: Admin | null;
  employee: Employee | null;
};

/** Deduped per request — safe to call from layout + pages. */
export const getSessionContext = cache(async (): Promise<SessionContext | null> => {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const [{ data: admin }, { data: employee }] = await Promise.all([
    supabase
      .from("admins")
      .select("id, user_id, display_name, email, created_at, updated_at")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("employees")
      .select(
        "id, full_name, department_id, job_title, avatar_url, status, date_added, created_at, updated_at, user_id, email, departments(*)",
      )
      .eq("user_id", user.id)
      .eq("status", "active")
      .maybeSingle(),
  ]);

  return {
    user: { id: user.id, email: user.email },
    admin: (admin as Admin | null) ?? null,
    employee: (employee as Employee | null) ?? null,
  };
});

/** @deprecated Prefer getSessionContext — kept for admin layout callers. */
export const getCurrentAdmin = cache(async () => {
  const ctx = await getSessionContext();
  if (!ctx?.user) return null;
  return { user: ctx.user, admin: ctx.admin };
});

export async function requireAdmin() {
  const ctx = await getSessionContext();
  if (!ctx?.user || !ctx.admin) {
    throw new Error("Unauthorized");
  }
  return { user: ctx.user, admin: ctx.admin };
}

export async function requireEmployee() {
  const ctx = await getSessionContext();
  if (!ctx?.user || !ctx.employee) {
    throw new Error("Unauthorized");
  }
  return { user: ctx.user, employee: ctx.employee };
}

export async function requireAdminOrEmployee() {
  const ctx = await getSessionContext();
  if (!ctx?.user || (!ctx.admin && !ctx.employee)) {
    throw new Error("Unauthorized");
  }
  return ctx;
}
