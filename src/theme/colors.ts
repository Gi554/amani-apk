/**
 * Source unique des couleurs d'Amani.
 * Pour changer une couleur dans toute l'app, modifier uniquement ce fichier.
 * Aucun code couleur ne doit apparaître dans les composants ou les écrans.
 */

export interface ThemeColors {
  /** Texte principal, icônes et traits. */
  ink: string;
  /** Texte secondaire. À poser sur `paper` ou `linen` uniquement. */
  inkMuted: string;
  /** Fond des écrans et des champs de saisie. */
  paper: string;
  /** Fond neutre discret. */
  linen: string;
  /** Filets de séparation, décoratifs. */
  line: string;
  /** Contour de focus et accent violet. */
  accent: string;
  onAccent: string;
  /** Bouton principal et éléments sélectionnés. */
  action: string;
  onAction: string;
  /** Réservé à l'aide urgente. Ne jamais l'utiliser pour une erreur ou une alerte courante. */
  help: string;
  onHelp: string;
  /** Aplats des bandes. Le texte posé dessus utilise `ink`. */
  rose: string;
  sky: string;
  orchid: string;
  mango: string;
  lilac: string;
  palm: string;
  night: string;
  /** Fil écru : journée du carnet laissée libre. */
  ecru: string;
  /** Voile derrière les feuilles et les dialogues. */
  scrim: string;
}

export const lightColors: ThemeColors = {
  ink: '#24133F',
  inkMuted: '#5A4A70',
  paper: '#FFFFFF',
  linen: '#F3EEF0',
  line: '#D9CFDD',
  accent: '#6A4BB0',
  onAccent: '#FFFFFF',
  action: '#24133F',
  onAction: '#FFFFFF',
  help: '#C4122F',
  onHelp: '#FFFFFF',
  rose: '#FFB2C0',
  sky: '#ACCFF3',
  orchid: '#E3A9CF',
  mango: '#FFC23C',
  lilac: '#B9B0EA',
  palm: '#CFE6D8',
  night: '#24133F',
  ecru: '#F1E7D8',
  scrim: '#12082299',
};

export const darkColors: ThemeColors = {
  ink: '#FBF1F5',
  inkMuted: '#C9B9D6',
  paper: '#1A0D30',
  linen: '#261741',
  line: '#463462',
  accent: '#B9A4F0',
  onAccent: '#1A0D30',
  action: '#FBF1F5',
  onAction: '#24133F',
  help: '#FF8C98',
  onHelp: '#24133F',
  rose: '#6B2F48',
  sky: '#27466F',
  orchid: '#62325A',
  mango: '#74450F',
  lilac: '#453A80',
  palm: '#23473B',
  night: '#10071F',
  ecru: '#3A2D45',
  scrim: '#12082299',
};

/**
 * Sur une bande `night`, sombre dans les deux modes, le texte devient blanc
 * et l'action devient mangue. Appliqué par `NightSurface`.
 */
export const nightSurfaceColors = {
  ink: '#FFFFFF',
  inkMuted: '#D9CBE8',
  paper: '#24133F',
  line: '#5A4480',
  accent: '#FFC23C',
  onAccent: '#24133F',
  action: '#FFC23C',
  onAction: '#24133F',
} as const satisfies Partial<ThemeColors>;

/** Couleurs du logo d'origine et des illustrations. Identiques de jour et de nuit. */
export const brandColors = {
  violet: '#8064C3',
  violetDeep: '#5B3FA3',
  lilac: '#9A8FDB',
  orchid: '#DE9BC8',
  sky: '#ACCFF3',
  rose: '#FFB2C0',
  roseDrop: '#F7B2C0',
  roseDot: '#FCBFC9',
  mango: '#FFC23C',
  ink: '#24133F',
  white: '#FFFFFF',
} as const;

/** Couleurs propres aux dessins : peaux, cheveux, tissus. Identiques de jour et de nuit. */
export const illustrationColors = {
  ...brandColors,
  hair: '#1B0F22',
  skinWarm: '#8A4B2C',
  skinWarmShade: '#6F3920',
  skinDeep: '#5E3222',
  skinDeepShade: '#482418',
  skinCopper: '#A5633B',
  skinCopperShade: '#874C2A',
  skinBrown: '#73402A',
  hairLight: '#33203D',
  braid: '#5A4070',
  indigo: '#2F4DA0',
  terracotta: '#E2582B',
  forest: '#2C5A4B',
} as const;

/** Fonds possibles d'une bande pleine largeur. */
export type BandColor =
  | 'paper'
  | 'linen'
  | 'rose'
  | 'sky'
  | 'orchid'
  | 'mango'
  | 'lilac'
  | 'palm'
  | 'night';

/** Échelle `mood_score` de l'API : 1 = très lourd, 5 = très léger. */
export type MoodScore = 1 | 2 | 3 | 4 | 5;

/** Fond de l'écran selon l'humeur. Aucune humeur n'est rouge. */
export const moodBands: Record<MoodScore, BandColor> = {
  1: 'lilac',
  2: 'lilac',
  3: 'sky',
  4: 'rose',
  5: 'mango',
};

/** Fond et trait d'une journée tissée dans le carnet. */
export const moodWeave: Record<MoodScore, { background: string; stroke: string }> = {
  1: { background: brandColors.violetDeep, stroke: brandColors.orchid },
  2: { background: brandColors.lilac, stroke: brandColors.ink },
  3: { background: brandColors.sky, stroke: brandColors.violetDeep },
  4: { background: brandColors.rose, stroke: brandColors.violetDeep },
  5: { background: brandColors.mango, stroke: brandColors.ink },
};
