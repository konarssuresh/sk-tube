import { describe, expect, it } from "vitest";

import { AppErrorCode } from "@/lib/errors";

describe("discovery schemas", () => {
  it("parses a non-empty search query", async () => {
    const { parseSearchQuery } = await import("@/features/discovery/schemas");

    expect(parseSearchQuery("modern react")).toBe("modern react");
    expect(parseSearchQuery("  trimmed  ")).toBe("trimmed");
  });

  it("rejects empty search queries", async () => {
    const { parseSearchQuery } = await import("@/features/discovery/schemas");

    expect(() => parseSearchQuery("")).toThrowError(
      expect.objectContaining({ code: AppErrorCode.VALIDATION }),
    );
    expect(() => parseSearchQuery("   ")).toThrowError(
      expect.objectContaining({ code: AppErrorCode.VALIDATION }),
    );
    expect(() => parseSearchQuery(null)).toThrowError(
      expect.objectContaining({ code: AppErrorCode.VALIDATION }),
    );
  });

  it("parses opaque search cursors", async () => {
    const { parseSearchCursor } = await import("@/features/discovery/schemas");

    expect(parseSearchCursor(undefined)).toBeUndefined();
    expect(parseSearchCursor("")).toBeUndefined();
    expect(parseSearchCursor("next-page")).toBe("next-page");
  });

  it("extracts a video id from supported YouTube links", async () => {
    const { parsePastedVideoUrl } = await import("@/features/discovery/schemas");
    const videoId = "dQw4w9WgXcQ";

    expect(
      parsePastedVideoUrl(
        `https://www.youtube.com/watch?v=${videoId}&t=43&list=PL123`,
      ),
    ).toBe(videoId);
    expect(parsePastedVideoUrl(`https://youtu.be/${videoId}`)).toBe(videoId);
    expect(parsePastedVideoUrl(`https://m.youtube.com/live/${videoId}`)).toBe(
      videoId,
    );
    expect(
      parsePastedVideoUrl(`https://www.youtube.com/embed/${videoId}`),
    ).toBe(videoId);
    expect(
      parsePastedVideoUrl(`https://youtube.com/shorts/${videoId}`),
    ).toBe(videoId);
  });

  it("rejects channel, playlist, search, and non-YouTube links", async () => {
    const { parsePastedVideoUrl } = await import("@/features/discovery/schemas");

    for (const input of [
      "https://www.youtube.com/channel/UCBa659QWEk1AI4Tg--mrJ2A",
      "https://www.youtube.com/playlist?list=PL123",
      "https://www.youtube.com/results?search_query=react",
      "https://vimeo.com/123456789",
      "not a url",
    ]) {
      expect(() => parsePastedVideoUrl(input)).toThrowError(
        expect.objectContaining({ code: AppErrorCode.VALIDATION }),
      );
    }
  });

  it("rejects blank search cursors", async () => {
    const { parseSearchCursor } = await import("@/features/discovery/schemas");

    expect(() => parseSearchCursor("   ")).toThrowError(
      expect.objectContaining({ code: AppErrorCode.VALIDATION }),
    );
  });
});
