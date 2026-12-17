"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export type Theme = "light" | "dark";

/** Current theme + setter. Light by default; dark only when the user picks it (saved per browser). */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme | null>(null);
  useEffect(() => {
    setThemeState(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, []);
  const setTheme = (next: Theme) => {
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch { /* private mode */ }
    setThemeState(next);
  };
  return [theme, setTheme] as const;
}

/** Icon button for public pages (landing, sign-in). */
export function ThemeToggle() {
  const [theme, setTheme] = useTheme();
  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
  return (
    <button type="button" className="btn btn-ghost icon-btn" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={label} title={label}>
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

/** Light / Dark choice, for the account menu and the profile page. */
export function ThemeSwitch() {
  const [theme, setTheme] = useTheme();
  return (
    <div className="seg seg-sm" role="radiogroup" aria-label="Appearance">
      {(["light", "dark"] as const).map((t) => (
        <button key={t} type="button" role="radio" aria-checked={theme === t} aria-selected={theme === t} onClick={() => setTheme(t)}>
          {t === "light" ? <Sun size={14} aria-hidden /> : <Moon size={14} aria-hidden />}
          {t === "light" ? "Light" : "Dark"}
        </button>
      ))}
    </div>
  );
}
