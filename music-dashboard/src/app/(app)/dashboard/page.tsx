import Link from "next/link";
import { ChartBarIcon, CloudArrowUpIcon } from "@heroicons/react/24/outline";
import { getUserFromCookies } from "@/lib/auth";
import { getAllReleases, getReleasesForUser } from "@/lib/store";
import { Release, User } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";

function getDashboardData(user: User) {
  const base = user.role === "admin" ? getAllReleases() : getReleasesForUser(user);
  const releases = base.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );

  const stats = {
    totalReleases: releases.length,
    underReview: releases.filter((r) => r.status === "under_review").length,
    approved: releases.filter((r) => r.status === "approved").length,
    distributed: releases.filter((r) => r.status === "distributed").length,
  };

  return { releases, stats };
}

function ReleaseRow({ release }: { release: Release }) {
  const primaryTrack = release.tracks[0];
  return (
    <Link
      href={`/releases/${release.id}`}
      className="grid grid-cols-[1.5fr,1fr,1fr,1fr,auto] items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/50 px-6 py-5 transition hover:border-[var(--accent)] hover:bg-[var(--surface-highlight)]"
    >
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-[var(--foreground)]">
          {primaryTrack.trackTitle}
        </p>
        <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
          {primaryTrack.albumTitle}
        </p>
      </div>
      <p className="text-sm text-[var(--muted)]">
        {primaryTrack.primaryArtists.join(", ")}
      </p>
      <p className="text-sm text-[var(--muted)]">
        {formatDate(primaryTrack.releaseDate)}
      </p>
      <p className="text-sm text-[var(--muted)]">{release.ownerName}</p>
      <StatusBadge status={release.status} />
    </Link>
  );
}

export default async function DashboardPage() {
  const user = await getUserFromCookies();
  if (!user) {
    return null;
  }
  const { releases, stats } = getDashboardData(user);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)]/80 p-8 shadow-[0_35px_120px_rgba(15,23,42,0.45)]">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-[var(--muted)]">
              Welcome back, {user.name.split(" ")[0]}
            </p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight">
              Manage your music distribution pipeline
            </h1>
            <p className="mt-4 max-w-2xl text-sm text-[var(--muted)]">
              Upload tracks, validate metadata, and monitor approval timelines in
              one control center. Aurora OS keeps every release compliant and
              production-ready.
            </p>
          </div>
          {(user.role === "artist" || user.role === "label") && (
            <Link
              href="/upload"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-[var(--accent-foreground)] transition hover:opacity-90"
            >
              <CloudArrowUpIcon className="h-5 w-5" />
              New Release
            </Link>
          )}
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-4">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/80 p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Total Releases
            </p>
            <p className="mt-3 text-3xl font-semibold">{stats.totalReleases}</p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[rgba(14,165,233,0.12)] p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-sky-200">
              Under Review
            </p>
            <p className="mt-3 text-3xl font-semibold text-sky-100">
              {stats.underReview}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[rgba(34,197,94,0.12)] p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-emerald-200">
              Approved
            </p>
            <p className="mt-3 text-3xl font-semibold text-emerald-100">
              {stats.approved}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[rgba(56,189,248,0.12)] p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-cyan-200">
              Distributed
            </p>
            <p className="mt-3 text-3xl font-semibold text-cyan-100">
              {stats.distributed}
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Activity
            </p>
            <h2 className="mt-2 flex items-center gap-2 text-lg font-semibold">
              Latest Release Updates
              <ChartBarIcon className="h-5 w-5 text-[var(--accent)]" />
            </h2>
          </div>
          <Link
            href="/releases"
            className="rounded-full border border-[var(--border)] px-5 py-2 text-xs uppercase tracking-[0.3em] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--foreground)]"
          >
            View all
          </Link>
        </div>
        <div className="space-y-3">
          {releases.slice(0, 6).map((release) => (
            <ReleaseRow key={release.id} release={release} />
          ))}
          {releases.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)]/60 px-6 py-12 text-center text-sm text-[var(--muted)]">
              No releases yet. Start by uploading your first track.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
