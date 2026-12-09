import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key || url.includes("YOUR_PROJECT")) {
    // Allow browsing the shell before Supabase is configured.
    return supabaseResponse;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isAuthRoute = path.startsWith("/login");
  const isPortalRoute = path.startsWith("/portal");
  const isAdminRoute =
    path.startsWith("/overview") ||
    path.startsWith("/employees") ||
    path.startsWith("/feedback") ||
    path.startsWith("/missions") ||
    path.startsWith("/leaderboard") ||
    path.startsWith("/analytics") ||
    path.startsWith("/reports") ||
    path.startsWith("/settings") ||
    path === "/";

  let isAdmin = false;
  let isEmployee = false;

  if (user) {
    const [{ data: admin }, { data: employee }] = await Promise.all([
      supabase.from("admins").select("id").eq("user_id", user.id).maybeSingle(),
      supabase
        .from("employees")
        .select("id")
        .eq("user_id", user.id)
        .eq("status", "active")
        .maybeSingle(),
    ]);
    isAdmin = Boolean(admin);
    isEmployee = Boolean(employee);

    if (!isAdmin && !isEmployee) {
      await supabase.auth.signOut();
      if (!isAuthRoute) {
        const redirectUrl = request.nextUrl.clone();
        redirectUrl.pathname = "/login";
        redirectUrl.searchParams.set("error", "not_allowed");
        return NextResponse.redirect(redirectUrl);
      }
      return supabaseResponse;
    }
  }

  if (!user && (isAdminRoute || isPortalRoute) && !isAuthRoute) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/login";
    redirectUrl.searchParams.set("next", path);
    return NextResponse.redirect(redirectUrl);
  }

  if (user && isEmployee && !isAdmin && isAdminRoute) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/portal";
    return NextResponse.redirect(redirectUrl);
  }

  if (user && isAdmin && !isEmployee && isPortalRoute) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/overview";
    return NextResponse.redirect(redirectUrl);
  }

  if (user && isAuthRoute) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = isAdmin ? "/overview" : "/portal";
    return NextResponse.redirect(redirectUrl);
  }

  return supabaseResponse;
}
