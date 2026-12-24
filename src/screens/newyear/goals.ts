/** Objectifs doux de 2027. La clé est ce qui s'enregistre, jamais le texte affiché. */
export const goals = [
  { key: 'breathe', title: 'Souffler un peu', detail: 'Deux minutes quand ça déborde' },
  { key: 'checkIn', title: 'Dire comment je vais', detail: 'Un trait par semaine' },
  { key: 'write', title: 'Écrire ce que je garde pour moi', detail: 'Dans un carnet privé' },
  { key: 'talk', title: 'Trouver quelqu’un à qui parler', detail: 'À mon rythme' },
  { key: 'group', title: 'Rencontrer d’autres personnes', detail: 'Dans un groupe de parole' },
] as const;

export type GoalKey = (typeof goals)[number]['key'];

/** Au-delà, un objectif devient une charge. */
export const MAX_GOALS = 3;

/** Ajoute ou retire un objectif. Au maximum atteint, un ajout ne change rien. */
export const toggleGoal = (selected: readonly GoalKey[], key: GoalKey): readonly GoalKey[] => {
  if (selected.includes(key)) return selected.filter((item) => item !== key);
  return selected.length < MAX_GOALS ? [...selected, key] : selected;
};
