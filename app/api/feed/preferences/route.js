import { NextResponse } from "next/server";

import { parseFeedPreferences } from "@/features/feed/schemas";
import { saveFeedPreferences } from "@/features/feed/services/feed-preferences";
import { handleRoute } from "@/lib/api/handle-route-error";
import { requireCurrentUser } from "@/lib/auth/require-current-user";

export async function PATCH(request) {
  return handleRoute(async () => {
    const user = await requireCurrentUser();
    const body = await request.json();
    const preferences = parseFeedPreferences(body);
    const saved = await saveFeedPreferences(user.id, preferences);

    return NextResponse.json(saved);
  });
}
