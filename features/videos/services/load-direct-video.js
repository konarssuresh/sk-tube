import { parseVideoId } from "@/features/videos/schemas";
import { fetchDirectVideo } from "@/lib/youtube-client";

export async function loadDirectVideo(videoId) {
  const parsedVideoId = parseVideoId(videoId);
  const video = await fetchDirectVideo(parsedVideoId);

  return {
    video,
    channelTitle: video.channelTitle,
  };
}
