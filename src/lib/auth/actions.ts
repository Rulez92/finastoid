"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isRole, portalEnabled, roleHome } from "./roles";

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(200),
   next: z.string().optional(),
  portal: z.enum(["admin", "user"]).default("user"),
});

const GENERIC = "Invalid email or password.";

// Only same-site relative paths (blocks open redirects like //evil.com)
function safeNext(next?: string): string | null {
  if (!next) return null;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\"))
    return null;
  return next;
}

export async function signInAction(
  input: unknown,
): Promise<{ error: string } | { redirectTo: string }> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { error: GENERIC };
 const { email, password, next, portal } = parsed.data;

  // The admin portal is only valid when the request really came from the
  // secret admin login page. The client can't be trusted to say so.
  if (portal === "admin") {
    const secret = process.env.ADMIN_LOGIN_PATH;
    const referer = (await headers()).get("referer") ?? "";
    let refererPath = "";
    try {
      refererPath = new URL(referer).pathname;
    } catch {}
    if (!secret || refererPath !== secret) return { error: GENERIC };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error || !data.user) return { error: GENERIC };

  const role = data.user.app_metadata?.role;
  if (!isRole(role) || !portalEnabled[role]) {
    await supabase.auth.signOut();
    return { error: GENERIC };
  }

   // Each login page accepts only its own kind of account
  if ((role === "admin") !== (portal === "admin")) {
    await supabase.auth.signOut();
    return { error: GENERIC };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("status")
    .eq("id", data.user.id) 
    .single();
  if (profile?.status !== "active") {
    await supabase.auth.signOut(); 
    return { error: GENERIC };
  }

  const target = safeNext(next); 
  // Only honour `next` if it belongs to this role's area
  return {
    redirectTo:
     target &&
      (target === roleHome[role] || target.startsWith(roleHome[role] + "/"))
        ? target
        : roleHome[role],
  };
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
