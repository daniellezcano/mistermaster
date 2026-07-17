'use client';

import { THEMES, THEME_NAMES } from '@/lib/themes';
import { useTheme } from '@/components/ThemeProvider';

export function ThemePicker() {
  const { themeName, setThemeName } = useTheme();

  return (
    <div style={{ display: 'flex', gap: 16 }}>
      {THEME_NAMES.map((name) => {
        const theme = THEMES[name];
        const active = themeName === name;

        return (
          <button
            key={name}
            onClick={() => setThemeName(name)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 8,
              borderRadius: 12,
              outline: active ? `2px solid ${theme.accent}` : '2px solid transparent',
              outlineOffset: 2,
            }}
          >
            <span
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${theme.gradientFrom}, ${theme.gradientMid}, ${theme.gradientTo})`,
                boxShadow: active ? `0 0 16px ${theme.accent}` : 'none',
              }}
            />
            <span style={{ fontSize: 11, color: active ? '#E0E0FF' : '#6666A0' }}>
              {theme.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
