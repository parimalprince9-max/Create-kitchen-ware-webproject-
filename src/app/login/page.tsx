"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const params = useSearchParams();
  const next = params.get("next") ?? "/app";
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("sending");
    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: redirectTo },
    });
    if (error) {
      setStatus("error");
      setMessage(error.message);
    } else {
      setStatus("sent");
    }
  }

  return (
    <div className="w-full max-w-sm">
      <Link href="/" className="mb-8 block text-center text-xl font-extrabold">
        Script<span className="text-brand-500">Kit</span>
      </Link>
      <div className="card">
        {status === "sent" ? (
          <div className="text-center">
            <div className="mb-3 text-4xl">📬</div>
            <h1 className="text-xl font-bold">Check your inbox!</h1>
            <p className="mt-2 text-sm text-neutral-400">
              We sent a magic link to <span className="text-neutral-200">{email}</span>. Open it to
              log in instantly.
            </p>
          </div>
        ) : (
          <>
            <h1 className="text-xl font-bold">Log in / Sign up</h1>
            <p className="mt-1 text-sm text-neutral-400">
              Enter your email — we&apos;ll send a magic link. No password needed.
            </p>
            <form onSubmit={handleSubmit} className="mt-5 space-y-3">
              <div>
                <label className="label" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input"
                />
              </div>
              <button type="submit" disabled={status === "sending"} className="btn-primary w-full">
                {status === "sending" ? "Sending..." : "Send magic link"}
              </button>
              {status === "error" && <p className="text-sm text-red-400">{message}</p>}
            </form>
            <p className="mt-4 text-center text-xs text-neutral-500">
              Get 2 free credits the moment you sign up 🎁
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Suspense fallback={<div className="text-neutral-500">Loading…</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
