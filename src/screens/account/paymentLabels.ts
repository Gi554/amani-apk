import { frenchDate, type IconName, type SummaryItem } from '../../components';

/** Ligne de `me/payments/`. */
export interface PaymentRecord {
  id: number;
  /** `CONSULTATION` ou `CHAT_UNLOCK`. */
  purpose: string;
  /** `PENDING`, `SUCCESS`, `FAILED`, `REFUNDED`, `CREDITED`. */
  status: string;
  reference: string;
  amount: string;
  currency: string | null;
  professionalName: string | null;
  /** Date ISO du paiement, ou de sa création. */
  date: string;
}

const statuses: Partial<Record<string, string>> = {
  PENDING: 'En attente',
  SUCCESS: 'Payé',
  FAILED: 'Refusé',
  REFUNDED: 'Remboursé',
  CREDITED: 'Transformé en avoir',
};
/** Ces états ne disent pas si l'argent est parti : l'écran demande de ne pas payer à nouveau. */
export const isUnsettled = (status: string): boolean =>
  status === 'PENDING' || !(status in statuses);

const purposes: Partial<Record<string, string>> = {
  CONSULTATION: 'Séance',
  CHAT_UNLOCK: 'Messagerie',
};

export const statusLabel = (status: string): string => statuses[status] ?? 'À vérifier';
const icons: Partial<Record<string, IconName>> = {
  PENDING: 'bell',
  SUCCESS: 'check',
  FAILED: 'close',
  REFUNDED: 'back',
  CREDITED: 'heart',
};
export const statusIcon = (status: string): IconName => icons[status] ?? 'alert';
export const paymentDay = (iso: string): string =>
  frenchDate(new Date(iso), { day: 'numeric', month: 'long', year: 'numeric' });

/** Un paiement en attente ou refusé n'a pas de reçu. */
export const hasReceipt = ({ status }: PaymentRecord): boolean =>
  status === 'SUCCESS' || status === 'REFUNDED' || status === 'CREDITED';

/**
 * Lignes d'un paiement, identiques à l'écran et dans le fichier exporté.
 * En version discrète, ni la nature du service ni la personne consultée n'apparaissent.
 */
export function paymentLines(payment: PaymentRecord, discreet = false): SummaryItem[] {
  const { status, currency, date, purpose, professionalName, reference } = payment;
  return [
    { label: 'État', value: statusLabel(status) },
    ...(currency ? [] : [{ label: 'Devise', value: 'Non précisée' }]),
    { label: 'Date', value: paymentDay(date) },
    { label: 'Objet', value: discreet ? 'Service numérique' : (purposes[purpose] ?? 'Service') },
    ...(professionalName && !discreet ? [{ label: 'Avec', value: professionalName }] : []),
    { label: 'Référence', value: reference },
  ];
}
