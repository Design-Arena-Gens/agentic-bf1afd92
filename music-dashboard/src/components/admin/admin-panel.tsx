"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowPathIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import { Release } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";

async function fetchPending() {
  const response = await fetch("/api/releases?status=under_review", {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Unable to fetch submissions");
  }
  const json = await response.json();
  return json.releases as Release[];
}

async function updateStatus(
  releaseId: string,
  status: "approved" | "rejected" | "under_review",
  message?: string,
) {
  const response = await fetch(`/api/releases/${releaseId}/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status, message }),
  });
  if (!response.ok) {
    const json = await response.json().catch(() => ({}));
    throw new Error(json.error ?? "Status update failed");
  }
}

export default function AdminPanel() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin", "pending"],
    queryFn: fetchPending,
  });
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAction(
    releaseId: string,
    status: "approved" | "rejected",
  ) {
    setProcessingId(releaseId);
    setError(null);
    try {
      let message = "";
      if (status === "rejected") {
        message = window.prompt("Reason for rejection?") ?? "";
      }
      await updateStatus(releaseId, status, message);
      await refetch();
    } catch (actionError) {
      setError((actionError as Error).message);
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
            Compliance Desk
          </p>
          <h1 className="mt-2 text-2xl font-semibold">
            Pending submissions
          </h1>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          className="flex items-center gap-2 rounded-full border border-[var(--border)] px-4 py-2 text-xs uppercase tracking-[0.3em] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--foreground)]"
        >
          <ArrowPathIcon className="h-4 w-4" /> Refresh
        </button>
      </header>

      {error && (
        <div className="rounded-2xl border border-[var(--danger)] bg-[rgba(244,63,94,0.15)] px-4 py-3 text-sm text-[var(--danger)]">
          {error}
        </div>
      )}

      <div className="grid gap-5">
        {isLoading && (
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)]/70 px-6 py-12 text-center text-sm text-[var(--muted)]">
            Loading submissions...
          </div>
        )}
        {!isLoading && (data?.length ?? 0) === 0 && (
          <div className="rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)]/40 px-6 py-12 text-center text-sm text-[var(--muted)]">
            All caught up. No releases are awaiting review.
          </div>
        )}
        {data?.map((release) => {
          const track = release.tracks[0];
          const disabled = processingId === release.id;
          return (
            <div
              key={release.id}
              className="space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)]/70 p-6"
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                    {track.primaryArtists.join(", ")}
                  </p>
                  <h2 className="text-xl font-semibold">{track.trackTitle}</h2>
                  <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                    Submitted {formatDate(release.createdAt)} · Owner {release.ownerName}
                  </p>
                </div>
                <StatusBadge status={release.status} />
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/70 p-4 text-xs text-[var(--muted)]">
                  <ClockIcon className="mb-2 h-5 w-5 text-[var(--accent)]" />
                  Release date {formatDate(track.releaseDate)}
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/70 p-4 text-xs text-[var(--muted)]">
                  ISRC {track.isrc}
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/70 p-4 text-xs text-[var(--muted)]">
                  UPC {track.upc ?? "N/A"}
                </div>
              </div>
              <div className="flex flex-col gap-3 md:flex-row">
                <button
                  type="button"
                  onClick={() => handleAction(release.id, "rejected")}
                  disabled={disabled}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[var(--danger)] px-4 py-3 text-xs uppercase tracking-[0.3em] text-[var(--danger)] transition hover:bg-[var(--danger)] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <XCircleIcon className="h-4 w-4" /> Reject
                </button>
                <button
                  type="button"
                  onClick={() => handleAction(release.id, "approved")}
                  disabled={disabled}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[var(--accent)] bg-[var(--accent)] px-4 py-3 text-xs uppercase tracking-[0.3em] text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {disabled ? (
                    <ArrowPathIcon className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircleIcon className="h-4 w-4" />
                  )}
                  Approve for DSPs
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
