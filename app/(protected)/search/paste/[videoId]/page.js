import { notFound } from "next/navigation";

import { SearchVideoPlaybackPage } from "@/features/discovery/components/search-video-playback-page";
import { loadDirectVideo } from "@/features/videos/services/load-direct-video";
import {
  formatVideoDuration,
  parseIso8601Duration,
} from "@/features/videos/utils";
import { getEnv } from "@/lib/env";
import { requireCurrentUser } from "@/lib/auth/require-current-user";
import { AppError, AppErrorCode } from "@/lib/errors";

function buildPlaybackSummary(video) {
  const durationLabel = formatVideoDuration(parseIso8601Duration(video.duration));
  const parts = [];

  if (video.broadcastType === "live") {
    parts.push("Live now");
  }

  if (durationLabel) {
    parts.push(durationLabel);
  }

  parts.push("Plays in SKTube through YouTube's embedded player.");

  return parts.join(" · ");
}

async function getPlaybackData(videoId) {
  try {
    return await loadDirectVideo(videoId);
  } catch (error) {
    if (error instanceof AppError && error.code === AppErrorCode.NOT_FOUND) {
      notFound();
    }

    throw error;
  }
}

export async function generateMetadata({ params }) {
  await requireCurrentUser();
  const { videoId } = await params;

  try {
    const { video, channelTitle } = await loadDirectVideo(videoId);

    return {
      title: channelTitle
        ? `${video.title} — ${channelTitle} — SKTube`
        : `${video.title} — SKTube`,
    };
  } catch {
    return {
      title: "Video — SKTube",
    };
  }
}

export default async function PastePlaybackRoute({ params }) {
  await requireCurrentUser();
  const { videoId } = await params;
  const { video, channelTitle } = await getPlaybackData(videoId);
  const { NEXT_PUBLIC_APP_URL } = getEnv();

  return (
    <SearchVideoPlaybackPage
      video={video}
      channelTitle={channelTitle}
      appOrigin={NEXT_PUBLIC_APP_URL}
      backHref="/search/paste"
      backLabel="← Back to Paste & Play"
      eyebrow={video.broadcastType === "live" ? "Live" : "Paste & Play"}
      summary={buildPlaybackSummary(video)}
    />
  );
}
