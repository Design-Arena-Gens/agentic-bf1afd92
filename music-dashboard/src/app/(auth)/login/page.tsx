"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRightIcon, MusicalNoteIcon } from "@heroicons/react/24/outline";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("avery@artist.io");
  const [password, setPassword] = useState("password123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const redirectedFrom = params.get("redirectedFrom") ?? "/dashboard";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const json = await response.json().catch(() => ({}));
      setError(json.error ?? "Unable to sign in");
      setLoading(false);
      return;
    }
    router.replace(redirectedFrom);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(34,_211,_238,_0.15),_transparent)] px-6">
      <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_0_60px_rgba(14,165,233,0.08)]">
        <div className="absolute inset-0 bg-[var(--gradient)] opacity-70 blur-3xl" />
        <div className="relative z-10 px-10 py-12">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--surface-highlight)]">
              <MusicalNoteIcon className="h-6 w-6 text-[var(--accent)]" />
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-[var(--muted)]">
                Aurora OS
              </p>
              <h1 className="text-2xl font-semibold">Music Distribution Hub</h1>
            </div>
          </div>

          <form className="mt-10 space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-[var(--muted)]">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 text-[var(--foreground)] outline-none transition focus:border-[var(--accent)] focus:bg-[var(--surface-highlight)]"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-[var(--muted)]">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 text-[var(--foreground)] outline-none transition focus:border-[var(--accent)] focus:bg-[var(--surface-highlight)]"
                required
              />
            </div>
            {error && (
              <p className="rounded-xl border border-[var(--danger)] bg-[rgba(244,63,94,0.15)] px-4 py-3 text-sm text-[var(--danger)]">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-transparent bg-[var(--accent)] px-4 py-3 text-sm font-semibold uppercase tracking-[0.25em] text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{loading ? "Signing in..." : "Enter dashboard"}</span>
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </form>
          <div className="mt-8 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 text-xs text-[var(--muted)]">
            <p className="font-semibold text-[var(--foreground)]">
              Demo Accounts
            </p>
            <div className="mt-2 grid gap-2">
              <p>
                <strong>Artist</strong> · avery@artist.io / password123
              </p>
              <p>
                <strong>Label</strong> · ops@northwindrecords.com / password123
              </p>
              <p>
                <strong>Admin</strong> · jules@admin.com / adminadmin
              </p>
            </div>
          </div>
        </div>
      </div>
      <p className="mt-8 text-center text-xs uppercase tracking-[0.4em] text-[var(--muted)]">
        DISTRIBUTE · MONITOR · SCALE
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(34,_211,_238,_0.15),_transparent)] text-sm text-[var(--muted)]">
          Loading session...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
