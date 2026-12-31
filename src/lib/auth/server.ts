// import "server-only";
// import { cache } from "react";
// import { redirect } from "next/navigation";
// import { createClient } from "@/lib/supabase/server";
// import { isRole, roleHome, type Role } from "./roles";

// export type AuthContext = {
//   user: { id: string; email: string | null };
//   role: Role;
//   name: string | null;
// };

// export const getAuthContext = cache(async (): Promise<AuthContext | null> => {
//   const t0 = Date.now();
//   const supabase = await createClient();

//   // Verifies the JWT signature locally. No Supabase Auth network call.
//   const { data, error } = await supabase.auth.getClaims();
//   console.log("[auth] getClaims", Date.now() - t0, "ms");

//   const claims = data?.claims;
//   if (error || !claims) return null;

//   const role = claims.app_metadata?.role;
//   if (!isRole(role)) return null;

//   const t1 = Date.now();
//   const { data: profile } = await supabase
//     .from("profiles")
//     .select("name, status")
//     .eq("id", claims.sub)
//     .single();
//   console.log("[auth] profiles", Date.now() - t1, "ms");

//   if (!profile || profile.status !== "active") return null;

//   return {
//     user: { id: claims.sub, email: claims.email ?? null },
//     role,
//     name: profile.name ?? null,
//   };
// });

// export async function requireRole(required: Role): Promise<AuthContext> {
//   const ctx = await getAuthContext();
//   if (!ctx) redirect("/login");
//   if (ctx.role !== required) redirect(roleHome[ctx.role]);
//   return ctx;
// }
import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isRole, roleHome, type Role } from "./roles";

export type AuthContext = {
  user: { id: string; email: string | null };
  role: Role;
  name: string | null;
   aal: "aal1" | "aal2";
};

export const getAuthContext = cache(async (): Promise<AuthContext | null> => {
  const t0 = Date.now();
  const supabase = await createClient();

  // Verifies the JWT signature locally. No Supabase Auth network call.
  const { data, error } = await supabase.auth.getClaims();
  console.log("[auth] getClaims", Date.now() - t0, "ms");

  const claims = data?.claims;
  if (error || !claims) return null;

  const role = claims.app_metadata?.role;
  if (!isRole(role)) return null;
    const { data: profile } = await supabase
    .from("profiles")
    .select("status")
    .eq("id", claims.sub)
    .single();
  if (!profile || profile.status !== "active") return null;

  return {
    user: { id: claims.sub, email: claims.email ?? null },
    role,
    name: (claims.user_metadata?.name as string | undefined) ?? null,
    aal: claims.aal === "aal2" ? "aal2" : "aal1",
  };
});

// Set to false while you are still enrolling admin devices, then turn it on.
const ENFORCE_ADMIN_MFA = process.env.ENFORCE_ADMIN_MFA === "true";

export async function requireRole(
  required: Role,
  options: { allowAal1?: boolean } = {},
): Promise<AuthContext> {
  const ctx = await getAuthContext();
  if (!ctx) redirect("/");
  if (ctx.role !== required) redirect(roleHome[ctx.role]);

  // Admin pages and actions need the second step too.
  if (
    required === "admin" &&
    ENFORCE_ADMIN_MFA &&
    ctx.aal !== "aal2" &&
    !options.allowAal1
  ) {
       redirect("/internal-admin-signin/security");
  }
  return ctx;
}
