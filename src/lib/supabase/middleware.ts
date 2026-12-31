import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(list) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Verifies the JWT locally (no Supabase network call) when the project
  // uses asymmetric JWT signing keys. Still refreshes an expired session.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims ?? null;

  const path = request.nextUrl.pathname;
  const protectedArea = ["/admin", "/affiliate", "/associate", "/master"].some(
    (p) => path === p || path.startsWith(p + "/"),
  );

   if (protectedArea && !user) {
    // Admin area: never reveal where the admin login is. Show a plain 404.
    if (path === "/admin" || path.startsWith("/admin/")) {
      return NextResponse.rewrite(new URL("/404-not-found", request.url), {
        status: 404,
      });
    }
    // Affiliates and stockists use the public sign-in page.
    const url = request.nextUrl.clone();
    url.pathname = "/sign-in";
    url.search = `?next=${encodeURIComponent(path)}`;
    return NextResponse.redirect(url);
  }
  return response;
}
