import { useWindowDimensions, View } from 'react-native';
import { AmaniText, Band, Button, DuoIllustration, Screen } from '../../components';
import { spacing } from '../../theme';

const ILLUSTRATION_RATIO = 400 / 412;

export interface WelcomeScreenProps {
  onStart: () => void;
  onLogin: () => void;
  onSkip: () => void;
  onHelp: () => void;
}

export function WelcomeScreen({ onStart, onLogin, onSkip, onHelp }: WelcomeScreenProps) {
  const { width } = useWindowDimensions();
  return (
    <Screen>
      <Band
        color="lavender"
        top
        grow
        style={{ paddingHorizontal: 0, paddingBottom: 0 }}
      >
        {/* Hauteur minimale aux proportions du dessin, pour ne jamais rogner le logo. */}
        <View
          importantForAccessibility="no-hide-descendants"
          style={{ flexGrow: 1, flexBasis: width * ILLUSTRATION_RATIO }}
        >
          <DuoIllustration />
        </View>
      </Band>
      <Band bottom>
        <AmaniText variant="title">Parler change déjà quelque chose.</AmaniText>
        <AmaniText color="inkMuted" style={{ marginTop: spacing.sm, marginBottom: spacing.md }}>
          Un carnet à vous, des gens formés pour écouter, et de quoi souffler entre les deux.
        </AmaniText>
        <View style={{ gap: spacing.sm }}>
          <Button label="Commencer" onPress={onStart} />
          <Button label="Explorer sans compte" variant="outline" onPress={onSkip} />
          <Button label="J’ai besoin d’aide" variant="help" onPress={onHelp} />
          <Button label="J’ai déjà un compte" variant="outline" onPress={onLogin} />
        </View>
      </Band>
    </Screen>
  );
}
