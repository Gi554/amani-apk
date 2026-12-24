/** Noms de secours quand le profil n'a pas pu être lu : on salue alors sans nom. */
const placeholders = ['', 'Bonjour', 'Patient'];

/** De 18 h à 5 h, l'accueil dit bonsoir et la lune remplace le soleil. */
export const isEvening = (now: Date): boolean => now.getHours() >= 18 || now.getHours() < 5;

/** « Bonjour Adé. » ou « Bonsoir. » En janvier, pendant l'édition 2027 : « Bonne année, Adé. » */
export const greeting = (now: Date, displayName: string, newYear = false): string => {
  const name = displayName.trim();
  const known = !placeholders.includes(name);
  if (newYear) return known ? `Bonne année, ${name}.` : 'Bonne année.';
  const hello = isEvening(now) ? 'Bonsoir' : 'Bonjour';
  return known ? `${hello} ${name}.` : `${hello}.`;
};
