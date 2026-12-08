"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { saveTheme, type ThemeChoice } from "@/lib/storage";
import { btnGhost } from "./ui";

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeChoice>("light");

  useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  const toggle = () => {
    const next: ThemeChoice = theme === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    saveTheme(next);
    setTheme(next);
  };

  const Icon = theme === "dark" ? Sun : Moon;
  return (
    <button
      type="button"
      className={btnGhost}
      onClick={toggle}
      aria-label={theme === "dark" ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"}
      title={theme === "dark" ? "Chế độ sáng" : "Chế độ tối"}
    >
      <Icon size={18} aria-hidden />
    </button>
  );
}
