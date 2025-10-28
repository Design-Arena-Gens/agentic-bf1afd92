import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import {
  getUserFromCookies,
  requireAdmin,
  requireUserOrThrow,
} from "@/lib/auth";
import { findReleaseById, updateRelease, deleteRelease } from "@/lib/store";
import { releaseSchema } from "@/lib/validation";
import { TrackMetadata } from "@/lib/types";
import { generateISRC, generateUPC } from "@/lib/utils";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const user = requireUserOrThrow(await getUserFromCookies());

  const release = findReleaseById(id);
  if (!release) {
    return NextResponse.json({ error: "Release not found" }, { status: 404 });
  }

  if (user.role !== "admin" && release.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ release });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const user = requireUserOrThrow(await getUserFromCookies());

  const existing = findReleaseById(id);
  if (!existing) {
    return NextResponse.json({ error: "Release not found" }, { status: 404 });
  }
  if (user.role !== "admin" && existing.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const json = await request.json().catch(() => null);
  if (!json) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const parseResult = releaseSchema.safeParse(json);
  if (!parseResult.success) {
    const issues = parseResult.error.flatten().fieldErrors;
    return NextResponse.json(
      { error: "Validation failed", details: issues },
      { status: 422 },
    );
  }

  const release = updateRelease(id, (current) => {
    const updatedTracks: TrackMetadata[] = parseResult.data.tracks.map(
      (track, index) => {
        const existing = current.tracks[index];
        const nextIsrc = track.isrc || existing?.isrc || generateISRC();
        const nextUpc = track.upc || existing?.upc || generateUPC();
        return {
          ...existing,
          ...track,
          isrc: nextIsrc,
          upc: nextUpc,
          id: existing?.id ?? nanoid(),
          createdAt: existing?.createdAt ?? new Date().toISOString(),
        } satisfies TrackMetadata;
      },
    );

    return {
      ...current,
      ...parseResult.data,
      tracks: updatedTracks,
    };
  });

  return NextResponse.json({ release });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const user = await getUserFromCookies();
  requireAdmin(user);

  const deleted = deleteRelease(id);
  if (!deleted) {
    return NextResponse.json({ error: "Release not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
