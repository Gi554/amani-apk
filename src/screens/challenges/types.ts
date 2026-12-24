import type { IconName } from '../../components';

/** Un défi. Le serveur compte les cauris, jamais le téléphone. */
export interface Challenge {
  id: string;
  title: string;
  /** Par exemple « Quand vous voulez ». Remplacé par « C'est fait » ensuite. */
  detail: string;
  icon: IconName;
  reward: number;
  done: boolean;
  /** Pour un défi en plusieurs fois, par exemple 2 sur 4. */
  steps?: { value: number; target: number };
}

/** Le défi que tout le monde relève ensemble. */
export interface SharedChallenge {
  /** Par exemple « Ensemble, 10 000 minutes de souffle. » */
  description: string;
  /** Gain de chaque personne si le défi est réussi. */
  reward: number;
  progress: number;
  target: number;
  /** Au pluriel, par exemple « minutes ». */
  unit: string;
}

/** Consultation avec un référent spirituel et un mois de messages, payés par PHLECH. `null` partout où elle n'est plus à gagner. */
export interface SessionOffer {
  price: number;
}

export interface Reward {
  id: string;
  title: string;
  detail: string;
  icon: IconName;
  price: number;
}
