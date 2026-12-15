import { brandColors } from '../../theme';

/**
 * `original` : couleurs du logo. `onRose` : détails blancs, pour rester visibles sur un aplat rose.
 * `onNight` : trait rose, sur une bande sombre.
 */
export type LogoTone = 'original' | 'onRose' | 'onNight';

export interface LogoColors {
  stroke: string;
  drop: string;
  dot: string;
  brush: string;
  waves: { leftInner: string; leftOuter: string; right: string };
}

const waves = {
  leftInner: brandColors.lilac,
  leftOuter: brandColors.orchid,
  right: brandColors.sky,
};

export const logoColors: Record<LogoTone, LogoColors> = {
  original: {
    stroke: brandColors.violet,
    drop: brandColors.roseDrop,
    dot: brandColors.roseDot,
    brush: brandColors.rose,
    waves,
  },
  onRose: {
    stroke: brandColors.violet,
    drop: brandColors.white,
    dot: brandColors.white,
    brush: brandColors.white,
    waves,
  },
  onNight: {
    stroke: brandColors.rose,
    drop: brandColors.roseDrop,
    dot: brandColors.roseDot,
    brush: brandColors.white,
    waves,
  },
};

export const monochrome = (color: string): LogoColors => ({
  stroke: color,
  drop: color,
  dot: color,
  brush: color,
  waves: { leftInner: color, leftOuter: color, right: color },
});
