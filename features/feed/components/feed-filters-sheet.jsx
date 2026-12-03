"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FeedFilterFields } from "@/features/feed/components/feed-filters";
import { useApplyFeedPreferences } from "@/features/feed/hooks/use-apply-feed-preferences";
import { useFeedStore } from "@/stores/feed-store";

function readCommittedFilters() {
  const { selectedChannelIds, datePreset, durationPreset } =
    useFeedStore.getState();

  return {
    selectedChannelIds: selectedChannelIds ? [...selectedChannelIds] : null,
    datePreset,
    durationPreset,
  };
}

export function FeedFiltersSheet({ channels }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const { mutateAsync } = useApplyFeedPreferences();

  function handleOpenChange(nextOpen) {
    if (nextOpen) {
      setDraft(readCommittedFilters());
      setError(null);
      setOpen(true);
      return;
    }

    setOpen(false);
    setError(null);
  }

  async function handleApply() {
    if (!draft || saving) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const saved = await mutateAsync({
        channelIds: draft.selectedChannelIds,
        datePreset: draft.datePreset,
        durationPreset: draft.durationPreset,
      });
      useFeedStore.getState().applySavedPreferences(saved);
      setOpen(false);
    } catch (applyError) {
      setError(
        applyError instanceof Error
          ? applyError.message
          : "Could not save filters.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <Button
        type="button"
        variant="outline"
        className="w-full lg:w-auto"
        onClick={() => handleOpenChange(true)}
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        Filters
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        {open && draft ? (
          <DialogContent className="max-h-[min(85vh,40rem)] max-w-[calc(100%-2rem)] overflow-y-auto border-border bg-[#1a1a22] sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Feed filters</DialogTitle>
            </DialogHeader>
            <FeedFilterFields
              channels={channels}
              selectedChannelIds={draft.selectedChannelIds}
              datePreset={draft.datePreset}
              durationPreset={draft.durationPreset}
              onSelectedChannelIdsChange={(selectedChannelIds) =>
                setDraft((current) => ({ ...current, selectedChannelIds }))
              }
              onDatePresetChange={(datePreset) =>
                setDraft((current) => ({ ...current, datePreset }))
              }
              onDurationPresetChange={(durationPreset) =>
                setDraft((current) => ({ ...current, durationPreset }))
              }
            />
            {error ? (
              <p className="text-sm text-[#ffafb4]" role="alert">
                {error}
              </p>
            ) : null}
            <Button
              type="button"
              variant="primary"
              onClick={handleApply}
              disabled={saving}
            >
              {saving ? "Saving..." : "Apply filters"}
            </Button>
          </DialogContent>
        ) : null}
      </Dialog>
    </div>
  );
}
