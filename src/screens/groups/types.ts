/** Groupe où un spécialiste a invité la personne. */
export interface InvitedGroup {
  groupId: number;
  conversationId: string;
  name: string;
}

/** Réponse de `support-groups/{id}/`. */
export interface SupportGroup {
  id: number;
  title: string;
  /** Texte libre du spécialiste, par exemple « Jeudi à 18 h ». */
  schedule: string;
  languages: string;
  members: number;
  capacity: number;
  live: boolean;
}
