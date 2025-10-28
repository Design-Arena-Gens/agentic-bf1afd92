import { NextResponse } from "next/server";
import { getUserFromCookies, requireUserOrThrow } from "@/lib/auth";
import { generateISRC, generateUPC } from "@/lib/utils";

export async function POST(request: Request) {
  const user = requireUserOrThrow(await getUserFromCookies());

  const body = await request.json().catch(() => ({}));
  const type = body.type as "isrc" | "upc" | undefined;
  const country = body.country as string | undefined;

  if (!type) {
    return NextResponse.json({ error: "Type is required" }, { status: 400 });
  }

  if (type === "isrc") {
    return NextResponse.json({
      code: generateISRC(country),
    });
  }

  return NextResponse.json({
    code: generateUPC(),
  });
}
