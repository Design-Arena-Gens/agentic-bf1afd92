import { NextResponse } from "next/server";
import { getUserFromCookies, requireUserOrThrow } from "@/lib/auth";
import { getAllReleases, getReleasesForUser } from "@/lib/store";
import { ReleaseStatus } from "@/lib/types";

const ALL_STATUSES: ReleaseStatus[] = [
  "draft",
  "under_review",
  "approved",
  "distributed",
  "rejected",
];

export async function GET() {
  const user = requireUserOrThrow(await getUserFromCookies());

  const releases =
    user.role === "admin" ? getAllReleases() : getReleasesForUser(user);

  const totalReleases = releases.length;
  const byStatus = releases.reduce(
    (acc, release) => {
      acc[release.status] = (acc[release.status] ?? 0) + 1;
      return acc;
    },
    {} as Record<ReleaseStatus, number>,
  );

  ALL_STATUSES.forEach((status) => {
    if (!byStatus[status]) byStatus[status] = 0;
  });

  const totalTracks = releases.reduce(
    (sum, release) => sum + release.tracks.length,
    0,
  );

  const pendingActions = releases.filter(
    (release) =>
      (user.role !== "admin" && release.status === "under_review") ||
      (user.role === "admin" && release.status === "under_review"),
  ).length;

  const latestReleases = releases
    .slice()
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )
    .slice(0, 6);

  return NextResponse.json({
    summary: {
      totalReleases,
      byStatus,
      totalTracks,
      pendingActions,
      latestReleases,
    },
  });
}
