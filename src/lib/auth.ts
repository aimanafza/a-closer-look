import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";

export type HostRole = "host" | "editor" | "reviewer";

/** Returns the signed-in host and role, or redirects to the host sign-in page. */
export async function requireHost() {
  if (!supabaseConfigured) redirect("/host/login");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/host/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("user_id", user.id).maybeSingle();
  if (!profile) redirect("/host/login?error=not-a-host");

  return { user, role: profile.role as HostRole, supabase };
}
