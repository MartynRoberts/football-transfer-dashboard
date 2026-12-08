"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { PLAYER_LIST_ID } from "@/features/players/utils/player-list";

export default function PlayerList({ children }: { children: ReactNode }) {
  const listRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (
      window.location.hash === "#" + PLAYER_LIST_ID &&
      document.activeElement === document.body
    ) {
      listRef.current?.focus({ preventScroll: true });
    }
  }, []);

  return (
    <section
      ref={listRef}
      id={PLAYER_LIST_ID}
      tabIndex={-1}
      aria-labelledby="player-letter-heading"
      className="section-anchor mt-8"
    >
      {children}
    </section>
  );
}
