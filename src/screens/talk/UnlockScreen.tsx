import { useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  Band,
  BubblesIllustration,
  Button,
  ClockIllustration,
  Screen,
  TextLink,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';

export interface UnlockScreenProps {
  name: string;
  /** Prix déjà mis en forme. Sans lui ou sans `days`, seule la séance est proposée. */
  price: string | null;
  /** Durée confirmée par le serveur. Absente : l'écran n'en annonce aucune. */
  days?: number | null;
  onBook: () => void;
  onPay?: () => void;
  onHelp: () => void;
  onBack: () => void;
  busy?: boolean;
}

export function UnlockScreen({
  name,
  price,
  days = null,
  onBook,
  onPay,
  onHelp,
  onBack,
  busy = false,
}: UnlockScreenProps) {
  const { width, fontScale } = useWindowDimensions();
  const narrow = width / fontScale < 340;
  const payable = price && days && onPay;
  return (
    <Screen>
      <Band color="lavender" top>
        <TopBar onBack={onBack} />
        <BubblesIllustration width={narrow ? 180 : 230} />
        <AmaniText variant="title" style={{ marginTop: spacing.md }}>
          {payable ? 'Deux façons de continuer' : 'Continuer la conversation'}
        </AmaniText>
      </Band>
      <Band color="mango" style={{ gap: spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <View style={{ flex: 1, gap: spacing.xxs }}>
            <AmaniText variant="heading">Réserver une séance</AmaniText>
            <AmaniText>
              Une fois la séance réglée et confirmée, les messages et les appels sont inclus
              {days ? ` pendant ${days} jours` : ''}.
            </AmaniText>
          </View>
          {narrow ? null : <ClockIllustration width={104} time={null} />}
        </View>
        <Button label="Choisir un moment" onPress={onBook} disabled={busy} />
      </Band>
      {payable ? (
        <Band style={{ gap: spacing.sm }}>
          <AmaniText variant="heading">Seulement les messages</AmaniText>
          <AmaniText
            variant="figure"
            numberOfLines={1}
            adjustsFontSizeToFit
            maxFontSizeMultiplier={1}
          >
            {price}
          </AmaniText>
          <AmaniText>
            {`${days} jours avec ${name}. Pas de renouvellement automatique.`}
          </AmaniText>
          <Button label="Ouvrir la messagerie" variant="outline" onPress={onPay} loading={busy} />
        </Band>
      ) : null}
      <Band bottom grow>
        <AmaniText variant="heading">Ça ne peut pas attendre ?</AmaniText>
        <AmaniText>L’aide urgente reste gratuite, quel que soit votre quota.</AmaniText>
        <TextLink label="Ouvrir l’aide" onPress={onHelp} />
      </Band>
    </Screen>
  );
}
