"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BellIcon,
  MagnifyingGlassIcon,
  PowerIcon,
} from "@heroicons/react/24/outline";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";
import { User } from "@/lib/types";

interface Props {
  user: Pick<User, "name" | "email" | "role">;
  onSearch?: (value: string) => void;
}

export function TopBar({ user, onSearch }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
  }

  return (
    <header className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)]/70 px-8 py-4 backdrop-blur-lg">
      <div className="flex flex-1 items-center gap-3">
        <div className="relative hidden max-w-md flex-1 md:block">
          <MagnifyingGlassIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              onSearch?.(event.target.value);
            }}
            placeholder="Search releases, ISRCs, or artists..."
            className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/80 px-12 py-3 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--accent)] focus:bg-[var(--surface-highlight)]"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          className={cn(
            "relative flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--foreground)]",
          )}
        >
          <BellIcon className="h-5 w-5" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[var(--accent)]" />
        </button>
        <ThemeToggle />
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface-highlight)] text-sm font-semibold uppercase text-[var(--accent)]">
            {user.name
              .split(" ")
              .map((name) => name[0])
              .join("")
              .slice(0, 2)}
          </div>
          <div>
            <p className="text-sm font-medium text-[var(--foreground)]">
              {user.name}
            </p>
            <p className="text-xs uppercase tracking-[0.25em] text-[var(--muted)]">
              {user.role}
            </p>
          </div>
          <button
            type="button"
            className="ml-2 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--danger)]/10 text-[var(--danger)] transition hover:bg-[var(--danger)] hover:text-white"
            onClick={handleLogout}
            disabled={loading}
          >
            <PowerIcon className="h-5 w-5" />
            <span className="sr-only">Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
