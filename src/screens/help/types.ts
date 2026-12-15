/** Numéro d'urgence vérifié pour le pays de la personne. */
export interface EmergencyContact {
  label: string;
  number: string;
}

/**
 * État d'une alerte.
 * `unconfirmed` : le réseau a coupé, on ne sait pas si elle est partie.
 * `unavailable` : le serveur a répondu que personne n'est disponible.
 */
export type AlertState = 'sending' | 'waiting' | 'acknowledged' | 'unavailable' | 'unconfirmed';

/** Relances automatiques du serveur avant qu'il s'arrête. */
export const MAX_ESCALATIONS = 2;
