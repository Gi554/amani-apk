import { useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  CansIllustration,
  HelpButton,
  Screen,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';

export type UnavailableReason =
  /** Le serveur confirme que l'appel n'est plus actif. */
  | 'ended'
  /** L'état de l'appel n'a pas pu être lu. */
  | 'unconfirmed';

const contents: Record<UnavailableReason, { title: string; text: string }> = {
  ended: {
    title: 'Cet appel est terminé.',
    text: 'Il s’est arrêté avant l’ouverture. Votre micro et votre caméra n’ont pas été ouverts.',
  },
  unconfirmed: {
    title: 'Impossible de vérifier cet appel.',
    text: 'Vérifiez votre connexion. L’appel est peut-être déjà terminé. Votre micro et votre caméra restent coupés.',
  },
};

export interface CallUnavailableScreenProps {
  reason: UnavailableReason;
  /** Relit l'état de l'appel. Ne répond jamais à la place de la personne. */
  onRetry?: () => void;
  /** Absent : pas de bouton vers les conversations. */
  onConversations?: () => void;
  onClose: () => void;
  onHelp: () => void;
  busy?: boolean;
}

/** Un appel ouvert trop tard, par exemple après le déverrouillage du téléphone. */
export function CallUnavailableScreen({
  reason,
  onRetry,
  onConversations,
  onClose,
  onHelp,
  busy = false,
}: CallUnavailableScreenProps) {
  const { height, fontScale } = useWindowDimensions();
  const { title, text } = contents[reason];
  const retry = reason === 'unconfirmed' ? onRetry : undefined;
  return (
    <Screen animated={false}>
      <Band color="lavender" top grow>
        <TopBar right={<HelpButton onPress={onHelp} />} />
        <View style={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center' }}>
          <CansIllustration width={height / fontScale < 700 ? 150 : 280} />
        </View>
        <View accessibilityLiveRegion="polite">
          <AmaniText variant="title">{title}</AmaniText>
          <AmaniText variant="reading" style={{ marginTop: spacing.xs }}>
            {text}
          </AmaniText>
        </View>
      </Band>
      <Band bottom style={{ gap: spacing.sm }}>
        {retry ? <Button label="Vérifier à nouveau" onPress={retry} loading={busy} /> : null}
        {onConversations ? (
          <Button
            label="Voir mes conversations"
            variant={retry ? 'outline' : 'primary'}
            onPress={onConversations}
            disabled={busy}
          />
        ) : null}
        <Button
          label="Fermer"
          variant={retry || onConversations ? 'outline' : 'primary'}
          onPress={onClose}
          disabled={busy}
        />
      </Band>
    </Screen>
  );
}
