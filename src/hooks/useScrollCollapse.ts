import { useEffect, useState, RefObject } from "react";
import { flushSync } from "react-dom";

export function useScrollCollapse(
  containerRef: RefObject<HTMLDivElement>,
  isExpanded: boolean,
  setIsExpanded: (val: boolean) => void
) {
  const [isInstant, setIsInstant] = useState(false);

  useEffect(() => {
    if (!isExpanded) return;

    // Trigger the collapse instantly as soon as the element goes out of view,
    // and synchronously offset the window scroll to prevent layout shift.
    const onScroll = () => {
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      // Fully out of view (scrolled past it upwards)
      if (rect.bottom < 0) {
        const oldHeight = rect.height;

        flushSync(() => {
          setIsInstant(true);
          setIsExpanded(false);
        });

        const newHeight = el.getBoundingClientRect().height;
        const diff = oldHeight - newHeight;
        if (diff > 0) {
          window.scrollBy(0, -diff);
        }
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, [isExpanded, setIsExpanded, containerRef]);

  return { isInstant, setIsInstant };
}
