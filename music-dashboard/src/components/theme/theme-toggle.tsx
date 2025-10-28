"use client";

import { useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "@heroicons/react/24/outline";

function getInitialTheme(): "dark" | "light" {
  if (typeof window === "undefined") return "dark";
  return (localStorage.getItem("mds-theme") as "dark" | "light") ?? "dark";
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">(getInitialTheme);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.dataset.theme = theme;
    document.body.classList.toggle("light-mode", theme === "light");
    localStorage.setItem("mds-theme", theme);
  }, [theme]);

  const Icon = theme === "dark" ? SunIcon : MoonIcon;

  return (
    <button
      type="button"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="flex items-center gap-2 rounded-full bg-[var(--surface-muted)] px-4 py-2 text-sm text-[var(--muted)] transition hover:bg-[var(--surface-highlight)] hover:text-[var(--foreground)]"
    >
      <Icon className="h-4 w-4" />
      <span>{theme === "dark" ? "Light" : "Dark"} mode</span>
    </button>
  );
}
