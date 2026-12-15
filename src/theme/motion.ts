/** Durées en millisecondes. Couper les mouvements décoratifs si l'utilisateur réduit les animations. */
export const durations = {
  press: 180,
  toggle: 300,
  sheet: 360,
  enter: 420,
  /** Décalage entre deux bandes à l'entrée d'un écran. */
  stagger: 50,
  /** Respiration guidée : l'expiration est plus longue que l'inspiration. */
  breatheIn: 4000,
  breatheOut: 6000,
  /** Ouverture : le logo se dessine, puis ses détails et ses ondes apparaissent. */
  logo: {
    strokes: [
      { delay: 150, duration: 1100 },
      { delay: 950, duration: 500 },
      { delay: 1300, duration: 600 },
    ],
    details: { delay: 1800, duration: 400 },
    waves: { delay: 2000, duration: 600 },
  },
} as const;

/** Points de contrôle pour `Easing.bezier(...easings.soft)`. */
export const easings = {
  soft: [0.3, 0, 0.1, 1],
  spring: [0.2, 1.3, 0.4, 1],
} as const;

/** Glissement vertical à l'entrée d'un écran, en dp. */
export const enterOffset = 16;
