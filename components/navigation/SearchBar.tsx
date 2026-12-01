"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import SearchResultCard, {
  type SearchResultCardData,
} from "@/components/search/SearchResultCard";

interface SearchBarProps {
  mobile?: boolean;
  onResultNavigate?: () => void;
}

interface SearchResult extends SearchResultCardData {
  id: string;
  name: string;
  slug: string;
  detail?: string | null;
  type: "player" | "club" | "league";
}

interface SearchResponse {
  players: Array<
    Omit<SearchResult, "type" | "detail"> & { position?: string | null }
  >;
  clubs: Array<Omit<SearchResult, "type" | "detail">>;
  leagues: Array<
    Omit<SearchResult, "type" | "detail"> & { country?: string | null }
  >;
}

export default function SearchBar({
  mobile = false,
  onResultNavigate,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputId = useId();
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const placeholder = mobile ? "Search" : "Search players, clubs and leagues";

  const options = useMemo<SearchResult[]>(() => {
    if (!results) return [];
    return [
      ...results.players.map((result) => ({
        ...result,
        detail: result.position,
        type: "player" as const,
      })),
      ...results.clubs.map((result) => ({ ...result, type: "club" as const })),
      ...results.leagues.map((result) => ({
        ...result,
        detail: result.country,
        type: "league" as const,
      })),
    ];
  }, [results]);

  const expanded = open && options.length > 0;
  const activeOption = expanded ? options[activeIndex] : undefined;
  const status = !open
    ? ""
    : loading
      ? "Searching…"
      : failed
        ? "Suggestions unavailable"
        : options.length === 0
          ? "No results found"
          : options.length +
            (options.length === 1
              ? " suggestion available"
              : " suggestions available");

  function closeSuggestions() {
    setOpen(false);
    setActiveIndex(-1);
  }

  function navigateToResult() {
    closeSuggestions();
    onResultNavigate?.();
  }

  useEffect(() => {
    if (activeOption) {
      document
        .getElementById(listboxId + "-" + activeIndex)
        ?.scrollIntoView?.({ block: "nearest" });
    }
  }, [activeIndex, activeOption, listboxId]);

  useEffect(() => {
    const trimmedQuery = query.trim();
    if (trimmedQuery.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(trimmedQuery)}`,
          {
            signal: controller.signal,
          },
        );
        if (!response.ok) throw new Error("Search failed");
        const nextResults = (await response.json()) as SearchResponse;
        if (!controller.signal.aborted) setResults(nextResults);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node))
        closeSuggestions();
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  const resultHref = (result: SearchResult) =>
    `/${result.type === "player" ? "players" : result.type === "club" ? "clubs" : "leagues"}/${result.slug}`;

  return (
    <div
      ref={containerRef}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          closeSuggestions();
        if (event.target.id === inputId) setActiveIndex(-1);
      }}
      className={`relative ${mobile ? "w-full" : "hidden min-w-[300px] lg:block"}`}
    >
      <form action="/search" role="search" className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-300"
        />
        <label htmlFor={inputId} className="sr-only">
          Search players, clubs and leagues
        </label>
        <input
          id={inputId}
          type="search"
          name="q"
          value={query}
          onChange={(event) => {
            const nextQuery = event.target.value;
            setQuery(nextQuery);
            const canSuggest = nextQuery.trim().length >= 2;
            setResults(null);
            setFailed(false);
            setLoading(canSuggest);
            setOpen(canSuggest);
            setActiveIndex(-1);
          }}
          onFocus={() => query.trim().length >= 2 && setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && open) {
              event.preventDefault();
              closeSuggestions();
            } else if (
              (event.key === "ArrowDown" || event.key === "ArrowUp") &&
              options.length > 0
            ) {
              event.preventDefault();
              setOpen(true);
              setActiveIndex((index) =>
                event.key === "ArrowDown"
                  ? (index + 1) % options.length
                  : (index <= 0 ? options.length : index) - 1,
              );
            } else if (event.key === "Enter" && activeOption) {
              event.preventDefault();
              navigateToResult();
              window.location.assign(resultHref(activeOption));
            }
          }}
          placeholder={placeholder}
          role="combobox"
          aria-autocomplete="list"
          aria-controls={expanded ? listboxId : undefined}
          aria-expanded={expanded}
          aria-activedescendant={
            activeOption ? `${listboxId}-${activeIndex}` : undefined
          }
          autoComplete="off"
          className="search-bar-input w-full rounded-lg border border-white bg-slate-900 py-2 pl-10 pr-3 text-sm text-white placeholder:text-slate-300 outline-none focus:border-brand"
        />
      </form>

      <p role="status" className="sr-only">
        {status}
      </p>
      {open && (
        <div className="absolute right-0 z-50 mt-2 max-h-96 w-full min-w-64 overflow-y-auto rounded-lg border border-divider bg-surface py-2 text-foreground shadow-xl">
          {expanded ? (
            <div id={listboxId} role="listbox" aria-label="Search suggestions">
              {options.map((result, index) => (
                <Link
                  key={`${result.type}-${result.id}`}
                  id={`${listboxId}-${index}`}
                  href={resultHref(result)}
                  role="option"
                  aria-selected={activeIndex === index}
                  tabIndex={-1}
                  onMouseDown={(event) => event.preventDefault()}
                  onNavigate={navigateToResult}
                  className={`block px-3 py-2 no-underline ${activeIndex === index ? "bg-brand-soft" : "hover:bg-surface-subtle"}`}
                >
                  <SearchResultCard result={result} compact />
                </Link>
              ))}
            </div>
          ) : (
            <p aria-hidden="true" className="px-3 py-2 text-sm text-secondary">
              {status}
            </p>
          )}
          <Link
            href={`/search?q=${encodeURIComponent(query.trim())}`}
            className="mt-1 block border-t border-divider px-3 pt-2 text-sm font-medium text-brand-link"
            onNavigate={navigateToResult}
          >
            View all results
          </Link>
        </div>
      )}
    </div>
  );
}
