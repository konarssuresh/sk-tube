import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AppError, AppErrorCode } from "@/lib/errors";

const mockRequireCurrentUser = vi.fn();
const mockFetchDirectVideo = vi.fn();

vi.mock("@/lib/auth/require-current-user", () => ({
  requireCurrentUser: (...args) => mockRequireCurrentUser(...args),
}));

vi.mock("@/lib/youtube-client", () => ({
  fetchDirectVideo: (...args) => mockFetchDirectVideo(...args),
}));

const liveVideo = {
  videoId: "paste-live1",
  title: "Paste live fixture",
  thumbnailUrl: "https://i.ytimg.com/vi/paste-live1/hqdefault.jpg",
  duration: null,
  publishedAt: "2026-01-01T00:00:00.000Z",
  watchUrl: "https://www.youtube.com/watch?v=paste-live1",
  embeddable: true,
  youtubeChannelId: "UCdiscoverychannel",
  channelTitle: "Frontend Masters",
  broadcastType: "live",
};

describe("GET /api/search/paste", () => {
  beforeEach(() => {
    mockRequireCurrentUser.mockReset();
    mockFetchDirectVideo.mockReset();
    mockRequireCurrentUser.mockResolvedValue({
      id: "507f1f77bcf86cd799439011",
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when the user is not authenticated", async () => {
    const { GET } = await import("@/app/api/search/paste/route");

    mockRequireCurrentUser.mockRejectedValue(
      new AppError(AppErrorCode.UNAUTHORIZED, "Authentication required."),
    );

    const response = await GET(
      new Request(
        "http://localhost:3000/api/search/paste?url=https://www.youtube.com/watch?v=paste-live1",
      ),
    );
    const payload = await response.json();

    expect(response.status).toBe(401);
    expect(payload.code).toBe(AppErrorCode.UNAUTHORIZED);
    expect(mockFetchDirectVideo).not.toHaveBeenCalled();
  });

  it("returns a live video that has no duration", async () => {
    const { GET } = await import("@/app/api/search/paste/route");

    mockFetchDirectVideo.mockResolvedValue(liveVideo);

    const pastedUrl = "https://www.youtube.com/watch?v=paste-live1&t=12";
    const response = await GET(
      new Request(
        `http://localhost:3000/api/search/paste?url=${encodeURIComponent(pastedUrl)}`,
      ),
    );
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(mockFetchDirectVideo).toHaveBeenCalledWith("paste-live1");
    expect(payload).toEqual({ video: liveVideo });
    expect(payload.video.duration).toBeNull();
  });

  it("rejects a private video", async () => {
    const { GET } = await import("@/app/api/search/paste/route");

    mockFetchDirectVideo.mockRejectedValue(
      new AppError(AppErrorCode.NOT_FOUND, "Video not found."),
    );

    const response = await GET(
      new Request(
        "http://localhost:3000/api/search/paste?url=https://youtu.be/paste-live1",
      ),
    );
    const payload = await response.json();

    expect(response.status).toBe(404);
    expect(payload.code).toBe(AppErrorCode.NOT_FOUND);
  });

  it("rejects a channel URL before calling YouTube", async () => {
    const { GET } = await import("@/app/api/search/paste/route");

    const response = await GET(
      new Request(
        "http://localhost:3000/api/search/paste?url=https://www.youtube.com/channel/UCBa659QWEk1AI4Tg--mrJ2A",
      ),
    );

    expect(response.status).toBe(400);
    expect(mockFetchDirectVideo).not.toHaveBeenCalled();
  });
});
