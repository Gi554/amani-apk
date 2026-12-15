import type { JournalDay } from './types';

export interface SleepObservation {
  afterGoodNight: string;
  afterBadNight: string;
  days: number;
}

const MIN_DAYS = 3;
const MIN_GAP = 0.5;
const average = (days: readonly JournalDay[]) =>
  days.reduce((sum, { anxiety }) => sum + anxiety, 0) / days.length;
const toText = (value: number) => value.toFixed(1).replace('.', ',');

/**
 * Tension moyenne après une bonne nuit et après une mauvaise. `null` tant qu'il y a trop peu de
 * jours ou un écart trop faible : on n'affirme rien que les données ne montrent pas.
 */
export function observeSleep(entries: readonly JournalDay[]): SleepObservation | null {
  const good = entries.filter(({ sleep }) => sleep >= 4);
  const bad = entries.filter(({ sleep }) => sleep <= 2);
  if (good.length < MIN_DAYS || bad.length < MIN_DAYS) return null;
  const afterGoodNight = average(good);
  const afterBadNight = average(bad);
  if (afterBadNight - afterGoodNight < MIN_GAP) return null;
  return {
    afterGoodNight: toText(afterGoodNight),
    afterBadNight: toText(afterBadNight),
    days: good.length + bad.length,
  };
}
