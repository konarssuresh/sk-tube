"use client";

import { useState } from "react";
import Link from "next/link";

import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { ProtectedNav } from "@/components/shared/protected-nav";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { DiscoverSearchForm } from "@/features/discovery/components/discover-search-form";
import { DiscoverTabs } from "@/features/discovery/components/discover-tabs";
import { usePastedVideo } from "@/features/discovery/hooks/use-pasted-video";
import { parsePastedVideoUrl } from "@/features/discovery/schemas";
import { VideoCard } from "@/features/videos/components/video-card";
import { VideoFeedSkeletonRow } from "@/features/videos/components/video-feed-skeleton-row";

export function PastePlayPage() {
  const [inputValue, setInputValue] = useState("");
  const [submission, setSubmission] = useState(null);
  const [inputError, setInputError] = useState("");
  const { video, isLoading, isError, error, refetch } = usePastedVideo(
    submission?.videoId,
    submission?.url,
  );

  function handleSubmit(event) {
    event.preventDefault();

    try {
      const videoId = parsePastedVideoUrl(inputValue);
      setInputError("");
      setSubmission({
        videoId,
        url: inputValue.trim(),
      });
    } catch (submitError) {
      setSubmission(null);
      setInputError(
        submitError?.message ??
          "Paste a YouTube video link, such as a watch, youtu.be, live, embed, or shorts URL.",
      );
    }
  }

  return (
    <>
      <div className="mb-6">
        <Link
          href="/home"
          className="inline-flex text-sm text-muted no-underline transition-colors hover:text-foreground"
        >
          ← Back to Home
        </Link>
      </div>

      <ProtectedNav className="mb-8" />

      <PageHeader
        eyebrow="Discover"
        title="Paste and play."
        description="Paste a YouTube link for a livestream, a Short, or a full video, then open it here."
        action={<LogoutButton />}
      />

      <DiscoverTabs className="mb-8" />

      <DiscoverSearchForm
        value={inputValue}
        onChange={(event) => setInputValue(event.target.value)}
        onSubmit={handleSubmit}
        placeholder="https://www.youtube.com/watch?v=..."
        ariaLabel="Paste a YouTube link"
        isSearching={isLoading}
        submitLabel="Show"
        pendingLabel="Showing…"
        className="mb-2"
      />

      {inputError ? (
        <p className="mb-8 text-[13px] text-red-400" role="alert">
          {inputError}
        </p>
      ) : (
        <p className="mb-8 text-[13px] text-subtle">
          One video at a time. The card stays on this tab until you leave or
          refresh.
        </p>
      )}

      <PastePlayResult
        submission={submission}
        video={video}
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={() => refetch()}
      />
    </>
  );
}

function PastePlayResult({
  submission,
  video,
  isLoading,
  isError,
  error,
  onRetry,
}) {
  if (!submission) {
    return null;
  }

  if (isLoading) {
    return <VideoFeedSkeletonRow label="Loading video" />;
  }

  if (isError || !video) {
    return (
      <ErrorState
        title="Could not open that link."
        message={error?.message ?? "This video is unavailable."}
        onRetry={onRetry}
        className="min-h-[280px]"
      />
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <li>
        <VideoCard
          video={video}
          channelTitle={video.channelTitle}
          playbackHref={`/search/paste/${video.videoId}`}
          showLiveBadge={video.broadcastType === "live"}
        />
      </li>
    </ul>
  );
}
