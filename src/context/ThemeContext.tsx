'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

export type SiteTheme = 'dark' | 'light';

interface ThemeContextValue {
  theme: SiteTheme;
  setTheme: (next: SiteTheme) => void;
  toggleTheme: () => void;
  announcePolite: (message: string) => void;
}

const STORAGE_KEY = 'goltex_uy_theme_v1';
const THEME_EVENT = 'goltex-theme-change';

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readStoredTheme(): SiteTheme {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function subscribeTheme(callback: () => void): () => void {
  const handler = () => callback();
  window.addEventListener('storage', handler);
  window.addEventListener(THEME_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(THEME_EVENT, handler);
  };
}

function getServerTheme(): SiteTheme {
  return 'dark';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    readStoredTheme,
    getServerTheme
  );
  const [announcement, setAnnouncement] = useState('');
  const announceTimerRef = useRef<number | null>(null);

  // Synchronize <html> data-theme, .dark class, and native browser color-scheme/scrollbar
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => {
    return () => {
      if (announceTimerRef.current !== null) {
        window.clearTimeout(announceTimerRef.current);
      }
    };
  }, []);

  const announcePolite = useCallback((message: string) => {
    if (announceTimerRef.current !== null) {
      window.clearTimeout(announceTimerRef.current);
    }
    setAnnouncement('');
    if (!message) return;
    announceTimerRef.current = window.setTimeout(() => {
      setAnnouncement(message);
    }, 350);
  }, []);

  const setTheme = useCallback(
    (next: SiteTheme) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Storage unavailable
      }
      window.dispatchEvent(new Event(THEME_EVENT));
      announcePolite(
        next === 'light'
          ? 'Modo claro Daylight Matchday activado'
          : 'Modo oscuro Floodlit Matchnight activado'
      );
    },
    [announcePolite]
  );

  const toggleTheme = useCallback(() => {
    const next: SiteTheme = readStoredTheme() === 'dark' ? 'light' : 'dark';
    setTheme(next);
  }, [setTheme]);

  return (
    <ThemeContext.Provider
      value={{ theme, setTheme, toggleTheme, announcePolite }}
    >
      {children}
      {/* Single page-level polite live region */}
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      theme: 'dark',
      setTheme: () => {},
      toggleTheme: () => {},
      announcePolite: () => {},
    };
  }
  return ctx;
}
