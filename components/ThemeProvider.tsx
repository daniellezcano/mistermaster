'use client';

import { createContext, useContext, useState, type ReactNode, type CSSProperties } from 'react';
import { THEMES, type ThemeName } from '@/lib/themes';
import { saveTheme } from '@/app/dashboard/settings/actions';

type ThemeContextValue = {
  themeName: ThemeName;
  setThemeName: (name: ThemeName) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme tiene que usarse dentro de <ThemeProvider>');
  return ctx;
}

export function ThemeProvider({
  initialTheme,
  children,
}: {
  initialTheme: ThemeName;
  children: ReactNode;
}) {
  const [themeName, setThemeNameState] = useState<ThemeName>(initialTheme);
  const theme = THEMES[themeName];

  function setThemeName(name: ThemeName) {
    setThemeNameState(name); // cambio visual instantáneo
    saveTheme(name); // se guarda en segundo plano, sin esperar
  }

  // Estas variables quedan disponibles para todo lo que esté
  // adentro de este div, vía rgba(var(--accent-rgb), X) o var(--accent).
  const cssVars = {
    '--accent-rgb': theme.accentRgb,
    '--accent': theme.accent,
    '--gradient-from': theme.gradientFrom,
    '--gradient-mid': theme.gradientMid,
    '--gradient-to': theme.gradientTo,
  } as CSSProperties;

  return (
    <ThemeContext.Provider value={{ themeName, setThemeName }}>
      <div style={cssVars}>{children}</div>
    </ThemeContext.Provider>
  );
}
