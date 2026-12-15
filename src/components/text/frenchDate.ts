/** Date en français, avec « 1er » pour le premier du mois. */
export const frenchDate = (date: Date, options: Intl.DateTimeFormatOptions): string => {
  const text = date.toLocaleDateString('fr-FR', options);
  return options.day === 'numeric' && date.getDate() === 1
    ? text.replace(/(^|\s)1(?=\s)/, '$11er')
    : text;
};
