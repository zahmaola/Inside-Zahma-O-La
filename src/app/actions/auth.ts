"use server";

import { formatZodError, loginSchema } from "@/lib/validations/schemas";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { ROLE_COOKIE, roleCookieOptions, roleFromFlags } from "@/lib/auth-role";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

export type ActionResult = { error?: string; success?: boolean };

export async function loginAction(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
    };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: formatZodError(parsed.error) };
  }

  const supabase = await createClient();
  const { data: authData, error } = await supabase.auth.signInWithPassword(
    parsed.data,
  );

  if (error) {
    return { error: error.message };
  }

  const userId = authData.user?.id;
  if (!userId) {
    await supabase.auth.signOut();
    return { error: "Sign-in failed. Try again." };
  }

  const [{ data: admin }, { data: employee }] = await Promise.all([
    supabase.from("admins").select("id").eq("user_id", userId).maybeSingle(),
    supabase
      .from("employees")
      .select("id")
      .eq("user_id", userId)
      .eq("status", "active")
      .maybeSingle(),
  ]);

  if (!admin && !employee) {
    await supabase.auth.signOut();
    return { error: "This account does not have access." };
  }

  const role = roleFromFlags(Boolean(admin), Boolean(employee));
  if (role) {
    (await cookies()).set(ROLE_COOKIE, role, roleCookieOptions());
  }

  revalidatePath("/", "layout");
  const next = formData.get("next");
  if (typeof next === "string" && next.startsWith("/")) {
    if (admin && (next.startsWith("/portal") ? Boolean(employee) : true)) {
      redirect(next);
    }
    if (employee && next.startsWith("/portal")) {
      redirect(next);
    }
  }

  redirect(admin ? "/overview" : "/portal");
}

export async function logoutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  (await cookies()).set(ROLE_COOKIE, "", { ...roleCookieOptions(), maxAge: 0 });
  revalidatePath("/", "layout");
  redirect("/login");
}
