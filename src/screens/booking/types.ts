export type ConsultationMode = 'VIDEO' | 'AUDIO' | 'CHAT';
export type PaymentNetwork = 'mtn' | 'moov' | 'celtiis_bj';

/** Créneau libre, dates ISO du serveur. */
export interface BookingSlot {
  id: number;
  start: string;
  end: string;
}

export interface Consultation {
  id: number;
  /** Statut du serveur : `REQUESTED`, `CONFIRMED`, `CANCELLED`... */
  status: string;
  mode: string;
  date: string | null;
  minutes: number | null;
  paymentRequired: boolean;
  professionalName?: string;
  photoUrl?: string | null;
}
