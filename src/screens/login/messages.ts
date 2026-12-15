/** Motifs de `PatientLoginError`. Toute autre valeur donne un message général. */
export type LoginErrorReason =
  | 'missing-fields'
  | 'invalid-credentials'
  | 'access-denied'
  | 'rate-limited'
  | 'unavailable'
  | 'unexpected-response';

const messages: Partial<Record<string, string>> = {
  'missing-fields': 'Remplissez l’e-mail et le mot de passe.',
  'invalid-credentials': 'L’e-mail ou le mot de passe ne correspond pas.',
  'access-denied': 'Ce compte ne peut pas se connecter ici. Contactez l’équipe Amani.',
  'rate-limited': 'Plusieurs essais de suite. Attendez une minute, puis réessayez.',
  unavailable: 'Connexion impossible pour le moment. Vérifiez votre réseau, puis réessayez.',
};

export const loginErrorMessage = (reason: string): string =>
  messages[reason] ?? 'Quelque chose n’a pas marché de notre côté. Réessayez dans un instant.';
