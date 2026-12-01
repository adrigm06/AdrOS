export const ZONES = {
  android: {
    id: 'android',
    labelKey: 'zone_android',
  },
  fullstack: {
    id: 'fullstack',
    labelKey: 'zone_fullstack',
  },
  'ai-tools': {
    id: 'ai-tools',
    labelKey: 'zone_ai_tools',
  },
  desktop: {
    id: 'desktop',
    labelKey: 'zone_desktop',
  },
} as const;

export type ZoneId = keyof typeof ZONES;

/** Orden de las columnas del escritorio y de los filtros. */
export const ZONE_ORDER: ZoneId[] = ['android', 'fullstack', 'ai-tools', 'desktop'];

/** Color de carpeta y acento por zona */
export const ZONE_COLORS: Record<ZoneId, string> = {
  android: '#60a5fa',   // azul — mobile
  fullstack: '#34d399',  // verde — web
  'ai-tools': '#a78bfa', // violeta — AI
  desktop: '#f59e0b',   // ámbar — apps de escritorio
};

/** Labels para la leyenda */
export const ZONE_LABELS: Record<ZoneId, { es: string; en: string }> = {
  android: { es: 'Mobile', en: 'Mobile' },
  fullstack: { es: 'Web', en: 'Web' },
  'ai-tools': { es: 'AI & Tools', en: 'AI & Tools' },
  desktop: { es: 'Escritorio', en: 'Desktop' },
};
