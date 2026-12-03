import { describe, expect, it } from "vitest";

import {
  normalizeFeedPreferences,
  resolveStoredChannelIds,
} from "@/features/feed/preferences";
import { AppError } from "@/lib/errors";

const firstChannelId = "507f1f77bcf86cd799439012";
const secondChannelId = "507f1f77bcf86cd799439013";
const removedChannelId = "507f1f77bcf86cd799439099";

describe("normalizeFeedPreferences", () => {
  it("drops channel ids the user no longer owns", () => {
    expect(
      normalizeFeedPreferences(
        {
          channelIds: [firstChannelId, removedChannelId],
          datePreset: "week",
          durationPreset: "short",
        },
        [firstChannelId, secondChannelId],
      ),
    ).toEqual({
      channelIds: [firstChannelId],
      datePreset: "week",
      durationPreset: "short",
    });
  });

  it("falls back to all channels when every saved id is gone", () => {
    expect(
      normalizeFeedPreferences(
        {
          channelIds: [removedChannelId],
          datePreset: "today",
          durationPreset: "long",
        },
        [firstChannelId],
      ),
    ).toEqual({
      channelIds: null,
      datePreset: "today",
      durationPreset: "long",
    });
  });

  it("keeps a partial selection that does not include a newly added channel", () => {
    expect(
      normalizeFeedPreferences(
        {
          channelIds: [firstChannelId],
          datePreset: "all",
          durationPreset: "any",
        },
        [firstChannelId, secondChannelId],
      ).channelIds,
    ).toEqual([firstChannelId]);
  });
});

describe("resolveStoredChannelIds", () => {
  it("stores null when every owned channel is selected", () => {
    expect(
      resolveStoredChannelIds(
        [firstChannelId, secondChannelId],
        [firstChannelId, secondChannelId],
      ),
    ).toBeNull();
  });

  it("rejects a channel the user does not own", () => {
    expect(() =>
      resolveStoredChannelIds(
        [firstChannelId, removedChannelId],
        [firstChannelId, secondChannelId],
      ),
    ).toThrow(AppError);
  });
});
