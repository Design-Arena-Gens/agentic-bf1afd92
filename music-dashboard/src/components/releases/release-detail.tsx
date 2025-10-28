"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowPathIcon,
  ClipboardDocumentIcon,
  PencilSquareIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import UploadReleaseForm, {
  FormValues,
  releaseToFormValues,
} from "@/components/upload/upload-release-form";
import { StatusBadge } from "@/components/status-badge";
import { Release, ReleaseStatus } from "@/lib/types";
import { formatDate } from "@/lib/utils";

interface Props {
  release: Release;
  canEdit: boolean;
  isAdmin: boolean;
}

const STATUS_OPTIONS: ReleaseStatus[] = [
  "draft",
  "under_review",
  "approved",
  "distributed",
  "rejected",
];

export default function ReleaseDetail({ release, canEdit, isAdmin }: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<ReleaseStatus>(
    release.status,
  );
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  const initialValues: FormValues = releaseToFormValues(release);

  async function handleStatusUpdate() {
    setUpdatingStatus(true);
    setError(null);
    const response = await fetch(`/api/releases/${release.id}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: selectedStatus, message: statusMessage }),
    });
    if (!response.ok) {
      const json = await response.json().catch(() => ({}));
      setError(json.error ?? "Unable to update status");
    } else {
      router.refresh();
      setStatusMessage("");
    }
    setUpdatingStatus(false);
  }

  function renderTrackCard() {
    return release.tracks.map((track, index) => (
      <div
        key={track.id}
        className="space-y-3 rounded-3xl border border-[var(--border)] bg-[var(--surface-muted)]/50 p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Track {index + 1}
            </p>
            <h3 className="text-lg font-semibold">{track.trackTitle}</h3>
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              {track.albumTitle} · {track.albumType}
            </p>
          </div>
          <StatusBadge status={release.status} />
        </div>
        <dl className="grid gap-4 md:grid-cols-2">
          <div>
            <dt className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Primary Artists
            </dt>
            <dd className="mt-1 text-sm text-[var(--foreground)]">
              {track.primaryArtists.join(", ")}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Composer / Lyricist
            </dt>
            <dd className="mt-1 text-sm text-[var(--foreground)]">
              {track.composer} · {track.lyricist}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Identifiers
            </dt>
            <dd className="mt-1 text-sm text-[var(--foreground)]">
              ISRC: {track.isrc}
              <br /> UPC: {track.upc ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Release Window
            </dt>
            <dd className="mt-1 text-sm text-[var(--foreground)]">
              {formatDate(track.releaseDate)}
              {track.preOrderDate && ` · Pre-Order ${formatDate(track.preOrderDate)}`}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Audio Asset
            </dt>
            <dd className="mt-1 text-sm text-[var(--muted)]">
              <a
                href={track.audioUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-[var(--border)] px-4 py-2 text-xs uppercase tracking-[0.3em] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--foreground)]"
              >
                Preview file
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Artwork
            </dt>
            <dd className="mt-1 text-sm text-[var(--muted)]">
              <a
                href={track.artworkUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-[var(--border)] px-4 py-2 text-xs uppercase tracking-[0.3em] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--foreground)]"
              >
                View artwork
              </a>
            </dd>
          </div>
        </dl>
        {track.lyrics && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/70 p-4 text-sm text-[var(--muted)]">
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Lyrics
            </p>
            <p className="mt-2 whitespace-pre-wrap leading-relaxed text-[var(--foreground)]">
              {track.lyrics}
            </p>
          </div>
        )}
      </div>
    ));
  }

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)]/80 p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Release Detail
            </p>
            <h1 className="mt-2 text-3xl font-semibold">
              {release.tracks[0].trackTitle}
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Owned by <strong>{release.ownerName}</strong> · Updated{" "}
              {formatDate(release.updatedAt)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={release.status} />
            {canEdit && (
              <button
                type="button"
                onClick={() => setEditing((value) => !value)}
                className="flex items-center gap-2 rounded-full border border-[var(--border)] px-4 py-2 text-xs uppercase tracking-[0.3em] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--foreground)]"
              >
                <PencilSquareIcon className="h-4 w-4" />
                {editing ? "Close editor" : "Edit metadata"}
              </button>
            )}
          </div>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/70 p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Tracks
            </p>
            <p className="mt-2 text-3xl font-semibold">{release.tracks.length}</p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[rgba(14,165,233,0.12)] p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-sky-200">
              Submitted
            </p>
            <p className="mt-2 text-lg text-sky-100">
              {formatDate(release.createdAt)}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[rgba(34,197,94,0.12)] p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-emerald-200">
              Current Owner
            </p>
            <p className="mt-2 text-lg text-emerald-100">{release.ownerName}</p>
          </div>
        </div>
      </section>

      {editing && (
        <UploadReleaseForm
          mode="edit"
          releaseId={release.id}
          initialValues={initialValues}
          onSuccess={() => {
            setEditing(false);
            router.refresh();
          }}
          status={release.status}
        />
      )}

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Metadata Deck
            </p>
            <h2 className="mt-2 text-xl font-semibold">
              Track Assets & Credits
            </h2>
          </div>
          {isAdmin && (
            <a
              href={`/api/reports/releases?format=csv`}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-4 py-2 text-xs uppercase tracking-[0.3em] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--foreground)]"
            >
              <ClipboardDocumentIcon className="h-4 w-4" />
              Export metadata
            </a>
          )}
        </div>
        <div className="space-y-4">{renderTrackCard()}</div>
      </section>

      <section className="grid gap-6 md:grid-cols-[1.2fr,0.8fr]">
        <div className="space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)]/70 p-6">
          <h3 className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
            Status Timeline
          </h3>
          <ol className="space-y-4 text-sm">
            {release.statusHistory
              .slice()
              .reverse()
              .map((entry, index) => (
                <li
                  key={`${entry.status}-${entry.at}-${index}`}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-4"
                >
                  <div className="flex items-center justify-between">
                    <StatusBadge status={entry.status} />
                    <span className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                      {formatDate(entry.at)}
                    </span>
                  </div>
                  {entry.updatedBy && (
                    <p className="mt-2 text-xs text-[var(--muted)]">
                      Updated by {entry.updatedBy}
                    </p>
                  )}
                  {entry.message && (
                    <p className="mt-2 text-sm text-[var(--foreground)]">
                      {entry.message}
                    </p>
                  )}
                </li>
              ))}
          </ol>
        </div>

        {isAdmin && (
          <div className="space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)]/80 p-6">
            <div className="flex items-center gap-3">
              <ShieldCheckIcon className="h-5 w-5 text-[var(--accent)]" />
              <h3 className="text-sm font-semibold">Admin Actions</h3>
            </div>
            {error && (
              <div className="rounded-2xl border border-[var(--danger)] bg-[rgba(244,63,94,0.15)] px-4 py-3 text-sm text-[var(--danger)]">
                {error}
              </div>
            )}
            <label className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Update status
            </label>
            <select
              value={selectedStatus}
              onChange={(event) =>
                setSelectedStatus(event.target.value as ReleaseStatus)
              }
              className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status.replace("_", " ").toUpperCase()}
                </option>
              ))}
            </select>
            <textarea
              value={statusMessage}
              onChange={(event) => setStatusMessage(event.target.value)}
              placeholder="Add reviewer notes for the team..."
              rows={4}
              className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
            />
            <button
              type="button"
              onClick={handleStatusUpdate}
              disabled={updatingStatus}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-3 text-xs uppercase tracking-[0.3em] text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {updatingStatus ? (
                <>
                  <ArrowPathIcon className="h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <ShieldCheckIcon className="h-4 w-4" />
                  Apply status
                </>
              )}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
