export type ThemeId = 'ink' | 'paper' | 'contrast';

export interface ThemePreset {
  id: ThemeId;
  name: string;
  nameEs: string;
  note: string;
  noteEs: string;
}

export const THEMES: ThemePreset[] = [
  {
    id: 'ink',
    name: 'Ink',
    nameEs: 'Ink',
    note: 'Graphite surfaces, signal white.',
    noteEs: 'Superficies grafito, señal blanca.',
  },
  {
    id: 'paper',
    name: 'Paper',
    nameEs: 'Paper',
    note: 'Warm light, the same precision.',
    noteEs: 'Luz cálida, la misma precisión.',
  },
  {
    id: 'contrast',
    name: 'Contrast',
    nameEs: 'Contraste',
    note: 'Maximum legibility.',
    noteEs: 'Máxima legibilidad.',
  },
];

export const DEFAULT_THEME: ThemeId = 'ink';
export const THEME_STORAGE_KEY = 'adros-theme';

export function isThemeId(value: unknown): value is ThemeId {
  return value === 'ink' || value === 'paper' || value === 'contrast';
}
