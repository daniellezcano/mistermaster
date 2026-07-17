export type ThemeName = 'violet' | 'red' | 'blue' | 'green';

export type Theme = {
  name: ThemeName;
  label: string;
  accentRgb: string; // para usar en rgba(var(--accent-rgb), X)
  accent: string;
  gradientFrom: string;
  gradientMid: string;
  gradientTo: string;
};

// El fondo oscuro y los grises de texto se mantienen iguales en los
// 4 temas — lo único que cambia es la familia de color del degradado
// y del acento, manteniendo siempre la estética "neón oscuro".
export const THEMES: Record<ThemeName, Theme> = {
  violet: {
    name: 'violet',
    label: 'Violeta',
    accentRgb: '123,63,228',
    accent: '#9B6FFF',
    gradientFrom: '#7B3FE4',
    gradientMid: '#C944E8',
    gradientTo: '#FF3C7E',
  },
  red: {
    name: 'red',
    label: 'Rojo',
    accentRgb: '225,29,72',
    accent: '#FF6B81',
    gradientFrom: '#E11D48',
    gradientMid: '#FF3864',
    gradientTo: '#FF7A45',
  },
  blue: {
    name: 'blue',
    label: 'Azul',
    accentRgb: '37,99,235',
    accent: '#5B9DFF',
    gradientFrom: '#2563EB',
    gradientMid: '#3DA9FC',
    gradientTo: '#00D9FF',
  },
  green: {
    name: 'green',
    label: 'Verde',
    accentRgb: '16,185,129',
    accent: '#3DFFA0',
    gradientFrom: '#10B981',
    gradientMid: '#3DFFA0',
    gradientTo: '#B6FF3D',
  },
};

export const THEME_NAMES = Object.keys(THEMES) as ThemeName[];
