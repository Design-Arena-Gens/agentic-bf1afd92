"use client";

import { useState } from "react";
import { User } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import {
  EnvelopeIcon,
  LockClosedIcon,
  MusicalNoteIcon,
} from "@heroicons/react/24/outline";

export default function SettingsPanel({ user }: { user: User }) {
  const [notifications, setNotifications] = useState({
    upload: true,
    approvals: true,
    distribution: true,
  });
  const [language, setLanguage] = useState("English");

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)]/80 p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface-highlight)] text-xl font-semibold text-[var(--accent)]">
            {user.name
              .split(" ")
              .map((name) => name[0])
              .join("")
              .slice(0, 2)}
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Profile
            </p>
            <h1 className="mt-2 text-2xl font-semibold">{user.name}</h1>
            <p className="mt-1 text-sm text-[var(--muted)]">{user.email}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Role: {user.role} · Joined {formatDate(new Date().toISOString())}
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)]/70 p-6">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
            <EnvelopeIcon className="h-5 w-5 text-[var(--accent)]" />
            Notifications
          </h2>
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
            Alert preferences
          </p>
          <div className="space-y-3 text-sm text-[var(--muted)]">
            <label className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 px-4 py-3">
              <span>Upload confirmations</span>
              <input
                type="checkbox"
                checked={notifications.upload}
                onChange={(event) =>
                  setNotifications((prev) => ({
                    ...prev,
                    upload: event.target.checked,
                  }))
                }
              />
            </label>
            <label className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 px-4 py-3">
              <span>Approval outcomes</span>
              <input
                type="checkbox"
                checked={notifications.approvals}
                onChange={(event) =>
                  setNotifications((prev) => ({
                    ...prev,
                    approvals: event.target.checked,
                  }))
                }
              />
            </label>
            <label className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 px-4 py-3">
              <span>Distribution status</span>
              <input
                type="checkbox"
                checked={notifications.distribution}
                onChange={(event) =>
                  setNotifications((prev) => ({
                    ...prev,
                    distribution: event.target.checked,
                  }))
                }
              />
            </label>
          </div>
        </div>

        <div className="space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)]/70 p-6">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
            <MusicalNoteIcon className="h-5 w-5 text-[var(--accent)]" />
            Localization
          </h2>
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
            Interface language
          </p>
          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
          >
            <option>English</option>
            <option>Spanish</option>
            <option>French</option>
            <option>German</option>
          </select>
          <p className="text-xs text-[var(--muted)]">
            Multilingual support is in preview. Additional locales will roll out in
            Phase 2.
          </p>
        </div>
      </section>

      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)]/70 p-6">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
          <LockClosedIcon className="h-5 w-5 text-[var(--accent)]" />
          Security zone
        </h2>
        <p className="mt-2 text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
          Sessions & compliance
        </p>
        <div className="mt-4 space-y-3 text-sm text-[var(--muted)]">
          <p>Session device: Browser · Secure (JWT)</p>
          <p>Encryption: AES-256 for assets · TLS 1.3 in transit</p>
          <button
            type="button"
            className="rounded-full border border-[var(--border)] px-4 py-2 text-xs uppercase tracking-[0.3em] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--foreground)]"
          >
            Generate compliance report
          </button>
        </div>
      </section>
    </div>
  );
}
