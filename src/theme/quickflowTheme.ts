export const QUICKFLOW_THEME = {
  colors: {
    bgDeep: '#010720',
    bgNavy: '#030C32',
    bgRadial: '#10125C',

    cardTop: '#123578',
    cardBottom: '#06113B',
    cardBorder: 'rgba(103, 232, 249, 0.24)',

    glassBg: 'rgba(14, 30, 52, 0.72)',
    glassBgStrong: 'rgba(11, 24, 44, 0.88)',

    cyan: '#28CFFF',
    cyanBright: '#28E4FF',
    blue: '#168BFF',
    violet: '#BB58FF',
    indigo: '#6366F1',
    emerald: '#13F59B',
    amber: '#F59E0B',
    crimson: '#EF4444',

    textPrimary: '#F8FAFC',
    textSecondary: '#A8C2EB',
    textMuted: '#829BCD',
  },
  fonts: {
    sans: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: '"JetBrains Mono", "Fira Code", Consolas, monospace',
  },
  video: {
    width: 1920,
    height: 1080,
    fps: 30,
    minDurationSeconds: 600,
    maxDurationSeconds: 900,
    minDurationFrames: 18000,
    maxDurationFrames: 27000,
  },
} as const;

export type AccentTone = 'cyan' | 'violet' | 'emerald' | 'amber' | 'crimson' | 'blue';

export function getAccentHex(tone: AccentTone): string {
  return QUICKFLOW_THEME.colors[tone];
}
