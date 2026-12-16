export type DayMoment = 'morning' | 'afternoon' | 'evening';
export const dayMoment = (iso: string): DayMoment => {
  const hours = new Date(iso).getHours();
  return hours < 12 ? 'morning' : hours < 18 ? 'afternoon' : 'evening';
};

/** Créneau le plus proche d'un instant, avant ou après. */
export const nearestSlot = <T extends { start: string }>(
  slots: readonly T[],
  iso: string,
): T | undefined => {
  const gap = ({ start }: T) => Math.abs(Date.parse(start) - Date.parse(iso));
  return slots.reduce<T | undefined>(
    (best, slot) => (best && gap(best) <= gap(slot) ? best : slot),
    undefined,
  );
};
