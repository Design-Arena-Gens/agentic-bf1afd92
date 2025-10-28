import { NextResponse } from "next/server";
import { getUserFromCookies, requireAdmin } from "@/lib/auth";
import { getAllReleases } from "@/lib/store";
import { ReportRow } from "@/lib/types";

function buildRows(): ReportRow[] {
  const releases = getAllReleases();
  const rows: ReportRow[] = [];

  releases.forEach((release) => {
    release.tracks.forEach((track) => {
      rows.push({
        releaseId: release.id,
        trackId: track.id,
        trackTitle: track.trackTitle,
        albumTitle: track.albumTitle,
        primaryArtists: track.primaryArtists.join(", "),
        ownerRole: release.ownerRole,
        status: release.status,
        isrc: track.isrc,
        upc: track.upc,
        releaseDate: track.releaseDate,
        lastUpdated: release.updatedAt,
      });
    });
  });

  return rows;
}

function rowsToCsv(rows: ReportRow[]) {
  const header = [
    "Release ID",
    "Track ID",
    "Track Title",
    "Album Title",
    "Primary Artists",
    "Owner Role",
    "Status",
    "ISRC",
    "UPC",
    "Release Date",
    "Last Updated",
  ];

  const data = rows.map((row) =>
    [
      row.releaseId,
      row.trackId,
      row.trackTitle,
      row.albumTitle,
      row.primaryArtists,
      row.ownerRole,
      row.status,
      row.isrc,
      row.upc ?? "",
      row.releaseDate,
      row.lastUpdated,
    ]
      .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
      .join(","),
  );

  return [header.join(","), ...data].join("\n");
}

export async function GET(request: Request) {
  const user = await getUserFromCookies();
  requireAdmin(user);

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") ?? "json";

  const rows = buildRows();

  if (format === "csv") {
    const csv = rowsToCsv(rows);
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="metadata-report.csv"`,
      },
    });
  }

  return NextResponse.json({ rows });
}
