import type React from "react";
import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "mdtg-docs-theme";
const LIGHT = "light";
const DARK = "dark";
const HIGH_CONTRAST = "high-contrast";

type ThemeMode = typeof LIGHT | typeof DARK | typeof HIGH_CONTRAST;

export default function CustomNavbarItem(): React.ReactNode {
  const [mode, setMode] = useState<ThemeMode>(LIGHT);

  const applyMode = useCallback((nextMode: ThemeMode) => {
    setMode(nextMode);
    localStorage.setItem(STORAGE_KEY, nextMode);

    if (nextMode === HIGH_CONTRAST) {
      document.documentElement.setAttribute("data-mdtg-theme", HIGH_CONTRAST);
      if (!document.documentElement.hasAttribute("data-theme")) {
        document.documentElement.setAttribute("data-theme", LIGHT);
      }
    } else {
      document.documentElement.removeAttribute("data-mdtg-theme");
      document.documentElement.setAttribute("data-theme", nextMode);
      localStorage.setItem("theme", nextMode);
    }
  }, []);

  useEffect(() => {
    const savedMode = localStorage.getItem(STORAGE_KEY);
    const initialMode =
      savedMode === DARK || savedMode === HIGH_CONTRAST
        ? savedMode
        : savedMode === LIGHT
          ? LIGHT
          : window.matchMedia("(prefers-color-scheme: dark)").matches
            ? DARK
            : LIGHT;

    applyMode(initialMode);
  }, [applyMode]);

  const cycleMode = () => {
    const nextMode: ThemeMode = mode === LIGHT ? DARK : mode === DARK ? HIGH_CONTRAST : LIGHT;
    applyMode(nextMode);
  };

  const label = mode === LIGHT ? "Light" : mode === DARK ? "Dark" : "High Contrast";

  return (
    <button
      type="button"
      className="clean-btn"
      aria-label={`Theme: ${label}. Change theme`}
      title={`Theme: ${label}`}
      onClick={cycleMode}
    >
      Theme: {label}
    </button>
  );
}
