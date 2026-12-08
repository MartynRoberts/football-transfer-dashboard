"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import SearchBar from "@/features/search/components/SearchBar";

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  return (
    <div
      className="lg:hidden relative"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open && !event.defaultPrevented) {
          event.preventDefault();
          setOpen(false);
          toggleRef.current?.focus();
        }
      }}
    >
      {/* Menu button */}
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        className="
          flex
          size-[46px]
          shrink-0
          items-center
          justify-center
          rounded-lg
          border
          border-slate-700
          text-slate-300
          hover:text-white
          hover:bg-slate-800
          transition
        "
        aria-label="Toggle menu"
        aria-expanded={open}
        aria-controls={panelId}
      >
        {open ? (
          <span className="text-xl" aria-hidden="true">
            ✕
          </span>
        ) : (
          <span className="text-xl" aria-hidden="true">
            ☰
          </span>
        )}
      </button>

      {/* Dropdown */}
      <div id={panelId} hidden={!open}>
        {open && (
          <div
            className="
            absolute
            right-0
            top-12
            w-56
            rounded-xl
            border
            border-slate-800
            bg-slate-950
            shadow-xl
            p-4
          "
          >
            <nav aria-label="Primary" className="flex flex-col gap-3 text-sm">
              <Link
                href="/"
                onClick={() => setOpen(false)}
                className="text-slate-300 hover:text-white"
              >
                Home
              </Link>

              <Link
                href="/leagues"
                onClick={() => setOpen(false)}
                className="text-slate-300 hover:text-white"
              >
                Leagues
              </Link>

              <Link
                href="/clubs"
                onClick={() => setOpen(false)}
                className="text-slate-300 hover:text-white"
              >
                Clubs
              </Link>

              <Link
                href="/players"
                onClick={() => setOpen(false)}
                className="text-slate-300 hover:text-white"
              >
                Players
              </Link>
            </nav>
            <div className="mt-3">
              <SearchBar mobile onResultNavigate={() => setOpen(false)} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
