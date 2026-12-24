import { useEffect, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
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
import { spacing } from '../../theme';
import { AlertBadge } from './AlertBadge';
import { alertCopy } from './alertCopy';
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
  /**
   * L'alerte est reçue, mais son suivi ne répond plus : une prise en charge peut ne pas s'afficher.
   * Sans effet sur les autres états.
   */
  followLost?: boolean;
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

export function AlertStatusScreen({
  state,
  name,
  photoUrl = null,
  escalations = 0,
  sentAt,
  earlier = false,
  followLost = false,
  contacts,
  onCall,
  onRetry,
  onGrounding,
  onMessage,
  onClose,
}: AlertStatusScreenProps) {
  const { height, fontScale } = useWindowDimensions();
  /** Petit écran ou texte agrandi : l'état et les appels passent avant le dessin. */
  const short = height / fontScale < 700;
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
  const { title, text } = alertCopy(state, {
    person,
    escalations,
    canWrite: Boolean(onMessage),
    late,
  });
  const calls = <EmergencyCalls contacts={contacts} onCall={onCall} />;

  return (
    <Screen plain animated={false}>
      <Band top grow>
        <View
          style={{
            flexGrow: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: short ? 0 : spacing.lg,
            paddingBottom: short ? spacing.md : spacing.lg,
          }}
        >
          {state === 'acknowledged' ? (
            <PersonPhoto name={person} uri={photoUrl} size={short ? 96 : 180} />
          ) : state === 'unavailable' || state === 'unconfirmed' ? (
            // Sur un petit écran, l'appel d'urgence compte plus que le dessin.
            short ? null : <StoolIllustration />
          ) : (
            <LoadingMark
              label={state === 'sending' ? 'Envoi en cours' : 'En attente d’une réponse'}
              width={short ? 96 : 180}
            />
          )}
        </View>
        <View accessibilityLiveRegion="assertive">
          <AlertBadge state={state} />
          <AmaniText variant="title">{title}</AmaniText>
          <AmaniText variant="reading" style={{ marginTop: spacing.xs }}>
            {text}
          </AmaniText>
        </View>
      </Band>
      <Band bottom style={{ gap: spacing.sm }}>
        {state === 'waiting' && followLost ? (
          <Notice message="La connexion a coupé. Votre alerte reste reçue, mais une réponse peut ne pas s’afficher ici." />
        ) : null}
        {exhausted ? (
          <Notice message="Pas encore de réponse. Si c’est grave, n’attendez pas." />
        ) : null}
        {earlier && (state === 'unavailable' || state === 'unconfirmed') ? (
          <Notice message="Votre première alerte a bien été reçue. Elle attend toujours une réponse." />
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
