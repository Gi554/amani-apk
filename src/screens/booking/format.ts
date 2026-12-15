import { capitalize } from '../../components';
import type { Consultation, ConsultationMode } from './types';

/** Jour local d'un instant, pour regrouper les créneaux. */
export const dayKey = (iso: string): string => {
  const date = new Date(iso);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
};

/** « jeu. 17 déc. » */
export const shortDay = (iso: string): string =>
  new Date(iso).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });

/** « 14 h 30 » */
export const hour = (iso: string): string => {
  const date = new Date(iso);
  return `${date.getHours()} h ${String(date.getMinutes()).padStart(2, '0')}`;
};

/** « Jeudi 17 décembre à 14 h 30 » */
export const moment = (iso: string): string => {
  const day = new Date(iso)
    .toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
    .replace(/ 1 /, ' 1er ');
  return `${capitalize(day)} à ${hour(iso)}`;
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
