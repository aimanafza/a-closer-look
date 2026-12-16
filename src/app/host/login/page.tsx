import Link from "next/link";
import { ChevronLeft } from "@/components/ui/icons";
import { LoginForm } from "./LoginForm";
import { supabaseConfigured } from "@/lib/supabase/env";

export const metadata = { title: "Host sign in" };

const ERRORS: Record<string, string> = {
  link: "That sign-in link has expired or was already used. Request a new one.",
  "not-a-host": "This account is not set up as a host yet. Ask a reviewer to add you.",
};

export default async function HostLoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="mx-auto flex min-h-dvh max-w-[400px] flex-col justify-center px-5 py-16">
      <Link href="/" className="mb-10 inline-flex items-center gap-1.5 text-[14px] text-muted hover:text-ink">
        <ChevronLeft /> Today
      </Link>
      <p className="eyebrow mb-2">Host dashboard</p>
      <h1 className="display-m mb-8">Sign in</h1>
      {error && ERRORS[error] && (
        <p className="mb-6 border border-line bg-card p-4 text-[14px] text-ink-2" role="alert">
          {ERRORS[error]}
        </p>
      )}
      {supabaseConfigured ? (
        <LoginForm />
      ) : (
        <p className="text-ink-2">Supabase is not configured yet. Add the keys from .env.example to .env.local.</p>
      )}
    </main>
  );
}
