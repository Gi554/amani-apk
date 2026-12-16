import { capitalize, frenchDate, frenchTime } from '../../components';
import type { Consultation, ConsultationMode } from './types';

/** Jour local d'un instant, pour regrouper les créneaux. */
export const dayKey = (iso: string): string => {
  const date = new Date(iso);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
};

/** « jeu. 17 déc. » */
export const shortDay = (iso: string): string =>
  frenchDate(new Date(iso), { weekday: 'short', day: 'numeric', month: 'short' });

/** « jeudi 17 décembre » */
export const longDay = (iso: string): string =>
  frenchDate(new Date(iso), { weekday: 'long', day: 'numeric', month: 'long' });

/** « jeu. », « 17 » et « déc. », pour une feuille d'éphéméride. */
export const dayParts = (iso: string): { weekday: string; day: string; month: string } => {
  const date = new Date(iso);
  return {
    weekday: frenchDate(date, { weekday: 'short' }),
    day: date.getDate() === 1 ? '1er' : String(date.getDate()),
    month: frenchDate(date, { month: 'short' }),
  };
};

/** « 14 h 30 » */
export const hour = (iso: string): string => frenchTime(new Date(iso));

/** « Jeudi 17 décembre à 14 h 30 » */
export const moment = (iso: string): string => {
  return `${capitalize(longDay(iso))} à ${hour(iso)}`;
};

export const minutesBetween = (start: string, end: string): number =>
  Math.round((Date.parse(end) - Date.parse(start)) / 60000);

const modeLabels: Record<ConsultationMode, string> = {
  VIDEO: 'Vidéo',
  AUDIO: 'Audio',
  CHAT: 'Messagerie',
};
export const modeLabel = (mode: string): string =>
  mode in modeLabels ? modeLabels[mode as ConsultationMode] : 'Séance';

const statusLabels: Partial<Record<string, string>> = {
  REQUESTED: 'En attente de confirmation',
  SCHEDULED: 'En attente de confirmation',
  CONFIRMED: 'Confirmé',
  IN_PROGRESS: 'En cours',
  COMPLETED: 'Terminé',
  CANCELLED: 'Annulé',
  NO_SHOW: 'N’a pas eu lieu',
};
export const statusLabel = ({ status, paymentRequired }: Consultation): string => {
  const label = statusLabels[status] ?? 'À vérifier';
  return paymentRequired && isActive(status) ? `${label}, à régler` : label;
};

export const isActive = (status: string): boolean =>
  ['REQUESTED', 'SCHEDULED', 'CONFIRMED', 'IN_PROGRESS'].includes(status);
