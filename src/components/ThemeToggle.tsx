import { useEffect, useState } from 'react';
import type { Theme } from '../types';
import { Moon, Sun } from 'lucide-react';

export function ThemeToggle({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  const dark = theme === 'dark';
  return (
    <button
      onClick={onToggle}
      className="relative inline-flex h-9 w-16 items-center rounded-full border border-slate-300 bg-slate-200 px-1 transition-colors duration-300 dark:border-slate-700 dark:bg-slate-800"
      aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`}
    >
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-full bg-white shadow transition-transform duration-300 dark:bg-slate-950 ${
          dark ? 'translate-x-7' : 'translate-x-0'
        }`}
      >
        {dark ? (
          <Moon className="h-4 w-4 text-indigo-300" />
        ) : (
          <Sun className="h-4 w-4 text-amber-500" />
        )}
      </span>
    </button>
  );
}
