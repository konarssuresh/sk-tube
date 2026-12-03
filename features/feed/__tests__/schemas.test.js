import { describe, expect, it } from "vitest";

import { parseFeedPreferences } from "@/features/feed/schemas";
import { AppError } from "@/lib/errors";

const ownedChannelId = "507f1f77bcf86cd799439012";

describe("parseFeedPreferences", () => {
  it("accepts presets and treats a missing channel list as all channels", () => {
    expect(
      parseFeedPreferences({
        datePreset: "week",
        durationPreset: "short",
      }),
    ).toEqual({
      channelIds: null,
      datePreset: "week",
      durationPreset: "short",
    });

    expect(
      parseFeedPreferences({
        channelIds: null,
        datePreset: "all",
        durationPreset: "any",
      }),
    ).toEqual({
      channelIds: null,
      datePreset: "all",
      durationPreset: "any",
    });

    expect(
      parseFeedPreferences({
        channelIds: [],
        datePreset: "month",
        durationPreset: "long",
      }).channelIds,
    ).toBeNull();
  });

  it("accepts saved-channel ids and drops duplicates", () => {
    expect(
      parseFeedPreferences({
        channelIds: [ownedChannelId, ownedChannelId],
        datePreset: "today",
        durationPreset: "medium",
      }),
    ).toEqual({
      channelIds: [ownedChannelId],
      datePreset: "today",
      durationPreset: "medium",
    });
  });

  it("rejects ids that are not saved-channel document ids", () => {
    expect(() =>
      parseFeedPreferences({
        channelIds: ["UCBa659QWEk1AI4Tg--mrJ2A"],
        datePreset: "all",
        durationPreset: "any",
      }),
    ).toThrow(AppError);

    expect(() =>
      parseFeedPreferences({
        channelIds: ["not-an-id"],
        datePreset: "all",
        durationPreset: "any",
      }),
    ).toThrow(AppError);
  });

  it("rejects unknown presets", () => {
    expect(() =>
      parseFeedPreferences({
        channelIds: null,
        datePreset: "year",
        durationPreset: "any",
      }),
    ).toThrow(AppError);

    expect(() =>
      parseFeedPreferences({
        channelIds: null,
        datePreset: "all",
        durationPreset: "hours",
      }),
    ).toThrow(AppError);
  });
});
