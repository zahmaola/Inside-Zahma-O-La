export const ROLE_COOKIE = "iz_role";

export type AppRole = "admin" | "employee" | "both";

export function roleCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
    secure: process.env.NODE_ENV === "production",
  };
}

export function flagsFromRole(role: string | undefined) {
  return {
    isAdmin: role === "admin" || role === "both",
    isEmployee: role === "employee" || role === "both",
  };
}

export function roleFromFlags(isAdmin: boolean, isEmployee: boolean): AppRole | null {
  if (isAdmin && isEmployee) return "both";
  if (isAdmin) return "admin";
  if (isEmployee) return "employee";
  return null;
}
