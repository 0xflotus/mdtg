import type React from "react";
import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "mdtg-docs-theme";
const LIGHT = "light";
const DARK = "dark";
const HIGH_CONTRAST_LIGHT = "high-contrast-light";
const HIGH_CONTRAST_DARK = "high-contrast-dark";

type ThemeMode =
  typeof LIGHT | typeof DARK | typeof HIGH_CONTRAST_LIGHT | typeof HIGH_CONTRAST_DARK;

export default function CustomNavbarItem(): React.ReactNode {
  const [mode, setMode] = useState<ThemeMode>(LIGHT);

  const applyMode = useCallback((nextMode: ThemeMode) => {
    setMode(nextMode);
    localStorage.setItem(STORAGE_KEY, nextMode);

    const isDark = nextMode === DARK || nextMode === HIGH_CONTRAST_DARK;
    const isHighContrast = nextMode === HIGH_CONTRAST_LIGHT || nextMode === HIGH_CONTRAST_DARK;

    document.documentElement.setAttribute("data-theme", isDark ? DARK : LIGHT);
    localStorage.setItem("theme", isDark ? DARK : LIGHT);

    if (isHighContrast) {
      document.documentElement.setAttribute("data-mdtg-theme", "high-contrast");
    } else {
      document.documentElement.removeAttribute("data-mdtg-theme");
    }
  }, []);

  useEffect(() => {
    const savedMode = localStorage.getItem(STORAGE_KEY);
    const initialMode: ThemeMode =
      savedMode === LIGHT ||
      savedMode === DARK ||
      savedMode === HIGH_CONTRAST_LIGHT ||
      savedMode === HIGH_CONTRAST_DARK
        ? savedMode
        : savedMode === "high-contrast"
          ? localStorage.getItem("theme") === DARK
            ? HIGH_CONTRAST_DARK
            : HIGH_CONTRAST_LIGHT
          : window.matchMedia("(prefers-color-scheme: dark)").matches
            ? DARK
            : LIGHT;

    applyMode(initialMode);
  }, [applyMode]);

  const cycleMode = () => {
    const modes: ThemeMode[] = [LIGHT, HIGH_CONTRAST_LIGHT, DARK, HIGH_CONTRAST_DARK];
    const nextMode = modes[(modes.indexOf(mode) + 1) % modes.length];
    applyMode(nextMode);
  };

  const labels: Record<ThemeMode, string> = {
    [LIGHT]: "Light",
    [HIGH_CONTRAST_LIGHT]: "High Contrast (Light)",
    [DARK]: "Dark",
    [HIGH_CONTRAST_DARK]: "High Contrast (Dark)",
  };
  const label = labels[mode];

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
