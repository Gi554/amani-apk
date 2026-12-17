import { useWindowDimensions, View } from 'react-native';
import { AmaniText, Band, Button, Icon, Screen } from '../../components';
import { radii, spacing, useTheme } from '../../theme';

export interface LockedCallScreenProps {
  /** Demande le déverrouillage du téléphone. L'identité n'est lue qu'ensuite. */
  onUnlock: () => void;
  onDecline: () => void;
  busy?: boolean;
}

/**
 * Appel reçu téléphone verrouillé. D'autres yeux peuvent voir cet écran : ni nom, ni photo, ni
 * motif, ni logo. Les propriétés n'acceptent volontairement aucune de ces données.
 * Maquette : l'affichage par Android et les notifications restent à raccorder.
 */
export function LockedCallScreen({ onUnlock, onDecline, busy = false }: LockedCallScreenProps) {
  const { colors } = useTheme();
  const { height, fontScale } = useWindowDimensions();
  const size = height / fontScale < 700 ? 96 : 148;
  return (
    <Screen animated={false}>
      <Band color="lavender" top bottom grow>
        <View
          importantForAccessibility="no-hide-descendants"
          style={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center' }}
        >
          <View
            style={{
              width: size,
              height: size,
              borderRadius: radii.round,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.action,
            }}
          >
            <Icon name="phone" size={size / 2} color={colors.onAction} />
          </View>
        </View>
        <AmaniText variant="title">Appel entrant</AmaniText>
        <AmaniText variant="reading" style={{ marginTop: spacing.xs, marginBottom: spacing.lg }}>
          Déverrouillez votre téléphone pour voir qui vous appelle.
        </AmaniText>
        <View style={{ gap: spacing.sm }}>
          <Button label="Déverrouiller" icon="lock" onPress={onUnlock} loading={busy} />
          <Button label="Pas maintenant" variant="outline" onPress={onDecline} disabled={busy} />
        </View>
      </Band>
    </Screen>
  );
}
