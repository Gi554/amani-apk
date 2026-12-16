/** Noms de secours quand le profil n'a pas pu être lu : on salue alors sans nom. */
const placeholders = ['', 'Bonjour', 'Patient'];

/** De 18 h à 5 h, l'accueil dit bonsoir et la lune remplace le soleil. */
export const isEvening = (now: Date): boolean => now.getHours() >= 18 || now.getHours() < 5;

/** « Bonjour Adé. » ou « Bonsoir. » */
export const greeting = (now: Date, displayName: string): string => {
  const name = displayName.trim();
  const hello = isEvening(now) ? 'Bonsoir' : 'Bonjour';
  return placeholders.includes(name) ? `${hello}.` : `${hello} ${name}.`;
};
