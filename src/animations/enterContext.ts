import { createContext } from 'react';

/** Ordre d'arrivée des bandes d'un écran. */
export interface EnterSequence {
  /** Rang de la bande qui se monte, ou `null` si elle arrive après l'ouverture de l'écran. */
  next: () => number | null;
}

/** Au-delà, une bande vient d'un chargement ou d'un défilement : elle s'affiche sans mouvement. */
const OPENING = 250;

export function createEnterSequence(now: () => number = Date.now): EnterSequence {
  const openedAt = now();
  let rank = 0;
  return {
    next: () => {
      if (now() - openedAt > OPENING) return null;
      rank += 1;
      return rank - 1;
    },
  };
}

/** Sans écran autour, ou si l'écran le refuse : aucune animation. */
export const EnterContext = createContext<EnterSequence | null>(null);
