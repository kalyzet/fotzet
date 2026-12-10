import { NextResponse, type NextRequest } from "next/server";

const API_URL = process.env.API_URL ?? "http://localhost:8000";

const PROTECTED_PREFIXES = ["/dashboard", "/clubs"];
const GUEST_ONLY = ["/login"];

async function isAuthenticated(req: NextRequest): Promise<boolean> {
  const cookie = req.headers.get("cookie");
  if (!cookie || !cookie.includes("laravel_session")) return false;
  try {
    const res = await fetch(`${API_URL}/api/v1/auth/me`, {
      headers: { cookie, accept: "application/json" },
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function proxy(req: NextRequest): Promise<NextResponse> {
  const { pathname } = req.nextUrl;

  if (pathname === "/") {
    const authed = await isAuthenticated(req);
    return NextResponse.redirect(new URL(authed ? "/dashboard" : "/login", req.url));
  }

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  if (isProtected) {
    return (await isAuthenticated(req))
      ? NextResponse.next()
      : NextResponse.redirect(new URL("/login", req.url));
  }

  if (GUEST_ONLY.includes(pathname)) {
    return (await isAuthenticated(req))
      ? NextResponse.redirect(new URL("/dashboard", req.url))
      : NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard/:path*", "/clubs/:path*", "/login"],
};
