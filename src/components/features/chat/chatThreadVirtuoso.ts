/** Shared Virtuoso tuning for chat threads — pre-measure rows before they scroll into view. */
export const chatThreadVirtuosoProps = {
  increaseViewportBy: { top: 800, bottom: 400 },
  skipAnimationFrameInResizeObserver: true,
} as const;
