import { z } from "zod";

import { fromZodError } from "@/lib/errors";

const VIDEO_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;
const PASTE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtu.be",
]);
const PASTE_PATH_PREFIXES = new Set(["live", "embed", "shorts"]);

export function extractPastedVideoId(input) {
  if (typeof input !== "string") {
    return null;
  }

  let url;

  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return null;
  }

  const host = url.hostname.toLowerCase();

  if (!PASTE_HOSTS.has(host)) {
    return null;
  }

  const segments = url.pathname.split("/").filter(Boolean);

  if (host === "youtu.be" || host === "www.youtu.be") {
    if (segments.length !== 1 || !VIDEO_ID_PATTERN.test(segments[0])) {
      return null;
    }

    return segments[0];
  }

  if (segments[0] === "watch") {
    const videoId = url.searchParams.get("v");

    if (!videoId || !VIDEO_ID_PATTERN.test(videoId)) {
      return null;
    }

    return videoId;
  }

  if (
    segments.length === 2 &&
    PASTE_PATH_PREFIXES.has(segments[0]) &&
    VIDEO_ID_PATTERN.test(segments[1])
  ) {
    return segments[1];
  }

  return null;
}

export const searchQuerySchema = z
  .string()
  .trim()
  .min(1, "Search query must not be empty.");

export const searchCursorSchema = z
  .string()
  .trim()
  .min(1, "Cursor must be a non-empty string.");

export function parseSearchQuery(input) {
  const result = searchQuerySchema.safeParse(input);

  if (!result.success) {
    throw fromZodError(result.error);
  }

  return result.data;
}

const PASTE_URL_MESSAGE =
  "Paste a YouTube video link, such as a watch, youtu.be, live, embed, or shorts URL.";

export const pastedVideoUrlSchema = z
  .string()
  .trim()
  .min(1, PASTE_URL_MESSAGE)
  .superRefine((value, ctx) => {
    if (extractPastedVideoId(value)) {
      return;
    }

    ctx.addIssue({
      code: "custom",
      message: PASTE_URL_MESSAGE,
    });
  });

export function parsePastedVideoUrl(input) {
  const result = pastedVideoUrlSchema.safeParse(input);

  if (!result.success) {
    throw fromZodError(result.error, PASTE_URL_MESSAGE);
  }

  return extractPastedVideoId(result.data);
}

export function parseSearchCursor(input) {
  if (input === undefined || input === null || input === "") {
    return undefined;
  }

  const result = searchCursorSchema.safeParse(input);

  if (!result.success) {
    throw fromZodError(result.error);
  }

  return result.data;
}
