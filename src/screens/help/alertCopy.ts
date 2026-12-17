import type { AlertState } from './types';

/** Une alerte n'est dite « reçue » que si le serveur l'a confirmé. */
export const alertBadges: Record<AlertState, string> = {
  sending: 'Pas encore confirmée',
  waiting: 'Alerte reçue',
  acknowledged: 'Alerte prise en charge',
  unavailable: 'Personne de disponible',
  unconfirmed: 'Envoi non confirmé',
};

interface AlertDetails {
  person: string;
  escalations: number;
  canWrite: boolean;
  late: boolean;
}

/** Chaque phrase correspond à ce que le serveur fait vraiment. Aucun délai n'est promis. */
export function alertCopy(
  state: AlertState,
  { person, escalations, canWrite, late }: AlertDetails,
): { title: string; text: string } {
  switch (state) {
    case 'sending':
      return {
        title: 'On envoie l’alerte.',
        text: 'Gardez cette page ouverte jusqu’à la confirmation.',
      };
    case 'waiting':
      return {
        title: 'Amani a reçu votre alerte.',
        text:
          escalations === 0
            ? `Message envoyé à ${person}. Pas encore de réponse.${
                late ? '' : ' Sans réponse, nous cherchons quelqu’un d’autre.'
              }`
            : `Une autre personne a été prévenue : ${person}. Pas encore de réponse.`,
      };
    case 'acknowledged':
      return {
        title: `${person} a répondu.`,
        text: `Votre alerte est prise en charge. Cette personne peut vous écrire ou vous appeler.${
          canWrite ? ' Vous pouvez aussi écrire, même un seul mot.' : ''
        }`,
      };
    case 'unavailable':
      return {
        title: 'Personne n’est libre à cette minute.',
        text: 'Ce n’est pas de votre faute. Appelez, ou tournez-vous vers quelqu’un en qui vous avez confiance.',
      };
    case 'unconfirmed':
      return {
        title: 'Nous ne savons pas si l’alerte est partie.',
        text: 'Amani n’a pas confirmé l’avoir reçue. Appelez si c’est urgent, ou réessayez : prévenir deux fois n’est pas un problème.',
      };
  }
}

export const countdownLabel = (seconds: number): string =>
  `Envoi dans ${seconds} seconde${seconds > 1 ? 's' : ''}`;
