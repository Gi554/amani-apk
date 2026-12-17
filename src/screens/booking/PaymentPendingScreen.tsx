import { useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  Notice,
  PhoneIllustration,
  Screen,
  TextLink,
} from '../../components';
import { radii, spacing, useTheme } from '../../theme';

export interface PaymentPendingScreenProps {
  /** Montant déjà mis en forme, par exemple « 10 000 F CFA ». */
  amount: string;
  /** Relit l'état du paiement. Ne relance jamais un paiement. */
  onCheck: () => void;
  onLater: () => void;
  /** Ouvre « Vos paiements », si la demande n'arrive pas ou si l'état n'a pas pu être lu. */
  onHistory?: () => void;
  checking?: boolean;
  /** Vérification automatique terminée sans réponse. */
  stillPending?: boolean;
  /** L'état n'a pas pu être lu. */
  error?: string | null;
}

export function PaymentPendingScreen({
  amount,
  onCheck,
  onLater,
  onHistory,
  checking = false,
  stillPending = false,
  error,
}: PaymentPendingScreenProps) {
  const { height, fontScale } = useWindowDimensions();
  /** Petit écran ou texte agrandi : les étapes passent avant le dessin. */
  const short = height / fontScale < 700;
  return (
    <Screen>
      <Band color="mango" top grow>
        <View
          style={{
            flexGrow: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: spacing.md,
          }}
        >
          <PhoneIllustration width={short ? 160 : 280} />
        </View>
        <AmaniText variant="title">Regardez votre téléphone</AmaniText>
      </Band>
      <Band bottom>
        <View style={{ gap: spacing.md, marginBottom: spacing.lg }}>
          <Step order={1} text={`Ouvrez la demande de ${amount}`} />
          <Step order={2} text="Entrez votre code secret là-bas, jamais ici" />
          <Step order={3} text="Revenez nous le dire" />
        </View>
        {error ? (
          <Notice message={error} />
        ) : stillPending ? (
          <Notice
            icon="bell"
            message="Pas encore de réponse. Ne payez pas une deuxième fois."
          />
        ) : null}
        <Button label="J’ai validé" onPress={onCheck} loading={checking} />
        {onHistory && (stillPending || error) ? (
          <Button
            label="Voir mes paiements"
            variant="outline"
            onPress={onHistory}
            disabled={checking}
            style={{ marginTop: spacing.sm }}
          />
        ) : null}
        <TextLink
          align="center"
          label="Voir plus tard dans mon agenda"
          onPress={onLater}
          disabled={checking}
        />
      </Band>
    </Screen>
  );
}

function Step({ order, text }: { order: number; text: string }) {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`Étape ${order}. ${text}`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: radii.round,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.lavender,
        }}
      >
        <AmaniText variant="label" color="accent" maxFontSizeMultiplier={1.2}>
          {String(order)}
        </AmaniText>
      </View>
      <AmaniText variant="bodyStrong" style={{ flex: 1 }}>
        {text}
      </AmaniText>
    </View>
  );
}
