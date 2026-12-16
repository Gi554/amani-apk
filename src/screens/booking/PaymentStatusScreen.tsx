import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  ClockIllustration,
  LoadingMark,
  PurseIllustration,
  Screen,
} from '../../components';
import { spacing } from '../../theme';

export type PaymentStatus =
  /** Lecture de l'état en cours. */
  | 'checking'
  | 'paid'
  /** Un paiement précédent attend encore une réponse. */
  | 'waiting'
  /** Impossible de savoir si l'argent est parti. */
  | 'unknown'
  /** La demande n'a pas été acceptée : rien n'a été lancé. */
  | 'refused'
  | 'unavailable'
  | 'changed'
  | 'failed';

const contents: Record<
  Exclude<PaymentStatus, 'checking'>,
  { title: string; text: string; retry?: string }
> = {
  paid: { title: 'C’est réglé.', text: 'Le paiement est confirmé dans votre agenda.' },
  waiting: {
    title: 'Un paiement est déjà en attente',
    text: 'Ne payez pas une deuxième fois. Vous pouvez vérifier le résultat ici ou revenir plus tard.',
    retry: 'Vérifier le paiement',
  },
  unknown: {
    title: 'Paiement non confirmé',
    text: 'Ne payez pas une deuxième fois. Consultez vos paiements ou vérifiez à nouveau dans quelques minutes.',
    retry: 'Vérifier à nouveau',
  },
  refused: {
    title: 'La demande n’a pas été acceptée',
    text: 'Aucun paiement n’a été lancé.',
    retry: 'Réessayer',
  },
  unavailable: {
    title: 'Impossible de vérifier le paiement',
    text: 'Vérifiez votre connexion, puis réessayez.',
    retry: 'Réessayer',
  },
  changed: {
    title: 'Le rendez-vous a changé',
    text: 'Aucune demande de paiement n’a été envoyée.',
  },
  failed: {
    title: 'Le paiement a été refusé',
    text: 'Vérifiez votre historique avant de réessayer.',
  },
};

export interface PaymentStatusScreenProps {
  status: PaymentStatus;
  /** Relit l'état. Ne relance jamais un paiement. */
  onRetry?: () => void;
  onAgenda: () => void;
  busy?: boolean;
}

/** Tout ce qui peut arriver autour d'un paiement, sauf le formulaire et l'attente du code. */
export function PaymentStatusScreen({
  status,
  onRetry,
  onAgenda,
  busy = false,
}: PaymentStatusScreenProps) {
  const content = status === 'checking' ? null : contents[status];
  const paid = status === 'paid';
  return (
    <Screen>
      <Band color={paid ? 'mango' : 'lavender'} top grow>
        <View style={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center' }}>
          {paid ? <PurseIllustration width={280} /> : <ClockIllustration width={220} time={null} />}
        </View>
      </Band>
      <Band bottom>
        {content ? (
          <>
            <AmaniText variant="title" accessibilityLiveRegion="polite">
              {content.title}
            </AmaniText>
            <AmaniText
              variant="reading"
              style={{ marginTop: spacing.xs, marginBottom: spacing.lg }}
            >
              {content.text}
            </AmaniText>
            {content.retry && onRetry ? (
              <Button
                label={content.retry}
                onPress={onRetry}
                loading={busy}
                style={{ marginBottom: spacing.sm }}
              />
            ) : null}
          </>
        ) : (
          <LoadingMark label="Vérification du paiement" />
        )}
        <Button
          label={paid ? 'Voir mon agenda' : 'Retour à l’agenda'}
          variant={content?.retry && onRetry ? 'outline' : 'primary'}
          onPress={onAgenda}
          disabled={busy}
        />
      </Band>
    </Screen>
  );
}
