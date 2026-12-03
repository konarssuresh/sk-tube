import { AppError, AppErrorCode } from "@/lib/errors";
import { DATE_PRESETS, DURATION_PRESETS } from "@/features/feed/utils";

const DATE_PRESET_VALUES = new Set(Object.values(DATE_PRESETS));
const DURATION_PRESET_VALUES = new Set(Object.values(DURATION_PRESETS));

export function defaultFeedPreferences() {
  return {
    channelIds: null,
    datePreset: DATE_PRESETS.all,
    durationPreset: DURATION_PRESETS.any,
  };
}

export function normalizeFeedPreferences(preferences, ownedChannelIds = []) {
  const datePreset = DATE_PRESET_VALUES.has(preferences?.datePreset)
    ? preferences.datePreset
    : DATE_PRESETS.all;
  const durationPreset = DURATION_PRESET_VALUES.has(preferences?.durationPreset)
    ? preferences.durationPreset
    : DURATION_PRESETS.any;
  const owned = new Set(ownedChannelIds.map(String));
  const seen = new Set();
  const channelIds = [];

  for (const channelId of preferences?.channelIds ?? []) {
    const id = String(channelId);

    if (!owned.has(id) || seen.has(id)) {
      continue;
    }

    seen.add(id);
    channelIds.push(id);
  }

  if (channelIds.length === 0) {
    return {
      channelIds: null,
      datePreset,
      durationPreset,
    };
  }

  return {
    channelIds,
    datePreset,
    durationPreset,
  };
}

export function resolveStoredChannelIds(channelIds, ownedChannelIds) {
  if (!channelIds || channelIds.length === 0) {
    return null;
  }

  const owned = new Set(ownedChannelIds.map(String));
  const invalidId = channelIds.find((channelId) => !owned.has(channelId));

  if (invalidId) {
    throw new AppError(AppErrorCode.VALIDATION, "Invalid channel filter.");
  }

  if (channelIds.length === owned.size) {
    return null;
  }

  return channelIds;
}
