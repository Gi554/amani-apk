import { useEffect, useState } from 'react';
import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  LoadingMark,
  Notice,
  PersonPhoto,
  Screen,
  StoolIllustration,
  TextLink,
} from '../../components';
import { spacing, type BandColor } from '../../theme';
import { EmergencyCalls } from './EmergencyCalls';
import { MAX_ESCALATIONS, type AlertState, type EmergencyContact } from './types';

export interface AlertStatusScreenProps {
  state: AlertState;
  /** Personne prévenue, ou qui a répondu. Peut rester inconnue. */
  name: string | null;
  photoUrl?: string | null;
  /** Nombre de relances déjà faites par le serveur. */
  escalations?: number;
  /** Heure d'envoi, en millisecondes. Absente : l'attente compte depuis l'affichage. */
  sentAt?: number;
  /** Après l'échec d'une seconde alerte : la première attend toujours une réponse. */
  earlier?: boolean;
  contacts: readonly EmergencyContact[];
  onCall: (number: string) => void;
  /** Envoie une nouvelle alerte, après un échec, un état inconnu ou une longue attente. */
  onRetry: () => void;
  onGrounding: () => void;
  /**
   * Ouvre la conversation avec la personne qui a répondu. À ne pas fournir si l'envoi est bloqué
   * par le quota : personne ne doit tomber sur un paiement à ce moment-là.
   */
  onMessage?: () => void;
  onClose: () => void;
}

/**
 * Le serveur relance après deux minutes, mais son compteur ne bouge pas s'il ne trouve personne.
 * Passé ce délai, les appels d'urgence passent devant sans attendre le compteur.
 */
const LONG_WAIT = 180_000;

const bands: Record<AlertState, BandColor> = {
  sending: 'lilac',
  waiting: 'lilac',
  acknowledged: 'rose',
  unavailable: 'sky',
  unconfirmed: 'orchid',
};

/** Chaque phrase correspond à ce que le serveur fait vraiment. Rien n'est promis de plus. */
export function AlertStatusScreen({
  state,
  name,
  photoUrl = null,
  escalations = 0,
  sentAt,
  earlier = false,
  contacts,
  onCall,
  onRetry,
  onGrounding,
  onMessage,
  onClose,
}: AlertStatusScreenProps) {
  const [late, setLate] = useState(false);

  useEffect(() => {
    const left = LONG_WAIT - (sentAt === undefined ? 0 : Date.now() - sentAt);
    setLate(state === 'waiting' && left <= 0);
    if (state !== 'waiting' || left <= 0) return;
    const timer = setTimeout(() => setLate(true), left);
    return () => clearTimeout(timer);
  }, [state, sentAt]);

  const exhausted = state === 'waiting' && (late || escalations >= MAX_ESCALATIONS);
  const urgentFirst = state === 'unavailable' || state === 'unconfirmed' || exhausted;
  const person = name ?? 'Une personne d’Amani';
  const { title, text } = copy(state, person, escalations, Boolean(onMessage), late);
  const calls = <EmergencyCalls contacts={contacts} onCall={onCall} />;

  return (
    <Screen animated={false}>
      <Band color={bands[state]} top grow>
        <View
          style={{
            flexGrow: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: spacing.lg,
          }}
        >
          {state === 'acknowledged' ? (
            <PersonPhoto name={person} uri={photoUrl} size={180} />
          ) : state === 'unavailable' || state === 'unconfirmed' ? (
            <StoolIllustration />
          ) : (
            <LoadingMark
              label={state === 'sending' ? 'Envoi en cours' : 'En attente d’une réponse'}
              width={180}
            />
          )}
        </View>
        <View accessibilityLiveRegion="assertive">
          <AmaniText variant="title">{title}</AmaniText>
          <AmaniText variant="reading" style={{ marginTop: spacing.xs }}>
            {text}
          </AmaniText>
        </View>
      </Band>
      <Band bottom style={{ gap: spacing.sm }}>
        {exhausted ? (
          <Notice message="Pas encore de réponse. Si c’est grave, n’attendez pas." />
        ) : null}
        {earlier && (state === 'unavailable' || state === 'unconfirmed') ? (
          <Notice message="Votre première alerte est bien partie. Elle attend toujours une réponse." />
        ) : null}
        {urgentFirst ? calls : null}
        {state === 'acknowledged' && onMessage ? (
          <Button label="Lui écrire" onPress={onMessage} />
        ) : null}
        {state === 'unavailable' || state === 'unconfirmed' ? (
          <Button label="Réessayer avec Amani" onPress={onRetry} />
        ) : null}
        {exhausted ? (
          <Button label="Prévenir à nouveau" variant="outline" onPress={onRetry} />
        ) : null}
        {state === 'acknowledged' ? null : (
          <Button label="Rester avec moi" variant="outline" onPress={onGrounding} />
        )}
        {urgentFirst ? null : calls}
        {state === 'waiting' ? (
          <AmaniText variant="caption" color="inkMuted" align="center">
            Vous pouvez fermer l’application, l’alerte reste active.
          </AmaniText>
        ) : null}
        {state === 'sending' ? null : (
          <TextLink align="center" label="Fermer" onPress={onClose} />
        )}
      </Band>
    </Screen>
  );
}

function copy(
  state: AlertState,
  person: string,
  escalations: number,
  canWrite: boolean,
  late: boolean,
) {
  switch (state) {
    case 'sending':
      return { title: 'On envoie l’alerte.', text: 'Encore un instant.' };
    case 'waiting':
      return {
        title: 'L’alerte est partie.',
        text:
          escalations === 0
            ? `Message envoyé à ${person}.${
                late ? '' : ' Sans réponse en deux minutes, nous cherchons quelqu’un d’autre.'
              }`
            : `Une autre personne a été prévenue : ${person}.`,
      };
    case 'acknowledged':
      return {
        title: `${person} a répondu.`,
        text: `Vous allez recevoir un message ou un appel.${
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
        text: 'La connexion a coupé. Appelez si c’est urgent, ou réessayez : prévenir deux fois n’est pas un problème.',
      };
  }
}
