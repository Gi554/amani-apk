import { useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  ClockIllustration,
  LoadingMark,
  PurseIllustration,
  Screen,
  TextLink,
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
  { title: string; text: string; retry?: string; history?: boolean }
> = {
  paid: { title: 'C’est réglé.', text: 'Le paiement est confirmé dans votre agenda.' },
  waiting: {
    title: 'Un paiement est déjà en attente',
    text: 'Ne payez pas une deuxième fois. Vous pouvez vérifier le résultat ici ou revenir plus tard.',
    retry: 'Vérifier le paiement',
    history: true,
  },
  unknown: {
    title: 'Paiement non confirmé',
    text: 'Ne payez pas une deuxième fois. Regardez vos paiements ou vérifiez à nouveau plus tard.',
    retry: 'Vérifier à nouveau',
    history: true,
  },
  refused: {
    title: 'La demande n’a pas été acceptée',
    text: 'Aucun paiement n’a été lancé.',
    retry: 'Réessayer',
  },
  unavailable: {
    title: 'Impossible de vérifier le paiement',
    text: 'Vérifiez votre connexion. Aucun paiement ne sera lancé par cette vérification.',
    retry: 'Vérifier à nouveau',
    history: true,
  },
  changed: {
    title: 'Le rendez-vous a changé',
    text: 'Aucune demande de paiement n’a été envoyée.',
  },
  failed: {
    title: 'Le paiement a été refusé',
    text: 'Vérifiez votre historique avant de réessayer.',
    history: true,
  },
};

export interface PaymentStatusScreenProps {
  status: PaymentStatus;
  /** Relit l'état. Ne relance jamais un paiement. */
  onRetry?: () => void;
  onAgenda: () => void;
  /** Ouvre « Vos paiements ». Absent : le texte suffit, aucun bouton mort. */
  onHistory?: () => void;
  /** Montant déjà mis en forme, par exemple « 10 000 F CFA ». */
  amount?: string | null;
  busy?: boolean;
}

/** Tout ce qui peut arriver autour d'un paiement, sauf le formulaire et l'attente du code. */
export function PaymentStatusScreen({
  status,
  onRetry,
  onAgenda,
  onHistory,
  amount,
  busy = false,
}: PaymentStatusScreenProps) {
  const { height, fontScale } = useWindowDimensions();
  /** Petit écran ou texte agrandi : le message et les boutons passent avant le dessin. */
  const short = height / fontScale < 700;
  const content = status === 'checking' ? null : contents[status];
  const paid = status === 'paid';
  const history = content?.history ? onHistory : undefined;
  const retry = content?.retry ? onRetry : undefined;
  // Résultat incertain ou refus : l'historique d'abord, sans rien qui ressemble à « payer ».
  const historyFirst = status === 'unknown' || status === 'failed';
  const historyButton = history ? (
    <Button
      label="Voir mes paiements"
      variant={historyFirst ? 'primary' : 'outline'}
      onPress={history}
      disabled={busy}
    />
  ) : null;
  return (
    <Screen>
      <Band color={paid ? 'mango' : 'lavender'} top grow>
        <View style={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center' }}>
          {paid ? (
            <PurseIllustration width={short ? 150 : 280} />
          ) : (
            <ClockIllustration width={short ? 110 : 220} time={null} />
          )}
        </View>
      </Band>
      <Band bottom>
        {content ? (
          <>
            <AmaniText variant="title" accessibilityLiveRegion="polite">
              {content.title}
            </AmaniText>
            {amount ? (
              <AmaniText variant="heading" style={{ marginTop: spacing.xs }}>
                {amount}
              </AmaniText>
            ) : null}
            <AmaniText
              variant="reading"
              style={{ marginTop: spacing.xs, marginBottom: spacing.lg }}
            >
              {content.text}
            </AmaniText>
            <View style={{ gap: spacing.sm, marginBottom: spacing.sm }}>
              {historyFirst ? historyButton : null}
              {content.retry && retry ? (
                <Button
                  label={content.retry}
                  variant={historyFirst && history ? 'outline' : 'primary'}
                  onPress={retry}
                  loading={busy}
                />
              ) : null}
              {historyFirst ? null : historyButton}
            </View>
          </>
        ) : (
          <LoadingMark label="Vérification du paiement" />
        )}
        {history ? (
          <TextLink
            align="center"
            label="Retour à l’agenda"
            onPress={onAgenda}
            disabled={busy}
          />
        ) : (
          <Button
            label={paid ? 'Voir mon agenda' : 'Retour à l’agenda'}
            variant={retry ? 'outline' : 'primary'}
            onPress={onAgenda}
            disabled={busy}
          />
        )}
      </Band>
    </Screen>
  );
}
