/** Le serveur envoie un montant en texte, par exemple « 10000.00 ». Zéro ou vide : gratuit. */
export const isFree = (amount: string | null): boolean => !amount || Number(amount) === 0;

/** « 10 000 F CFA ». Les francs CFA n'ont pas de centimes. */
export function formatPrice(amount: string, currency: string | null): string {
  const value = Number(amount);
  if (!Number.isFinite(value)) return [amount, currency].filter(Boolean).join(' ');
  const cfa = !currency || currency === 'XOF' || currency === 'XAF';
  return `${group(value, cfa ? 0 : 2)} ${cfa ? 'F CFA' : currency}`;
}

/** Pour une trace de paiement : une devise absente reste absente, on ne la devine pas. */
export function formatRecordedPrice(amount: string, currency: string | null): string {
  const value = Number(amount);
  return currency || !Number.isFinite(value) ? formatPrice(amount, currency) : group(value, 2);
}

function group(value: number, decimals: number): string {
  const [whole = '0', cents] = value.toFixed(decimals).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${grouped}${cents && cents !== '00' ? `,${cents}` : ''}`;
}
