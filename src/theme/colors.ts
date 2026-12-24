/**
 * Source unique des couleurs d'Amani (design V6).
 * Pour changer une couleur dans toute l'app, modifier uniquement ce fichier.
 * Aucun code couleur ne doit apparaître dans les composants ou les écrans.
 *
 * Quatre teintes : violet pour agir, lavande pour les surfaces, mangue pour les gestes
 * et les jeux, rouge pour l'aide urgente uniquement.
 */

export interface ThemeColors {
  /** Texte principal, icônes et traits. */
  ink: string;
  /** Texte secondaire. À poser sur `paper` ou `lavender` uniquement. */
  inkMuted: string;
  /** Fond des écrans et des champs de saisie. */
  paper: string;
  /** Surface secondaire : en-têtes calmes, vignettes, bulles reçues. */
  lavender: string;
  /** Fond des jeux de la page Souffler. Adouci la nuit. */
  mango: string;
  /** Bande sombre, dans les deux modes. */
  night: string;
  /** Filets de séparation, décoratifs. */
  line: string;
  /** Contour de focus, trait de la voix et accent violet. */
  accent: string;
  onAccent: string;
  /** Bouton principal et éléments sélectionnés. */
  action: string;
  onAction: string;
  /** Réservé à l'aide urgente. Ne jamais l'utiliser pour une erreur ou une alerte courante. */
  help: string;
  onHelp: string;
  tabBar: string;
  /** Onglet ouvert, et le texte posé dessus. */
  tabSelected: string;
  onTabSelected: string;
  /** Voile derrière les feuilles et les dialogues. */
  scrim: string;
}

export const lightColors: ThemeColors = {
  ink: '#241F35',
  inkMuted: '#665F73',
  paper: '#FCFAF6',
  lavender: '#EDE8FF',
  mango: '#FFB441',
  night: '#241F35',
  line: '#E2DCEB',
  accent: '#5336C8',
  onAccent: '#FFFFFF',
  action: '#5336C8',
  onAction: '#FFFFFF',
  help: '#BA2538',
  onHelp: '#FFFFFF',
  tabBar: '#FCFAF6',
  tabSelected: '#EDE8FF',
  onTabSelected: '#5336C8',
  scrim: '#12082299',
};

export const darkColors: ThemeColors = {
  ink: '#F6F3FC',
  inkMuted: '#D2CBE2',
  paper: '#2F2850',
  lavender: '#403769',
  mango: '#403769',
  night: '#251F41',
  line: '#5A5085',
  accent: '#C0B4FF',
  onAccent: '#241F35',
  action: '#C0B4FF',
  onAction: '#241F35',
  help: '#FF8C98',
  onHelp: '#241F35',
  tabBar: '#251F41',
  tabSelected: '#4A4078',
  onTabSelected: '#C0B4FF',
  scrim: '#12082299',
};

/**
 * Sur une bande `night`, sombre dans les deux modes, le texte devient blanc
 * et l'action devient mangue. Appliqué par `NightSurface`.
 */
export const nightSurfaceColors = {
  ink: '#FFFFFF',
  inkMuted: '#CFC8DF',
  paper: '#241F35',
  line: '#4A4264',
  accent: '#FFB441',
  onAccent: '#241F35',
  action: '#FFB441',
  onAction: '#241F35',
} as const satisfies Partial<ThemeColors>;

/** Pendant un appel et dans la salle d'attente, l'action est blanche : plus calme que la mangue. */
export const callSurfaceColors = {
  ...nightSurfaceColors,
  action: '#FFFFFF',
} as const satisfies Partial<ThemeColors>;

/** Couleurs du logo d'origine. Ne pas les aligner sur le thème : le logo ne change pas. */
export const logoPalette = {
  violet: '#8064C3',
  lilac: '#9A8FDB',
  orchid: '#DE9BC8',
  sky: '#ACCFF3',
  rose: '#FFB2C0',
  roseDrop: '#F7B2C0',
  roseDot: '#FCBFC9',
  white: '#FFFFFF',
} as const;

/** Teintes fixes des gestes et des dessins. Identiques de jour et de nuit. */
export const brandColors = {
  violet: '#5336C8',
  violetDeep: '#3B2596',
  lilac: '#9C8BEA',
  orchid: '#C9BEF8',
  lavender: '#EDE8FF',
  mango: '#FFB441',
  ink: '#241F35',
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
  cheek: '#FF8F6B',
} as const;

/** Fonds réels d'une bande pleine largeur ou d'une vignette. */
export type SurfaceColor = 'paper' | 'lavender' | 'mango' | 'night';

/**
 * Couleurs acceptées par les composants.
 * `rose` et `sky` viennent de la V5 : acceptées le temps que `src/navigation` les remplace,
 * elles s'affichent comme la couleur neutre du composant.
 */
export type BandColor = SurfaceColor | 'rose' | 'sky';

export const surfaceOf = (color: BandColor, neutral: SurfaceColor = 'paper'): SurfaceColor =>
  color === 'rose' || color === 'sky' ? neutral : color;

/** Teintes des motifs de fond, toutes proches de la surface qui les porte. */
export interface PatternColors {
  /** Dessins au trait et points. */
  line: string;
  pale: string;
  shape: string;
  warm: string;
  /** Yeux et sourires des formes. */
  face: string;
}

export const patternColors: Record<'light' | 'dark', Record<'paper' | 'mango', PatternColors>> = {
  light: {
    paper: { line: '#E2DAF8', pale: '#F4F0FD', shape: '#EDE7FC', warm: '#FFF2D9', face: '#D6CAF4' },
    mango: { line: '#F3A02B', pale: '#FFC163', shape: '#FFC877', warm: '#FFD08A', face: '#E8952A' },
  },
  dark: {
    paper: { line: '#4A4076', pale: '#3A3160', shape: '#423869', warm: '#4B3F57', face: '#62558E' },
    mango: { line: '#554A86', pale: '#4A4078', shape: '#504582', warm: '#574968', face: '#6E619C' },
  },
};

/** Opacité des motifs. La messagerie, où l'on lit beaucoup, reçoit le fond le plus discret. */
export const patternStrength = { formes: 0.65, copains: 0.65, quotidien: 0.5 } as const;

/** Échelle `mood_score` de l'API : 1 = très lourd, 5 = très léger. */
export type MoodScore = 1 | 2 | 3 | 4 | 5;

/** Fond et trait d'une journée tissée dans le carnet. Aucune humeur n'est rouge. */
export const moodWeave: Record<MoodScore, { background: string; stroke: string }> = {
  1: { background: brandColors.ink, stroke: brandColors.orchid },
  2: { background: brandColors.violet, stroke: brandColors.lavender },
  3: { background: brandColors.lilac, stroke: brandColors.ink },
  4: { background: brandColors.lavender, stroke: brandColors.violet },
  5: { background: brandColors.mango, stroke: brandColors.ink },
};
