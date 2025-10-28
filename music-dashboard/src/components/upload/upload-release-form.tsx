"use client";

import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import {
  ArrowPathIcon,
  CheckCircleIcon,
  PlusIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { COUNTRY_OPTIONS, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";
import { Release, ReleaseStatus } from "@/lib/types";

const trackFormSchema = z.object({
  trackTitle: z.string().min(1, "Track title is required"),
  version: z.string().optional(),
  primaryArtists: z.string().min(1, "Primary artist is required"),
  albumTitle: z.string().min(1, "Album title is required"),
  albumType: z.enum(["Single", "EP", "Album"]),
  isrc: z.string().optional(),
  upc: z.string().optional(),
  composer: z.string().min(1),
  lyricist: z.string().min(1),
  producer: z.string().optional(),
  featuringArtists: z.string().optional(),
  primaryGenre: z.string().min(1),
  secondaryGenre: z.string().optional(),
  language: z.string().min(1),
  releaseDate: z.string().min(1),
  preOrderDate: z.string().optional(),
  labelName: z.string().min(1),
  copyrightYear: z.string().min(4),
  explicit: z.enum(["explicit", "clean"]),
  territories: z.array(z.string()).optional(),
  lyrics: z.string().optional(),
  audioUrl: z.string().min(1, "Upload audio"),
  audioFileName: z.string().min(1),
  artworkUrl: z.string().min(1, "Upload artwork"),
  artworkFileName: z.string().min(1),
});

const formSchema = z.object({
  notes: z.string().optional(),
  tracks: z.array(trackFormSchema).min(1, "Add at least one track"),
});

export type FormValues = z.infer<typeof formSchema>;

const DEFAULT_TRACK: FormValues["tracks"][number] = {
  trackTitle: "",
  version: "",
  primaryArtists: "",
  albumTitle: "",
  albumType: "Single",
  isrc: "",
  upc: "",
  composer: "",
  lyricist: "",
  producer: "",
  featuringArtists: "",
  primaryGenre: "",
  secondaryGenre: "",
  language: "English",
  releaseDate: new Date().toISOString().split("T")[0],
  preOrderDate: "",
  labelName: "",
  copyrightYear: new Date().getFullYear().toString(),
  explicit: "clean",
  territories: ["Global"],
  lyrics: "",
  audioUrl: "",
  audioFileName: "",
  artworkUrl: "",
  artworkFileName: "",
};

async function uploadFile(file: File, type: "audio" | "artwork") {
  const data = new FormData();
  data.append("file", file);
  data.append("type", type);
  const response = await fetch("/api/uploads", {
    method: "POST",
    body: data,
  });
  if (!response.ok) {
    const json = await response.json().catch(() => ({}));
    throw new Error(json.error ?? "Upload failed");
  }
  return response.json();
}

async function requestIdentifier(type: "isrc" | "upc") {
  const response = await fetch("/api/tools/identifiers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type }),
  });
  if (!response.ok) {
    throw new Error("Unable to generate code");
  }
  const json = await response.json();
  return json.code as string;
}

interface UploadReleaseFormProps {
  mode?: "create" | "edit";
  releaseId?: string;
  initialValues?: FormValues;
  onSuccess?: () => void;
  status?: ReleaseStatus;
}

function mapInitialValues(initialValues?: FormValues) {
  if (initialValues) {
    return JSON.parse(JSON.stringify(initialValues)) as FormValues;
  }
  return {
    notes: "",
    tracks: [DEFAULT_TRACK],
  } satisfies FormValues;
}

export function releaseToFormValues(release: Release): FormValues {
  return {
    notes: release.notes ?? "",
    tracks: release.tracks.map((track) => ({
      trackTitle: track.trackTitle,
      version: track.version ?? "",
      primaryArtists: track.primaryArtists.join(", "),
      albumTitle: track.albumTitle,
      albumType: track.albumType,
      isrc: track.isrc,
      upc: track.upc ?? "",
      composer: track.composer,
      lyricist: track.lyricist,
      producer: track.producer ?? "",
      featuringArtists: track.featuringArtists?.join(", ") ?? "",
      primaryGenre: track.primaryGenre,
      secondaryGenre: track.secondaryGenre ?? "",
      language: track.language,
      releaseDate: track.releaseDate.slice(0, 10),
      preOrderDate: track.preOrderDate?.slice(0, 10) ?? "",
      labelName: track.labelName,
      copyrightYear: track.copyrightYear,
      explicit: track.explicit,
      territories: track.territories ?? ["Global"],
      lyrics: track.lyrics ?? "",
      audioUrl: track.audioUrl,
      audioFileName: track.audioFileName,
      artworkUrl: track.artworkUrl,
      artworkFileName: track.artworkFileName,
    })),
  } satisfies FormValues;
}

export default function UploadReleaseForm({
  mode = "create",
  releaseId,
  initialValues,
  onSuccess,
  status = "draft",
}: UploadReleaseFormProps) {
  const [submissionState, setSubmissionState] = useState<
    "idle" | "submitting" | "success"
  >("idle");
  const [error, setError] = useState<string | null>(null);
  const [uploadingIndex, setUploadingIndex] = useState<
    { index: number; type: "audio" | "artwork" } | null
  >(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: mapInitialValues(initialValues),
  });

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "tracks",
  });

  const watchTracks = watch("tracks");

  async function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>,
    index: number,
    type: "audio" | "artwork",
  ) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setUploadingIndex({ index, type });
      const json = await uploadFile(file, type);
      if (type === "audio") {
        setValue(`tracks.${index}.audioUrl`, json.url, { shouldDirty: true });
        setValue(`tracks.${index}.audioFileName`, json.fileName ?? file.name, {
          shouldDirty: true,
        });
      } else {
        setValue(`tracks.${index}.artworkUrl`, json.url, {
          shouldDirty: true,
        });
        setValue(
          `tracks.${index}.artworkFileName`,
          json.fileName ?? file.name,
          { shouldDirty: true },
        );
      }
    } catch (uploadError) {
      setError((uploadError as Error).message);
    } finally {
      setUploadingIndex(null);
    }
  }

  async function onSubmit(values: FormValues) {
    setSubmissionState("submitting");
    setError(null);

    const payload = {
      notes: values.notes,
      tracks: values.tracks.map((track) => ({
        trackTitle: track.trackTitle,
        version: track.version || undefined,
        primaryArtists: track.primaryArtists
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        albumTitle: track.albumTitle,
        albumType: track.albumType,
        isrc: track.isrc || undefined,
        upc: track.upc || undefined,
        composer: track.composer,
        lyricist: track.lyricist,
        producer: track.producer || undefined,
        featuringArtists: track.featuringArtists
          ? track.featuringArtists
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean)
          : undefined,
        primaryGenre: track.primaryGenre,
        secondaryGenre: track.secondaryGenre || undefined,
        language: track.language,
        releaseDate: track.releaseDate,
        preOrderDate: track.preOrderDate || undefined,
        labelName: track.labelName,
        copyrightYear: track.copyrightYear,
        explicit: track.explicit,
        territories:
          track.territories && track.territories.length > 0
            ? track.territories
            : undefined,
        lyrics: track.lyrics || undefined,
        audioUrl: track.audioUrl,
        artworkUrl: track.artworkUrl,
        audioFileName: track.audioFileName,
        artworkFileName: track.artworkFileName,
      })),
    };

    const endpoint =
      mode === "edit" && releaseId ? `/api/releases/${releaseId}` : "/api/releases";
    const method = mode === "edit" ? "PUT" : "POST";

    const response = await fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const json = await response.json().catch(() => ({}));
      setSubmissionState("idle");
      setError(json.error ?? "Unable to submit release");
      return;
    }

    setSubmissionState("success");
    if (mode === "create") {
      reset(mapInitialValues());
    }
    onSuccess?.();
  }

  async function handleGenerate(index: number, type: "isrc" | "upc") {
    try {
      const code = await requestIdentifier(type);
      if (type === "isrc") {
        setValue(`tracks.${index}.isrc`, code, { shouldDirty: true });
      } else {
        setValue(`tracks.${index}.upc`, code, { shouldDirty: true });
      }
    } catch (requestError) {
      setError((requestError as Error).message);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-8 rounded-3xl border border-[var(--border)] bg-[var(--surface)]/80 p-8 shadow-[0_35px_120px_rgba(15,23,42,0.45)]"
    >
      <header className="flex flex-col gap-4 border-b border-[var(--border)] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
            Upload Center
          </p>
          <h1 className="mt-2 text-2xl font-semibold">
            {mode === "edit"
              ? "Update release metadata"
              : "Submit a new release for distribution"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[var(--muted)]">
            {mode === "edit"
              ? "Revise metadata, replace assets, and resubmit for review when ready."
              : "Provide compliant metadata, upload high-fidelity assets, and submit for review. Validation runs in real-time to minimize rejection risk."}
          </p>
        </div>
        <StatusBadge status={status} />
      </header>

      {error && (
        <div className="rounded-2xl border border-[var(--danger)] bg-[rgba(244,63,94,0.15)] px-4 py-3 text-sm text-[var(--danger)]">
          {error}
        </div>
      )}

      <section className="space-y-6">
        {fields.map((field, index) => {
          const trackErrors = errors.tracks?.[index];
          const trackValues = watchTracks[index];
          return (
            <div
              key={field.id}
              className="space-y-6 rounded-3xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                    Track {index + 1}
                  </p>
                  <h2 className="text-xl font-semibold">
                    {trackValues?.trackTitle || "Untitled"}
                  </h2>
                </div>
                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="rounded-full border border-[var(--border)] px-3 py-2 text-xs uppercase tracking-[0.3em] text-[var(--muted)] transition hover:border-[var(--danger)] hover:text-[var(--danger)]"
                  >
                    <TrashIcon className="mr-1 inline h-4 w-4" /> Remove
                  </button>
                )}
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div className="grid gap-3">
                    <label className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                      Track title
                    </label>
                    <input
                      {...register(`tracks.${index}.trackTitle` as const)}
                      placeholder="Midnight Echoes"
                      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
                    />
                    {trackErrors?.trackTitle && (
                      <p className="text-xs text-[var(--danger)]">
                        {trackErrors.trackTitle.message}
                      </p>
                    )}
                  </div>
                  <div className="grid gap-3">
                    <label className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                      Primary artists
                    </label>
                    <input
                      {...register(`tracks.${index}.primaryArtists` as const)}
                      placeholder="Artist A, Artist B"
                      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
                    />
                  </div>
                  <div className="grid gap-3">
                    <label className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                      Composer & Lyricist
                    </label>
                    <div className="grid gap-3 md:grid-cols-2">
                      <input
                        {...register(`tracks.${index}.composer` as const)}
                        placeholder="Composer"
                        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
                      />
                      <input
                        {...register(`tracks.${index}.lyricist` as const)}
                        placeholder="Lyricist"
                        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
                      />
                    </div>
                  </div>
                  <div className="grid gap-3">
                    <label className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                      Metadata identifiers
                    </label>
                    <div className="grid gap-3 md:grid-cols-[1fr,auto]">
                      <input
                        {...register(`tracks.${index}.isrc` as const)}
                        placeholder="Auto-generate or paste"
                        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm uppercase tracking-[0.35em] outline-none transition focus:border-[var(--accent)]"
                      />
                      <button
                        type="button"
                        onClick={() => handleGenerate(index, "isrc")}
                        className="rounded-2xl bg-[var(--surface)] px-4 py-2 text-xs uppercase tracking-[0.3em] text-[var(--muted)] transition hover:bg-[var(--surface-highlight)]"
                      >
                        Generate ISRC
                      </button>
                    </div>
                    <div className="grid gap-3 md:grid-cols-[1fr,auto]">
                      <input
                        {...register(`tracks.${index}.upc` as const)}
                        placeholder="Auto-generate or paste"
                        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm uppercase tracking-[0.35em] outline-none transition focus:border-[var(--accent)]"
                      />
                      <button
                        type="button"
                        onClick={() => handleGenerate(index, "upc")}
                        className="rounded-2xl bg-[var(--surface)] px-4 py-2 text-xs uppercase tracking-[0.3em] text-[var(--muted)] transition hover:bg-[var(--surface-highlight)]"
                      >
                        Generate UPC
                      </button>
                    </div>
                  </div>
                  <div className="grid gap-3">
                    <label className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                      Release details
                    </label>
                    <div className="grid gap-3 md:grid-cols-2">
                      <input
                        type="date"
                        {...register(`tracks.${index}.releaseDate` as const)}
                        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
                      />
                      <input
                        type="date"
                        {...register(`tracks.${index}.preOrderDate` as const)}
                        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
                      />
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      <input
                        {...register(`tracks.${index}.labelName` as const)}
                        placeholder="Label name"
                        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
                      />
                      <input
                        {...register(`tracks.${index}.copyrightYear` as const)}
                        placeholder={new Date().getFullYear().toString()}
                        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="grid gap-3">
                    <label className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                      Album information
                    </label>
                    <input
                      {...register(`tracks.${index}.albumTitle` as const)}
                      placeholder="Album title"
                      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
                    />
                    <select
                      {...register(`tracks.${index}.albumType` as const)}
                      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
                    >
                      <option value="Single">Single</option>
                      <option value="EP">EP</option>
                      <option value="Album">Album</option>
                    </select>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                        Audio file
                      </label>
                      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-4 py-10 text-sm text-[var(--muted)] transition hover:border-[var(--accent)]">
                        {uploadingIndex?.index === index && uploadingIndex.type === "audio" ? (
                          <ArrowPathIcon className="h-6 w-6 animate-spin text-[var(--accent)]" />
                        ) : (
                          <span>Drag & drop or browse WAV / FLAC / MP3</span>
                        )}
                        <input
                          type="file"
                          accept="audio/*,.mp3,.wav,.flac"
                          onChange={(event) => handleFileChange(event, index, "audio")}
                          className="hidden"
                        />
                      </label>
                      {trackValues?.audioFileName && (
                        <p className="text-xs text-[var(--muted)]">
                          Uploaded: {trackValues.audioFileName}
                        </p>
                      )}
                      {trackErrors?.audioUrl && (
                        <p className="text-xs text-[var(--danger)]">
                          {trackErrors.audioUrl.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                        Artwork
                      </label>
                      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-4 py-10 text-sm text-[var(--muted)] transition hover:border-[var(--accent)]">
                        {uploadingIndex?.index === index && uploadingIndex.type === "artwork" ? (
                          <ArrowPathIcon className="h-6 w-6 animate-spin text-[var(--accent)]" />
                        ) : (
                          <span>Upload 3000x3000 JPG/PNG</span>
                        )}
                        <input
                          type="file"
                          accept="image/png,image/jpeg"
                          onChange={(event) => handleFileChange(event, index, "artwork")}
                          className="hidden"
                        />
                      </label>
                      {trackValues?.artworkFileName && (
                        <p className="text-xs text-[var(--muted)]">
                          Uploaded: {trackValues.artworkFileName}
                        </p>
                      )}
                      {trackErrors?.artworkUrl && (
                        <p className="text-xs text-[var(--danger)]">
                          {trackErrors.artworkUrl.message}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                        Genres & Language
                      </label>
                      <input
                        {...register(`tracks.${index}.primaryGenre` as const)}
                        placeholder="Primary genre"
                        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
                      />
                      <input
                        {...register(`tracks.${index}.secondaryGenre` as const)}
                        placeholder="Secondary genre"
                        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
                      />
                      <input
                        {...register(`tracks.${index}.language` as const)}
                        placeholder="Language"
                        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                        Territories
                      </label>
                      <div className="grid max-h-40 grid-cols-2 gap-2 overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-xs">
                        {COUNTRY_OPTIONS.map((territory) => {
                          const checked = trackValues?.territories?.includes(territory);
                          return (
                            <label
                              key={territory}
                              className="flex items-center gap-2 text-[var(--muted)]"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(event) => {
                                  const current = new Set(trackValues?.territories ?? []);
                                  if (event.target.checked) {
                                    if (territory === "Global") {
                                      current.clear();
                                      current.add("Global");
                                    } else {
                                      current.delete("Global");
                                      current.add(territory);
                                    }
                                  } else {
                                    current.delete(territory);
                                  }
                                  setValue(
                                    `tracks.${index}.territories`,
                                    Array.from(current),
                                    { shouldDirty: true },
                                  );
                                }}
                              />
                              {territory}
                            </label>
                          );
                        })}
                      </div>
                      <div className="flex items-center gap-3">
                        <label className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                          Explicit
                        </label>
                        <select
                          {...register(`tracks.${index}.explicit` as const)}
                          className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs uppercase tracking-[0.3em] text-[var(--muted)]"
                        >
                          <option value="clean">Not Explicit</option>
                          <option value="explicit">Explicit</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                      Lyrics (optional)
                    </label>
                    <textarea
                      {...register(`tracks.${index}.lyrics` as const)}
                      rows={4}
                      placeholder="Paste lyrics here"
                      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      <button
        type="button"
        onClick={() => append(JSON.parse(JSON.stringify(DEFAULT_TRACK)))}
        className="flex items-center gap-2 rounded-full border border-dashed border-[var(--border)] px-4 py-3 text-xs uppercase tracking-[0.3em] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--foreground)]"
      >
        <PlusIcon className="h-4 w-4" /> Add another track
      </button>

      <div className="space-y-4 border-t border-[var(--border)] pt-6">
        <label className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
          Submission notes (optional)
        </label>
        <textarea
          {...register("notes")}
          rows={4}
          placeholder="Provide context for reviewers, featured credits, or marketing notes"
          className="w-full rounded-3xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
        />
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
          Last saved draft {formatDate(new Date().toISOString())}
        </p>
        <div className="flex flex-col gap-3 md:flex-row">
          <button
            type="button"
            onClick={() => reset(mapInitialValues(initialValues))}
            className="rounded-full border border-[var(--border)] px-4 py-3 text-xs uppercase tracking-[0.3em] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--foreground)]"
          >
            Reset form
          </button>
          <button
            type="submit"
            disabled={submissionState === "submitting"}
            className="flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-xs font-semibold uppercase tracking-[0.3em] text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submissionState === "submitting" ? (
              <>
                <ArrowPathIcon className="h-4 w-4 animate-spin" />
                Validating...
              </>
            ) : submissionState === "success" ? (
              <>
                <CheckCircleIcon className="h-4 w-4" /> Submitted
              </>
            ) : (
              mode === "edit" ? "Save changes" : "Submit for review"
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
