"use client";

import { useEffect, useRef, useState } from "react";

export interface SectionNavItem {
  id: string;
  label: string;
}

export default function SectionNav({ items }: { items: SectionNavItem[] }) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");
  const [showBackToTop, setShowBackToTop] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const hasScrollIntentRef = useRef(false);
  const navigationTargetRef = useRef<string | null>(null);

  useEffect(() => {
    const getAvailableSections = () =>
      items
        .map((item) => document.getElementById(item.id))
        .filter((section): section is HTMLElement => section !== null);

    const updateActiveSection = () => {
      const sections = getAvailableSections();

      if (sections.length === 0) return;

      const maximumScrollY =
        document.documentElement.scrollHeight - window.innerHeight;
      const atPageBottom =
        hasScrollIntentRef.current &&
        maximumScrollY > 0 &&
        Math.abs(window.scrollY - maximumScrollY) <= 4;
      // Smooth scrolling and deferred layout can both move sections after a link
      // is activated. Resume scroll tracking when the user takes over scrolling.
      if (navigationTargetRef.current) return;

      // Streaming content can briefly report zeroed section geometry while
      // the browser is laying it out. At the top of the page the first item
      // is unambiguously active, so do not let those transient measurements
      // select a later section.
      if (window.scrollY <= 4) {
        setActiveId(sections[0].id);
        return;
      }

      if (atPageBottom) {
        setActiveId(sections[sections.length - 1].id);
        return;
      }

      const activationLine = 130;
      const activeSection = [...sections]
        .reverse()
        .find(
          (section) => section.getBoundingClientRect().top <= activationLine,
        );

      setActiveId(activeSection?.id ?? sections[0].id);
    };

    const observer = new IntersectionObserver(
      updateActiveSection,
      { rootMargin: "-112px 0px -65% 0px", threshold: [0, 0.1] },
    );

    const observedSections = new Set<HTMLElement>();
    const observeAvailableSections = () => {
      items.forEach((item) => {
        const section = document.getElementById(item.id);

        if (section && !observedSections.has(section)) {
          observedSections.add(section);
          observer.observe(section);
        }
      });
    };
    observeAvailableSections();

    const mutationObserver = new MutationObserver(observeAvailableSections);
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    const updateNavigationState = () => {
      setShowBackToTop(window.scrollY > 700);
      updateActiveSection();
    };
    const recordScrollIntent = () => {
      hasScrollIntentRef.current = true;
      navigationTargetRef.current = null;
    };
    const recordPointerIntent = (event: PointerEvent) => {
      // Pointer presses on the document root can start a scrollbar drag.
      hasScrollIntentRef.current = true;
      if (event.target === document.documentElement) recordScrollIntent();
    };
    const recordKeyboardScrollIntent = (event: KeyboardEvent) => {
      if (
        ["ArrowDown", "ArrowUp", "End", "Home", "PageDown", "PageUp", " "].includes(
          event.key,
        )
      ) {
        recordScrollIntent();
      }
    };
    updateNavigationState();
    window.addEventListener("scroll", updateNavigationState, { passive: true });
    window.addEventListener("wheel", recordScrollIntent, { passive: true });
    window.addEventListener("touchmove", recordScrollIntent, { passive: true });
    window.addEventListener("pointerdown", recordPointerIntent, { passive: true });
    window.addEventListener("keydown", recordKeyboardScrollIntent);

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener("scroll", updateNavigationState);
      window.removeEventListener("wheel", recordScrollIntent);
      window.removeEventListener("touchmove", recordScrollIntent);
      window.removeEventListener("pointerdown", recordPointerIntent);
      window.removeEventListener("keydown", recordKeyboardScrollIntent);
    };
  }, [items]);

  useEffect(() => {
    const list = navRef.current?.querySelector<HTMLElement>(
      ".section-nav-list",
    );
    const activeLink = list?.querySelector<HTMLElement>(
      `[href="#${activeId}"]`,
    );

    if (!list || !activeLink) return;

    const left =
      activeLink.offsetLeft - (list.clientWidth - activeLink.offsetWidth) / 2;

    list.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, [activeId]);

  function navigateTo(id: string) {
    hasScrollIntentRef.current = true;
    navigationTargetRef.current = id;

    setActiveId(id);
    const section = document.getElementById(id);
    if (section) {
      const destination = section.matches("h1, h2, h3, h4, h5, h6")
        ? section
        : section.querySelector<HTMLElement>("h1, h2, h3, h4, h5, h6") ?? section;

      if (!destination.hasAttribute("tabindex")) destination.tabIndex = -1;
      destination.focus({ preventScroll: true });
      section.scrollIntoView({ behavior: "smooth" });
    }
    window.history.replaceState(null, "", `#${id}`);
  }

  return (
    <>
      <nav
        ref={navRef}
        aria-label="On this page"
        className="section-nav"
      >
        <div className="section-nav-list">
          {items.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={activeId === item.id ? "location" : undefined}
              className="section-nav-link"
              onClick={(event) => {
                event.preventDefault();
                navigateTo(item.id);
              }}
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      {showBackToTop && (
        <button
          type="button"
          className="back-to-top"
          onClick={() => {
            navigationTargetRef.current = null;
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          aria-label="Back to top"
        >
          ↑ <span className="hidden sm:inline">Top</span>
        </button>
      )}
    </>
  );
}
