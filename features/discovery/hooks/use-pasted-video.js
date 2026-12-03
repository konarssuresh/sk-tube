"use client";

import { useQuery } from "@tanstack/react-query";

import { fetchPastedVideo } from "@/features/discovery/api";
import { discoveryKeys } from "@/features/discovery/query-keys";

export function usePastedVideo(videoId, url) {
  const canResolve = Boolean(videoId && url);
  const queryResult = useQuery({
    queryKey: discoveryKeys.paste(videoId ?? ""),
    queryFn: () => fetchPastedVideo(url),
    enabled: canResolve,
  });

  return {
    video: queryResult.data?.video ?? null,
    isLoading: canResolve && queryResult.isLoading,
    isError: queryResult.isError,
    error: queryResult.error,
    refetch: queryResult.refetch,
  };
}
