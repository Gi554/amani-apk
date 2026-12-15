import type { MoodScore } from '../../theme';
import type { Voice } from './voicePath';

const moodWords: Record<MoodScore, string> = {
  1: 'très lourd',
  2: 'lourd',
  3: 'entre deux',
  4: 'léger',
  5: 'très léger',
};
const energyWords: Record<MoodScore, string> = {
  1: 'à plat',
  2: 'au ralenti',
  3: 'posé',
  4: 'éveillé',
  5: 'plein d’élan',
};

/** « lourd, au ralenti ». Décrit sans juger, et remplace le dessin pour le lecteur d'écran. */
export const describeVoice = ({ mood, energy }: Pick<Voice, 'mood' | 'energy'>): string =>
  `${moodWords[mood]}, ${energyWords[energy]}`;

export const capitalize = (text: string): string =>
  text.charAt(0).toLocaleUpperCase('fr') + text.slice(1);
