/** Espacements en dp. */
export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  /** Marge latérale des bandes. */
  gutter: 24,
} as const;

/** Ce qui est rond se touche, ce qui est droit se lit : les bandes n'ont pas de rayon. */
export const radii = {
  band: 0,
  field: 18,
  bubble: 24,
  chip: 26,
  button: 32,
  sheet: 34,
  round: 999,
} as const;

export const borders = {
  /** Filet entre deux lignes. */
  line: 2,
  /** Contour d'un champ, d'une puce ou d'un bouton clair. */
  control: 2,
  focus: 3,
} as const;

export const sizes = {
  /** Cible tactile minimale. */
  touch: 48,
  button: 56,
  field: 56,
  row: 64,
  icon: 26,
  avatar: 56,
  tabBar: 84,
} as const;

/** Largeur de référence des maquettes et plus petite largeur prise en charge. */
export const breakpoints = { compact: 360, reference: 412, tablet: 600 } as const;
