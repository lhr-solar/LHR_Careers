"use client";

import { useSyncExternalStore } from "react";

const themeKey = "lhr-theme";
const themeEvent = "lhr-theme-change";
const darkQuery = "(prefers-color-scheme: dark)";

function isDark() {
  const theme = document.documentElement.dataset.theme;
  return theme ? theme === "dark" : window.matchMedia(darkQuery).matches;
}

function subscribe(update: () => void) {
  const system = window.matchMedia(darkQuery);
  function syncStorage(event: StorageEvent) {
    if (event.key !== themeKey && event.key !== null) return;
    if (event.newValue === "dark" || event.newValue === "light") {
      document.documentElement.dataset.theme = event.newValue;
    } else {
      delete document.documentElement.dataset.theme;
    }
    update();
  }
  system.addEventListener("change", update);
  window.addEventListener(themeEvent, update);
  window.addEventListener("storage", syncStorage);
  return () => {
    system.removeEventListener("change", update);
    window.removeEventListener(themeEvent, update);
    window.removeEventListener("storage", syncStorage);
  };
}

export function ThemeSwitch() {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  function toggle() {
    const theme = isDark() ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(themeKey, theme);
    } catch {
      // The selection still works on this page if browser storage is unavailable.
    }
    window.dispatchEvent(new Event(themeEvent));
  }

  return (
    <button type="button" className="theme-switch" role="switch" aria-label="Dark mode" aria-checked={dark} onClick={toggle}>
      <span className="theme-switch-icons" aria-hidden="true">
        <span>
          <svg viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
          </svg>
        </span>
        <span>
          <svg viewBox="0 0 24 24">
            <path d="M20.5 13.5A8.5 8.5 0 1 1 10.5 3.5a6.5 6.5 0 0 0 10 10z" />
          </svg>
        </span>
      </span>
    </button>
  );
}
