import { useEffect, useRef } from "react";

/**
 * Scrolls the result container into view once, when it first appears.
 * Subsequent renders keep the user's position. Reset to `false` before
 * running another job so the next result is revealed again.
 */
export function useResultReveal<T extends HTMLElement>(active: boolean) {
  const ref = useRef<T | null>(null);
  const revealed = useRef(false);

  useEffect(() => {
    if (!active) {
      revealed.current = false;
      return;
    }

    if (revealed.current) return;
    revealed.current = true;

    const node = ref.current;
    if (!node) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const frame = requestAnimationFrame(() => {
      node.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });

      const heading = node.querySelector<HTMLElement>(
        "h2[tabindex='-1'], [data-result-heading]",
      );
      heading?.focus({ preventScroll: true });
    });

    return () => cancelAnimationFrame(frame);
  }, [active]);

  return ref;
}
