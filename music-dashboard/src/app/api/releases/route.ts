import { NextResponse } from "next/server";
import { getUserFromCookies, requireUserOrThrow } from "@/lib/auth";
import {
  createRelease,
  getAllReleases,
  getReleasesForUser,
} from "@/lib/store";
import { releaseSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const user = requireUserOrThrow(await getUserFromCookies());

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const search = searchParams.get("q");

  const releases =
    user.role === "admin" ? getAllReleases() : getReleasesForUser(user);

  const filtered = releases.filter((release) => {
    const statusMatch = status ? release.status === status : true;
    const searchMatch = search
      ? release.tracks.some((track) =>
          `${track.trackTitle} ${track.albumTitle} ${track.primaryArtists.join(" ")}`
            .toLowerCase()
            .includes(search.toLowerCase()),
        ) || release.ownerName.toLowerCase().includes(search.toLowerCase())
      : true;
    return statusMatch && searchMatch;
  });

  return NextResponse.json({ releases: filtered });
}

export async function POST(request: Request) {
  const user = requireUserOrThrow(await getUserFromCookies());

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

  const release = createRelease(user, parseResult.data);

  return NextResponse.json({ release }, { status: 201 });
}
