"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/browser";

type State = "idle" | "sending" | "sent" | "error";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const { error } = await createClient().auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        shouldCreateUser: false,
      },
    });
    if (error) {
      setState("error");
      setMessage("We could not send a link to that address. Check it, or ask a reviewer to add you as a host.");
    } else {
      setState("sent");
    }
  }

  if (state === "sent") {
    return (
      <p className="text-ink-2" role="status">
        Check your inbox. The sign-in link for <span className="font-semibold text-ink">{email}</span> works once and
        expires in an hour.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div>
        <label htmlFor="email" className="mb-2 block text-[14px] font-medium">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="field"
        />
      </div>
      {state === "error" && (
        <p className="text-[14px] text-accent" role="alert">
          {message}
        </p>
      )}
      <button type="submit" className="btn btn-primary w-full" disabled={state === "sending" || !email}>
        {state === "sending" ? "Sending" : "Email me a sign-in link"}
      </button>
    </form>
  );
}
