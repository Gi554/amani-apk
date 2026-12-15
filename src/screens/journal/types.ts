import type { Voice } from '../../components';

/** Une journée du journal. Le serveur en garde une seule par jour. */
export interface JournalDay extends Voice {
  id: number;
  /** Jour local, `AAAA-MM-JJ`. */
  date: string;
  note: string;
  shared: boolean;
  emotions?: readonly string[];
  contextTags?: readonly string[];
}

export interface CheckInValues extends Voice {
  emotions: string[];
  contextTags: string[];
  note: string;
  shared: boolean;
}

export interface JournalPage {
  id: number;
  title: string;
  content: string;
  date: string;
  pinned: boolean;
}

/** Limites du serveur. */
export const NOTE_MAX_LENGTH = 2000;
export const PAGE_MAX_LENGTH = 5000;
export const PAGE_TITLE_MAX_LENGTH = 120;
