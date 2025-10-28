import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { imageSize } from "image-size";
import { getUserFromCookies, requireUserOrThrow } from "@/lib/auth";

const MAX_AUDIO_BYTES = 200 * 1024 * 1024; // 200MB
const MIN_ARTWORK_DIMENSION = 3000;

function isAllowedAudioType(mime: string, fileName: string) {
  const normalized = mime.toLowerCase();
  if (normalized.startsWith("audio/")) return true;
  const lowerName = fileName.toLowerCase();
  return lowerName.endsWith(".mp3") || lowerName.endsWith(".wav") || lowerName.endsWith(".flac");
}

function isAllowedArtworkType(mime: string, fileName: string) {
  const normalized = mime.toLowerCase();
  if (normalized === "image/jpeg" || normalized === "image/png") return true;
  const lower = fileName.toLowerCase();
  return lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".png");
}

export async function POST(request: Request) {
  const user = requireUserOrThrow(await getUserFromCookies());

  const formData = await request.formData();
  const file = formData.get("file");
  const kind = (formData.get("type") as string | null) ?? "generic";

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "File is required" }, { status: 400 });
  }

  const fileName = file.name || "upload";
  const fileType = file.type || "";
  const fileSize = file.size || 0;

  if (kind === "audio") {
    if (!isAllowedAudioType(fileType, fileName)) {
      return NextResponse.json(
        { error: "Unsupported audio format. Use .wav, .flac, or .mp3 (320kbps)." },
        { status: 400 },
      );
    }
    if (fileSize > MAX_AUDIO_BYTES) {
      return NextResponse.json(
        { error: "Audio file exceeds the 200MB limit." },
        { status: 400 },
      );
    }
  }

  if (kind === "artwork") {
    if (!isAllowedArtworkType(fileType, fileName)) {
      return NextResponse.json(
        { error: "Artwork must be a JPG or PNG." },
        { status: 400 },
      );
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const dimensions = imageSize(buffer);
    if (
      !dimensions.width ||
      !dimensions.height ||
      dimensions.width < MIN_ARTWORK_DIMENSION ||
      dimensions.height < MIN_ARTWORK_DIMENSION
    ) {
      return NextResponse.json(
        { error: "Artwork must be at least 3000x3000 pixels." },
        { status: 400 },
      );
    }
  }

  const blob = await put(`uploads/${Date.now()}-${fileName}`, file, {
    access: "public",
  });

  return NextResponse.json({
    url: blob.url,
    pathname: blob.pathname,
    size: fileSize,
    contentType: blob.contentType ?? fileType,
    fileName,
  });
}
