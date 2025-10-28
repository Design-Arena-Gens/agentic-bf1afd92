import { NextResponse } from "next/server";
import { getUserFromCookies, requireAdmin } from "@/lib/auth";
import { findReleaseById, updateReleaseStatus } from "@/lib/store";
import { ReleaseStatus } from "@/lib/types";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const user = requireAdmin(await getUserFromCookies());

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const { status, message } = body as {
    status: ReleaseStatus;
    message?: string;
  };

  if (!status) {
    return NextResponse.json({ error: "Status is required" }, { status: 400 });
  }

  const existing = findReleaseById(id);
  if (!existing) {
    return NextResponse.json({ error: "Release not found" }, { status: 404 });
  }

  const updated = updateReleaseStatus(id, status, message, user.name);
  if (!updated) {
    return NextResponse.json({ error: "Unable to update status" }, { status: 500 });
  }

  return NextResponse.json({ release: updated });
}
