import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "../src/lib/supabase/middleware";

// The secret admin login URL lives in an environment variable, never in code.
// Example: ADMIN_LOGIN_PATH=/mams-sect-control92
const ADMIN_LOGIN_PATH = process.env.ADMIN_LOGIN_PATH;
// The real page lives here, but it only answers when reached through the secret path.
const ADMIN_LOGIN_INTERNAL = "/internal-admin-signin";
// Old admin login URLs that must now look like they don't exist.
const HIDDEN_PATHS = [ADMIN_LOGIN_INTERNAL, "/login", "/admin/login", "/admin-login"];

const notFound = (request: NextRequest) =>
  NextResponse.rewrite(new URL("/404-not-found", request.url), { status: 404 });

// Lifetime attribution, first-click-wins: only set the cookie if the
// visitor doesn't already have one. A later affiliate link in the same
// browser never overrides an earlier referral.
const REFERRAL_COOKIE = "finasto_ref";
const REFERRAL_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Someone typed the secret path: show the admin login.
  if (ADMIN_LOGIN_PATH && path === ADMIN_LOGIN_PATH) {
    return NextResponse.rewrite(new URL(ADMIN_LOGIN_INTERNAL, request.url));
  }
  // Anyone typing the real or old admin login URLs gets a 404.
  if (HIDDEN_PATHS.includes(path)) return notFound(request);

  const response = await updateSession(request);

  const ref = request.nextUrl.searchParams.get("ref");
  if (ref && !request.cookies.has(REFERRAL_COOKIE)) {
    response.cookies.set(REFERRAL_COOKIE, ref, {
      maxAge: REFERRAL_COOKIE_MAX_AGE,
      path: "/",
      sameSite: "lax",
    });
  }

  return response;
}
