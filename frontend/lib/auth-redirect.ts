/** Same-origin path only; avoids open redirects from `?from=`. */
export function safePostAuthRedirect(from: string | null): string {
  if (!from || !from.startsWith("/") || from.startsWith("//")) return "/dashboard";
  return from;
}
