"use client";

import { useSyncExternalStore } from "react";

const day = 86400000;
function subscribe(refresh: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  function schedule() {
    timer = setTimeout(
      () => {
        refresh();
        schedule();
      },
      day - (Date.now() % day) + 1,
    );
  }
  schedule();
  window.addEventListener("focus", refresh);
  return () => {
    clearTimeout(timer);
    window.removeEventListener("focus", refresh);
  };
}

// Hydrate with the cached timestamp, then follow the visitor's UTC calendar.
export function useCurrentDate(renderedAt: number) {
  const time = useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / day) * day + 1,
    () => renderedAt,
  );
  return new Date(time);
}
