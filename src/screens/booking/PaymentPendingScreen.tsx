import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  Notice,
  PhoneIllustration,
  Screen,
  TextLink,
} from '../../components';
import { spacing } from '../../theme';

export interface PaymentPendingScreenProps {
  /** Montant déjà mis en forme, par exemple « 10 000 F CFA ». */
  amount: string;
  /** Relit l'état du paiement. Ne relance jamais un paiement. */
  onCheck: () => void;
  onLater: () => void;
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
  checking = false,
  stillPending = false,
  error,
}: PaymentPendingScreenProps) {
  return (
    <Screen>
      <Band color="lavender" top bottom grow>
        <View
          style={{
            flexGrow: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: spacing.lg,
          }}
        >
          <PhoneIllustration />
        </View>
        <AmaniText variant="title">Regardez votre téléphone</AmaniText>
        <AmaniText variant="reading" style={{ marginTop: spacing.sm, marginBottom: spacing.lg }}>
          Une demande de {amount} vous attend. Entrez votre code secret là-bas, jamais ici.
        </AmaniText>
        {error ? (
          <Notice message={error} />
        ) : stillPending ? (
          <Notice
            icon="bell"
            message="Pas encore de réponse. Cela peut prendre quelques minutes : ne payez pas une deuxième fois."
          />
        ) : null}
        <Button label="J’ai validé" onPress={onCheck} loading={checking} />
        <TextLink align="center" label="Voir plus tard dans mon agenda" onPress={onLater} />
      </Band>
    </Screen>
  );
}
