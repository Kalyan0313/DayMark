import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const REFRESH_COOKIE = "refreshToken";

export function proxy(request: NextRequest) {
  const refresh = request.cookies.get(REFRESH_COOKIE);
  const { pathname } = request.nextUrl;

  if (
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/forgot-password"
  ) {
    // Keep auth pages reachable even if a stale refresh cookie exists.
    return NextResponse.next();
  }

  const isProtected =
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname === "/goals" ||
    pathname.startsWith("/goals/") ||
    pathname.startsWith("/day/") ||
    pathname.startsWith("/review/") ||
    pathname === "/analytics" ||
    pathname.startsWith("/analytics/") ||
    pathname === "/settings" ||
    pathname.startsWith("/settings/");

  if (isProtected) {
    if (!refresh) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/goals",
    "/goals/:path*",
    "/day/:path*",
    "/review/:path*",
    "/analytics",
    "/analytics/:path*",
    "/settings",
    "/settings/:path*",
    "/login",
    "/register",
    "/forgot-password",
  ],
};
