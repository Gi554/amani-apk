/** « 1 020 », avec une espace insécable. */
export const formatCount = (value: number): string =>
  String(Math.max(0, Math.floor(value))).replace(/\B(?=(\d{3})+$)/g, '\u00a0');

/** « 1 cauri », « 480 cauris ». */
export const cowries = (value: number): string =>
  `${formatCount(value)}\u00a0${value >= 2 ? 'cauris' : 'cauri'}`;

/** Part remplie d'une barre, de 0 à 1, même si le serveur envoie plus que la cible. */
export const share = (value: number, target: number): number =>
  target > 0 ? Math.min(1, Math.max(0, value / target)) : 0;

export const missing = (balance: number, price: number): number => Math.max(0, price - balance);

/** Ce qu'il reste à gagner avant la séance offerte. */
export const sessionProgress = (balance: number, price: number): string => {
  const left = missing(balance, price);
  return left > 0 ? `Encore ${cowries(left)} pour une séance spirituelle offerte` : 'Votre séance spirituelle est à portée de main';
};
