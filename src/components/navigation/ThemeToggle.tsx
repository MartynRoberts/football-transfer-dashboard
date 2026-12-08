"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { THEME_COOKIE } from "@/lib/theme";

const systemThemeQuery = "(prefers-color-scheme: dark)";
const themeChangeEvent = "dashboard-theme-change";

function subscribeToTheme(onChange: () => void) {
  const systemTheme = window.matchMedia(systemThemeQuery);
  systemTheme.addEventListener("change", onChange);
  window.addEventListener(themeChangeEvent, onChange);
  return () => {
    systemTheme.removeEventListener("change", onChange);
    window.removeEventListener(themeChangeEvent, onChange);
  };
}

function isDarkTheme() {
  const { theme } = document.documentElement.dataset;
  return theme ? theme === "dark" : window.matchMedia(systemThemeQuery).matches;
}

export default function ThemeToggle() {
  const dark = useSyncExternalStore(subscribeToTheme, isDarkTheme, () => false);

  function toggleTheme() {
    const theme = isDarkTheme() ? "light" : "dark";
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${THEME_COOKIE}=${theme}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
    document.documentElement.dataset.theme = theme;
    window.dispatchEvent(new Event(themeChangeEvent));
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label="Dark mode"
      aria-pressed={dark}
      onClick={toggleTheme}
    >
      {dark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
    </button>
  );
}
