"use client";

import { useCallback, useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "@/components/icons";
import { THEME_KEY } from "@/lib/theme";

type Theme = "light" | "dark";

const listeners = new Set<() => void>();

function readTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* private mode */
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "light" ? "#e6eaf2" : "#0e1014");
  listeners.forEach((listener) => listener());
}

function useTheme() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "dark" as Theme);
  const toggle = useCallback(() => {
    applyTheme(readTheme() === "dark" ? "light" : "dark");
  }, []);
  return { theme, toggle };
}

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";

  return (
    <button
      className="icon-btn theme-toggle"
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? "روشن کردن حالت روشن" : "روشن کردن حالت تیره"}
    >
      <MoonIcon className="theme-ico theme-ico-moon" />
      <SunIcon className="theme-ico theme-ico-sun" />
    </button>
  );
}

export function ThemeMenu() {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";

  return (
    <button
      className="theme-menu"
      type="button"
      role="switch"
      aria-checked={dark}
      onClick={toggle}
    >
      <span className="theme-menu-copy">
        <MoonIcon size={18} />
        حالت تیره
      </span>
      <span className="theme-switch" aria-hidden="true">
        <span className="theme-switch-knob">
          <SunIcon className="theme-knob-ico theme-knob-sun" size={12} />
          <MoonIcon className="theme-knob-ico theme-knob-moon" size={11} />
        </span>
      </span>
    </button>
  );
}
