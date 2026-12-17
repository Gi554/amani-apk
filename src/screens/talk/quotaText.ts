import type { ChatQuota } from './types';

/** Les nombres viennent toujours du serveur. */
export function quotaText({ limit, remaining }: ChatQuota): string {
  const plural = (count: number) => (count > 1 ? 's' : '');
  if (remaining > 0) {
    return `Encore ${remaining} message${plural(remaining)} gratuit${plural(remaining)} sur ${limit}. Un appel compte pour un.`;
  }
  if (limit <= 0) return 'Cette conversation ne comprend pas de message gratuit.';
  return limit === 1
    ? 'Votre message gratuit est utilisé.'
    : `Vos ${limit} messages gratuits sont utilisés.`;
}
