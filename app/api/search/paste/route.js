import { NextResponse } from "next/server";

import { parsePastedVideoUrl } from "@/features/discovery/schemas";
import { handleRoute } from "@/lib/api/handle-route-error";
import { requireCurrentUser } from "@/lib/auth/require-current-user";
import { fetchDirectVideo } from "@/lib/youtube-client";

export async function GET(request) {
  return handleRoute(async () => {
    await requireCurrentUser();
    const { searchParams } = new URL(request.url);
    const videoId = parsePastedVideoUrl(searchParams.get("url"));
    const video = await fetchDirectVideo(videoId);

    return NextResponse.json({ video });
  });
}
