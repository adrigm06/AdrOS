import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_THEME, THEME_STORAGE_KEY, isThemeId, type ThemeId } from '@/data/appearance';

function readTheme(): ThemeId {
  if (typeof window === 'undefined') return DEFAULT_THEME;
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  return isThemeId(saved) ? saved : DEFAULT_THEME;
}

/**
 * Colour theme of the shell. The value lives on `<html data-theme>` so plain
 * CSS can switch every `--os-*` token without re-rendering React.
 */
export function useAppearance() {
  const [theme, setThemeState] = useState<ThemeId>(DEFAULT_THEME);

  useEffect(() => {
    setThemeState(readTheme());
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setTheme = useCallback((next: ThemeId) => {
    setThemeState(next);
    if (typeof window !== 'undefined') localStorage.setItem(THEME_STORAGE_KEY, next);
  }, []);

  const cycleTheme = useCallback(() => {
    const order: ThemeId[] = ['ink', 'paper', 'contrast'];
    setThemeState((current) => {
      const next = order[(order.indexOf(current) + 1) % order.length];
      if (typeof window !== 'undefined') localStorage.setItem(THEME_STORAGE_KEY, next);
      return next;
    });
  }, []);

  return { theme, setTheme, cycleTheme };
}
