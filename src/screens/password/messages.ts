/** Motifs d'échec du service de récupération. Toute autre valeur donne un message général. */
export type PasswordErrorReason =
  | 'missing-email'
  | 'invalid-code'
  | 'invalid-password'
  | 'reset-rejected'
  | 'rate-limited'
  | 'reset-unavailable';

const messages: Partial<Record<string, string>> = {
  'missing-email': 'Indiquez votre e-mail.',
  'reset-rejected': 'Le code a expiré ou ne correspond pas, ou ce mot de passe est trop simple.',
  'rate-limited': 'Plusieurs essais de suite. Attendez une minute, puis réessayez.',
  'reset-unavailable': 'Service indisponible pour le moment. Vérifiez votre réseau, puis réessayez.',
};

export const passwordErrorMessage = (reason: string): string =>
  messages[reason] ?? 'Quelque chose n’a pas marché de notre côté. Réessayez dans un instant.';
