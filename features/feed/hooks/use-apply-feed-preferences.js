"use client";

import { useMutation } from "@tanstack/react-query";

import { patchFeedPreferences } from "@/features/feed/api";

export function useApplyFeedPreferences() {
  return useMutation({
    mutationFn: patchFeedPreferences,
  });
}
