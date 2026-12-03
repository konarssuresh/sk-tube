import { resolveStoredChannelIds, normalizeFeedPreferences } from "@/features/feed/preferences";
import { connectDB } from "@/lib/db";
import SavedChannel from "@/models/SavedChannel";
import User from "@/models/User";

export async function loadFeedPreferences(userId) {
  await connectDB();

  const [user, channels] = await Promise.all([
    User.findById(userId).select("feedPreferences").lean(),
    SavedChannel.find({ userId }).select("_id").lean(),
  ]);

  return normalizeFeedPreferences(
    user?.feedPreferences,
    channels.map((channel) => String(channel._id)),
  );
}

export async function saveFeedPreferences(userId, preferences) {
  await connectDB();

  const channels = await SavedChannel.find({ userId }).select("_id").lean();
  const channelIds = resolveStoredChannelIds(
    preferences.channelIds,
    channels.map((channel) => String(channel._id)),
  );
  const feedPreferences = {
    datePreset: preferences.datePreset,
    durationPreset: preferences.durationPreset,
    ...(channelIds ? { channelIds } : {}),
  };

  await User.updateOne({ _id: userId }, { $set: { feedPreferences } });

  return {
    channelIds: channelIds ?? null,
    datePreset: preferences.datePreset,
    durationPreset: preferences.durationPreset,
  };
}
