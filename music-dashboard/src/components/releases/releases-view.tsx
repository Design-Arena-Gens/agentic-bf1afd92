"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowPathIcon,
  ArrowTopRightOnSquareIcon,
  ArrowUpTrayIcon,
  FunnelIcon,
} from "@heroicons/react/24/outline";
import { StatusBadge } from "@/components/status-badge";
import { formatDate } from "@/lib/utils";
import { Release, ReleaseStatus, UserRole } from "@/lib/types";

interface ApiResponse {
  releases: Release[];
}

const STATUS_TABS: Array<{ label: string; value?: ReleaseStatus | "all" }> = [
  { label: "All", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Under Review", value: "under_review" },
  { label: "Approved", value: "approved" },
  { label: "Distributed", value: "distributed" },
  { label: "Rejected", value: "rejected" },
];

async function fetchReleases(status?: string, search?: string) {
  const params = new URLSearchParams();
  if (status && status !== "all") params.set("status", status);
  if (search) params.set("q", search);
  const response = await fetch(`/api/releases?${params.toString()}`, {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Unable to load releases");
  }
  const json = (await response.json()) as ApiResponse;
  return json.releases;
}

export default function ReleasesView({ role }: { role: UserRole }) {
  const [status, setStatus] = useState<ReleaseStatus | "all">("all");
  const [search, setSearch] = useState("");

  const queryKey = useMemo(() => ["releases", { status, search }], [status, search]);

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey,
    queryFn: () => fetchReleases(status, search),
  });

  const releases = data ?? [];

  async function handleDownload() {
    const response = await fetch("/api/reports/releases?format=csv");
    if (!response.ok) return;
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "metadata-report.csv";
    link.click();
    window.URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
            Catalog
          </p>
          <h1 className="mt-2 text-2xl font-semibold">Release Library</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <FunnelIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by track, ISRC, or owner"
              className="w-64 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/80 px-10 py-2 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--accent)] focus:bg-[var(--surface-highlight)]"
            />
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="flex items-center gap-2 rounded-full border border-[var(--border)] px-4 py-2 text-xs uppercase tracking-[0.3em] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--foreground)]"
          >
            <ArrowPathIcon className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </button>
          {role === "admin" && (
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-[var(--accent-foreground)] transition hover:opacity-90"
            >
              <ArrowUpTrayIcon className="h-4 w-4" />
              Export CSV
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => setStatus((tab.value ?? "all") as typeof status)}
            className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[0.3em] transition ${
              status === (tab.value ?? "all")
                ? "border-[var(--accent)] bg-[rgba(14,165,233,0.15)] text-[var(--foreground)]"
                : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--foreground)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]/70">
        <div className="grid grid-cols-[1.5fr,1fr,1fr,1fr,auto] gap-4 border-b border-[var(--border)] px-6 py-4 text-xs uppercase tracking-[0.25em] text-[var(--muted)]">
          <span>Track</span>
          <span>Artists</span>
          <span>Release Date</span>
          <span>Owner</span>
          <span>Status</span>
        </div>
        <div className="divide-y divide-[var(--border)]">
          {isLoading && (
            <div className="px-6 py-10 text-center text-sm text-[var(--muted)]">
              Loading release catalog...
            </div>
          )}
          {!isLoading && releases.length === 0 && (
            <div className="px-6 py-10 text-center text-sm text-[var(--muted)]">
              No releases match your filters.
            </div>
          )}
          {releases.map((release) => {
            const track = release.tracks[0];
            return (
              <Link
                key={release.id}
                href={`/releases/${release.id}`}
                className="grid grid-cols-[1.5fr,1fr,1fr,1fr,auto] items-center gap-4 px-6 py-4 transition hover:bg-[var(--surface-muted)]/60"
              >
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-[var(--foreground)]">
                    {track.trackTitle}
                  </span>
                  <span className="text-xs uppercase tracking-[0.25em] text-[var(--muted)]">
                    {track.albumTitle}
                  </span>
                </div>
                <span className="text-sm text-[var(--muted)]">
                  {track.primaryArtists.join(", ")}
                </span>
                <span className="text-sm text-[var(--muted)]">
                  {formatDate(track.releaseDate)}
                </span>
                <span className="text-sm text-[var(--muted)]">
                  {release.ownerName}
                </span>
                <span className="flex items-center gap-2">
                  <StatusBadge status={release.status} />
                  <ArrowTopRightOnSquareIcon className="h-4 w-4 text-[var(--muted)]" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
