import { beforeEach, describe, expect, it, vi } from "vitest";

import { AppError, AppErrorCode } from "@/lib/errors";

const mockRequireCurrentUser = vi.fn();
const mockSavedChannelFind = vi.fn();
const mockUserUpdateOne = vi.fn();

vi.mock("@/lib/auth/require-current-user", () => ({
  requireCurrentUser: (...args) => mockRequireCurrentUser(...args),
}));

vi.mock("@/lib/db", () => ({
  connectDB: vi.fn(),
}));

vi.mock("@/models/SavedChannel", () => ({
  default: {
    find: (...args) => mockSavedChannelFind(...args),
  },
}));

vi.mock("@/models/User", () => ({
  default: {
    updateOne: (...args) => mockUserUpdateOne(...args),
  },
}));

const userId = "507f1f77bcf86cd799439011";
const firstChannelId = "507f1f77bcf86cd799439012";
const secondChannelId = "507f1f77bcf86cd799439013";

function savedChannels(ids) {
  mockSavedChannelFind.mockReturnValue({
    select: vi.fn().mockReturnValue({
      lean: vi.fn().mockResolvedValue(ids.map((id) => ({ _id: id }))),
    }),
  });
}

describe("PATCH /api/feed/preferences", () => {
  beforeEach(() => {
    mockRequireCurrentUser.mockReset();
    mockSavedChannelFind.mockReset();
    mockUserUpdateOne.mockReset();
    mockRequireCurrentUser.mockResolvedValue({ id: userId });
    mockUserUpdateOne.mockResolvedValue({ acknowledged: true });
    savedChannels([firstChannelId, secondChannelId]);
  });

  it("returns 401 when the user is not authenticated", async () => {
    const { PATCH } = await import("@/app/api/feed/preferences/route");

    mockRequireCurrentUser.mockRejectedValue(
      new AppError(AppErrorCode.UNAUTHORIZED, "Authentication required."),
    );

    const response = await PATCH(
      new Request("http://localhost:3000/api/feed/preferences", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          channelIds: null,
          datePreset: "all",
          durationPreset: "any",
        }),
      }),
    );
    const payload = await response.json();

    expect(response.status).toBe(401);
    expect(payload.code).toBe(AppErrorCode.UNAUTHORIZED);
    expect(mockUserUpdateOne).not.toHaveBeenCalled();
  });

  it("rejects a channel the user does not own", async () => {
    const { PATCH } = await import("@/app/api/feed/preferences/route");

    const response = await PATCH(
      new Request("http://localhost:3000/api/feed/preferences", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          channelIds: ["507f1f77bcf86cd799439099"],
          datePreset: "all",
          durationPreset: "any",
        }),
      }),
    );
    const payload = await response.json();

    expect(response.status).toBe(400);
    expect(payload.code).toBe(AppErrorCode.VALIDATION);
    expect(mockUserUpdateOne).not.toHaveBeenCalled();
  });

  it("stores null when every owned channel is selected", async () => {
    const { PATCH } = await import("@/app/api/feed/preferences/route");

    const response = await PATCH(
      new Request("http://localhost:3000/api/feed/preferences", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          channelIds: [firstChannelId, secondChannelId],
          datePreset: "week",
          durationPreset: "short",
        }),
      }),
    );
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload).toEqual({
      channelIds: null,
      datePreset: "week",
      durationPreset: "short",
    });
    expect(mockUserUpdateOne).toHaveBeenCalledWith(
      { _id: userId },
      {
        $set: {
          feedPreferences: {
            datePreset: "week",
            durationPreset: "short",
          },
        },
      },
    );
  });

  it("saves a partial channel selection", async () => {
    const { PATCH } = await import("@/app/api/feed/preferences/route");

    const response = await PATCH(
      new Request("http://localhost:3000/api/feed/preferences", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          channelIds: [secondChannelId],
          datePreset: "month",
          durationPreset: "long",
        }),
      }),
    );
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.channelIds).toEqual([secondChannelId]);
    expect(mockUserUpdateOne).toHaveBeenCalledWith(
      { _id: userId },
      {
        $set: {
          feedPreferences: {
            datePreset: "month",
            durationPreset: "long",
            channelIds: [secondChannelId],
          },
        },
      },
    );
  });
});
