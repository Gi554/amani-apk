import type { Challenge } from './types';

export type ChallengeText = Pick<Challenge, 'title' | 'detail' | 'icon'> & {
  period: 'day' | 'ongoing';
};

/**
 * Textes des défis proposés. Le serveur envoie la clé, le gain et l'avancement.
 * Aucun ne dépend de l'humeur, d'une réponse à un questionnaire ou d'une demande d'aide,
 * et aucun ne demande des jours d'affilée.
 */
export const challengeCatalog = {
  voice: { period: 'day', title: 'Dessiner ma voix du jour', detail: 'Lourde ou légère, elle compte pareil', icon: 'today' },
  breathe: { period: 'day', title: 'Souffler deux minutes', detail: 'Quand vous voulez', icon: 'breathe' },
  write: { period: 'day', title: 'Écrire trois lignes', detail: 'Personne ne les lira', icon: 'pen' },
  untangle: { period: 'day', title: 'Démêler un nœud', detail: 'Du bout du doigt', icon: 'heart' },
  strings: { period: 'day', title: 'Pincer quelques cordes', detail: 'Même faux, c’est joli', icon: 'speaker' },
  read: { period: 'day', title: 'Lire ou écouter une ressource', detail: 'Celle qui vous parle', icon: 'play' },
  avatar: { period: 'ongoing', title: 'Choisir mon avatar', detail: 'Un dessin, jamais votre photo', icon: 'person' },
  fourVoices: { period: 'ongoing', title: 'Dessiner quatre voix', detail: 'Les jours que vous voulez', icon: 'journal' },
  group: { period: 'ongoing', title: 'Venir à un groupe de parole', detail: 'Écouter suffit', icon: 'group' },
  goals: { period: 'ongoing', title: 'Choisir mes objectifs 2027', detail: 'À changer quand vous voulez', icon: 'check' },
} as const satisfies Record<string, ChallengeText>;

export type ChallengeKey = keyof typeof challengeCatalog;
