/**
 * @vitest-environment jsdom
 */
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mutateAsync = vi.fn();

vi.mock("@/features/feed/hooks/use-apply-feed-preferences", () => ({
  useApplyFeedPreferences: () => ({
    mutateAsync,
    isPending: false,
  }),
}));

vi.mock("@/components/ui/dialog", () => {
  const React = require("react");

  return {
    Dialog: ({ open, onOpenChange, children }) =>
      React.createElement(
        "div",
        null,
        children,
        open
          ? React.createElement(
              "button",
              {
                type: "button",
                onClick: () => onOpenChange(false),
              },
              "Dismiss dialog",
            )
          : null,
      ),
    DialogContent: ({ children }) => React.createElement("div", null, children),
    DialogHeader: ({ children }) => React.createElement("div", null, children),
    DialogTitle: ({ children }) => React.createElement("h2", null, children),
  };
});

vi.mock("lucide-react", () => ({
  SlidersHorizontal: () => createElement("span"),
}));

vi.mock("@/components/ui/button", () => ({
  Button: ({ children, variant, ...props }) =>
    createElement("button", props, children),
}));

vi.mock("@/components/ui/label", () => ({
  Label: ({ children, ...props }) => createElement("label", props, children),
}));

import { FeedFiltersSheet } from "@/features/feed/components/feed-filters-sheet";
import { useFeedStore } from "@/stores/feed-store";

const channels = [
  { id: "507f1f77bcf86cd799439012", title: "Wandering Maniac" },
  { id: "507f1f77bcf86cd799439013", title: "Wronged" },
];

function clickButton(name) {
  const button = [...document.querySelectorAll("button")].find((element) =>
    element.textContent.includes(name),
  );

  act(() => {
    button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
}

function changeDuration(value) {
  const select = document.getElementById("feed-duration-filter");
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLSelectElement.prototype,
    "value",
  ).set;

  act(() => {
    setter.call(select, value);
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

describe("FeedFiltersSheet", () => {
  let container;
  let root;

  beforeEach(() => {
    mutateAsync.mockReset();
    useFeedStore.setState({
      selectedChannelIds: null,
      datePreset: "all",
      durationPreset: "any",
    });
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(createElement(FeedFiltersSheet, { channels }));
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it("discards a draft when the dialog is dismissed", () => {
    clickButton("Filters");
    changeDuration("short");
    clickButton("Dismiss dialog");

    expect(useFeedStore.getState().durationPreset).toBe("any");
    expect(mutateAsync).not.toHaveBeenCalled();

    clickButton("Filters");

    expect(document.getElementById("feed-duration-filter").value).toBe("any");
  });

  it("commits the feed store only after the save resolves", async () => {
    let resolveSave;
    mutateAsync.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveSave = resolve;
        }),
    );

    clickButton("Filters");
    changeDuration("short");
    clickButton("Apply filters");

    expect(mutateAsync).toHaveBeenCalledWith({
      channelIds: null,
      datePreset: "all",
      durationPreset: "short",
    });
    expect(useFeedStore.getState().durationPreset).toBe("any");

    await act(async () => {
      resolveSave({
        channelIds: null,
        datePreset: "all",
        durationPreset: "short",
      });
    });

    expect(useFeedStore.getState().durationPreset).toBe("short");
    expect(document.getElementById("feed-duration-filter")).toBeNull();
  });

  it("keeps the previous preference when saving fails", async () => {
    mutateAsync.mockRejectedValue(new Error("Could not save filters."));

    clickButton("Filters");
    changeDuration("long");

    await act(async () => {
      clickButton("Apply filters");
    });

    expect(useFeedStore.getState().durationPreset).toBe("any");
    expect(document.body.textContent).toContain("Could not save filters.");
    expect(document.getElementById("feed-duration-filter").value).toBe("long");
  });
});
