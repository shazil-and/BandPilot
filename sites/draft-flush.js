import { useLayoutEffect, useRef } from "react";

// Each edit replaces the pending writer. Flush the latest committed render
// before a route change or before the application's unload warning runs.
export function useDraftFlush(write, changes, delay = 250) {
  const pending = useRef(null);
  const flush = useRef(() => {
    const next = pending.current;
    pending.current = null;
    next?.();
  }).current;
  useLayoutEffect(() => {
    pending.current = write;
    if (!write) return;
    const timer = setTimeout(flush, delay);
    return () => clearTimeout(timer);
  }, changes);
  useLayoutEffect(() => {
    const onVisibility = () => {
      if (document.hidden) flush();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", flush, true);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("beforeunload", flush, true);
      flush();
    };
  }, [flush]);
  return flush;
}
