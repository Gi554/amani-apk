import { logoPalette } from '../../theme';

/**
 * `original` : couleurs du logo. `onNight` : trait rose, sur une bande sombre.
 */
export type LogoTone = 'original' | 'onNight';

export interface LogoColors {
  stroke: string;
  drop: string;
  dot: string;
  brush: string;
  waves: { leftInner: string; leftOuter: string; right: string };
}

const waves = {
  leftInner: logoPalette.lilac,
  leftOuter: logoPalette.orchid,
  right: logoPalette.sky,
};

export const logoColors: Record<LogoTone, LogoColors> = {
  original: {
    stroke: logoPalette.violet,
    drop: logoPalette.roseDrop,
    dot: logoPalette.roseDot,
    brush: logoPalette.rose,
    waves,
  },
  onNight: {
    stroke: logoPalette.rose,
    drop: logoPalette.roseDrop,
    dot: logoPalette.roseDot,
    brush: logoPalette.white,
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
