"use client";

import { useLayoutEffect } from "react";
import {
  PREFERENCE_KEYS,
  PREFERENCE_REGISTRY,
  parsePreference,
} from "@admin3/lib/preferences/preferences-config";
import { applyThemeMode } from "@admin3/lib/preferences/theme-utils";

// Set attributes before the preferences provider reads them in its passive effect.
// A layout mounted by client navigation cannot rely on an inline script executing.
export function ThemeBootScript() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const previous = new Map<string, string | null>();
    const dark = root.classList.contains("dark");
    const scheme = root.style.colorScheme;
    for (const key of PREFERENCE_KEYS) {
      const {
        attribute,
        persistence,
      }: { attribute: string; persistence: string } = PREFERENCE_REGISTRY[key];
      previous.set(attribute, root.getAttribute(attribute));
      let raw: string | null = null;
      try {
        if (persistence === "localStorage") raw = localStorage.getItem(key);
        if (
          persistence === "client-cookie" ||
          persistence === "server-cookie"
        ) {
          const cookie = document.cookie
            .split("; ")
            .find((pair) => pair.startsWith(key + "="));
          if (cookie) raw = decodeURIComponent(cookie.slice(key.length + 1));
        }
      } catch {
        // Storage may be disabled in a private browser.
      }
      root.setAttribute(attribute, parsePreference(key, raw));
      if (key === "theme_mode") applyThemeMode(parsePreference(key, raw));
    }
    return () => {
      previous.forEach((value, name) => {
        if (value === null) root.removeAttribute(name);
        else root.setAttribute(name, value);
      });
      root.classList.toggle("dark", dark);
      root.style.colorScheme = scheme;
    };
  }, []);
  return null;
}
