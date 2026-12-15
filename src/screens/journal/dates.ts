import { frenchDate } from '../../components';

/** Les dates du journal sont des jours locaux, au format `AAAA-MM-JJ`. */
const parse = (date: string): Date => {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const format = (date: Date): string =>
  [
    String(date.getFullYear()),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');

export const addDays = (date: string, days: number): string => {
  const next = parse(date);
  next.setDate(next.getDate() + days);
  return format(next);
};

/** Lundi de la semaine qui contient ce jour. */
export const mondayOf = (date: string): string =>
  addDays(date, -((parse(date).getDay() + 6) % 7));

/** « mardi 15 décembre » */
export const longDate = (date: string): string =>
  frenchDate(parse(date), { weekday: 'long', day: 'numeric', month: 'long' });

/** « 14 déc. » */
export const shortDate = (date: string): string =>
  frenchDate(parse(date), { day: 'numeric', month: 'short' });
