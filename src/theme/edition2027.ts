import type { PatternColors, ThemeColors } from './colors';

/**
 * Couleurs de l'édition 2027 : violet de nuit, or et crème. Le rouge reste réservé à l'aide.
 * Seules les valeurs qui changent sont listées ; les autres viennent de `colors.ts`.
 */
const night = '#2D1C70';
const gold = '#FFC65C';
const cream = '#FFFAF0';
const ink = '#241F35';

/** Teintes fixes des lumières et des dessins de l'édition. Identiques de jour et de nuit. */
export const festiveColors = {
  night,
  gold,
  cream,
  /** Cœur d'une ampoule. */
  glow: '#FFF3CF',
  /** Bord des chiffres de l'enseigne. */
  amber: '#F59E2E',
  /** Intérieur des chiffres. */
  tube: '#3B2596',
  /** Eau sous l'enseigne. */
  lagoon: '#241560',
  /** Fil, douilles, toits et pontons. */
  shadow: '#160C40',
  /** Trait de la voix, lisible sur la nuit comme sur la crème. */
  voice: '#E8900F',
  /** Cauris des défis. */
  shell: '#FFF3DC',
  shellShade: '#E8C48A',
  /** Plis des vêtements. */
  fold: '#8D78E6',
} as const;

export const light2027: Partial<ThemeColors> = {
  paper: cream,
  lavender: '#F3EAD9',
  mango: '#FFE3AE',
  night,
  line: '#E9DDC6',
  accent: '#4A2BB0',
  action: '#4A2BB0',
  tabBar: night,
  tabSelected: gold,
  onTabSelected: ink,
};

export const dark2027: Partial<ThemeColors> = {
  inkMuted: '#DAD0F2',
  paper: '#3A2C7E',
  lavender: '#4A3B96',
  mango: '#4A3B96',
  night,
  line: '#6253AC',
  accent: gold,
  onAccent: ink,
  action: gold,
  onAction: ink,
  tabBar: night,
  tabSelected: gold,
  onTabSelected: ink,
};

/** Sur une bande sombre, de jour comme de nuit. */
export const nightSurface2027: Partial<ThemeColors> = {
  inkMuted: '#DAD0F2',
  paper: night,
  lavender: '#44318F',
  mango: '#44318F',
  line: '#4E3C96',
  accent: gold,
  onAccent: ink,
  action: gold,
  onAction: ink,
};

export const pattern2027: Record<'light' | 'dark', PatternColors> = {
  light: { line: '#F1E6D2', pale: '#FBF3E4', shape: '#F6ECD9', warm: '#FFEFCB', face: '#EADBC0' },
  dark: { line: '#46388C', pale: '#3F3184', shape: '#42358A', warm: '#483A80', face: '#57499C' },
};
