/** Date en français, avec « 1er » pour le premier du mois. */
export const frenchDate = (date: Date, options: Intl.DateTimeFormatOptions): string => {
  const text = date.toLocaleDateString('fr-FR', options);
  return options.day === 'numeric' && date.getDate() === 1
    ? text.replace(/(^|\s)1(?=\s)/, '$11er')
    : text;
};

/** Heure en français : « 14 h 30 », et « 9 h 05 » plutôt que « 09:05 ». */
export const frenchTime = (date: Date): string =>
  `${date.getHours()} h ${String(date.getMinutes()).padStart(2, '0')}`;
