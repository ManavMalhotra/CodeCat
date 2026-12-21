"use client";

import React from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export default function ThemeToggle({ className = "" }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark mode"
      onClick={toggleTheme}
      className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl hover:bg-light-hover/70 dark:hover:bg-surface-hover/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-light-bg dark:focus-visible:ring-brand-400 dark:focus-visible:ring-offset-surface ${className}`}
    >
      <span className="relative inline-flex items-center w-12 h-7 p-0.5 rounded-full bg-[#e6dfd5] dark:bg-[#3a3128] border border-light-text/25 dark:border-white/25 transition-colors duration-200">
        <span
          className={`inline-flex items-center justify-center w-5 h-5 rounded-full bg-white dark:bg-surface text-light-text dark:text-brand-300 shadow-sm ring-1 ring-light-text/10 dark:ring-white/10 transition-transform duration-200 ${
            isDark ? "translate-x-[20px]" : "translate-x-0"
          }`}
        >
          {isDark ? (
            <Moon className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Sun className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </span>
      </span>
    </button>
  );
}
