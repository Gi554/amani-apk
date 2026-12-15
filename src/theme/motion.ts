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
} as const;

/** Points de contrôle pour `Easing.bezier(...easings.soft)`. */
export const easings = {
  soft: [0.3, 0, 0.1, 1],
  spring: [0.2, 1.3, 0.4, 1],
} as const;

/** Glissement vertical à l'entrée d'un écran, en dp. */
export const enterOffset = 16;
