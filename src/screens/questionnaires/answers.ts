const frequency = ['Jamais', 'Plusieurs jours', 'Plus de la moitié du temps', 'Presque tous les jours'];
const wellbeing = [
  'À aucun moment',
  'Rarement',
  'Moins de la moitié du temps',
  'Plus de la moitié du temps',
  'La plupart du temps',
  'Tout le temps',
];
const intensity = ['Pas du tout', 'Un peu', 'Beaucoup', 'Énormément'];

export interface AnswerOption {
  score: number;
  label: string;
}

/**
 * Le serveur ne fournit que les bornes d'une réponse. Mêmes libellés et même règle que l'app web :
 * fréquence pour PHQ et GAD, bien-être de 0 à 5, sinon intensité de 0 à 3.
 */
export function answerOptions(slug: string, title: string, min: number, max: number): AnswerOption[] {
  const name = `${slug} ${title}`.toLowerCase();
  const labels =
    min === 0 && max === 5
      ? wellbeing
      : min === 0 && max === 3
        ? /phq|gad/.test(name)
          ? frequency
          : intensity
        : null;
  return Array.from({ length: max - min + 1 }, (_, index) => ({
    score: min + index,
    label: labels?.[index] ?? String(min + index),
  }));
}
