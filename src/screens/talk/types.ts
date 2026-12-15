export interface ConversationSummary {
  id: string;
  name: string;
  photoUrl: string | null;
  unread: number;
  /** Dernier message, si le service le fournit. */
  preview?: string;
}

export interface ChatMessage {
  id: string;
  /** `TEXT`, `AUDIO`, `IMAGE`, `FILE`, `VIDEO`, `CALL`... */
  type: string;
  content: string;
  /** Envoyé par la personne connectée. */
  mine: boolean;
  /** Dans un groupe : nom affiché de l'auteur. */
  authorName?: string;
  /** Date ISO. */
  date: string;
  read: boolean;
}

/** Réponse de `chat-quota/`. */
export interface ChatQuota {
  limit: number;
  remaining: number;
  unlocked: boolean;
}
