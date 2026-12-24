import { useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  DuoIllustration,
  HelpButton,
  Screen,
  TextLink,
} from '../../components';
import { spacing, useTheme } from '../../theme';
import { Welcome2027 } from './Welcome2027';

const ILLUSTRATION_RATIO = 400 / 412;

export interface WelcomeScreenProps {
  onStart: () => void;
  onLogin: () => void;
  onSkip: () => void;
  onHelp: () => void;
}

export function WelcomeScreen(props: WelcomeScreenProps) {
  const { festive } = useTheme();
  return festive ? <Welcome2027 {...props} /> : <EverydayWelcome {...props} />;
}

function EverydayWelcome({ onStart, onLogin, onSkip, onHelp }: WelcomeScreenProps) {
  const { width } = useWindowDimensions();
  return (
    <Screen>
      <Band
        color="lavender"
        top
        grow
        style={{ paddingHorizontal: 0, paddingBottom: 0 }}
      >
        {/* En haut : l'aide reste visible même sur un petit écran ou avec un grand texte. */}
        <View style={{ alignItems: 'flex-end', paddingHorizontal: spacing.gutter }}>
          <HelpButton onPress={onHelp} />
        </View>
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
        </View>
        <TextLink label="J’ai déjà un compte" align="center" onPress={onLogin} />
      </Band>
    </Screen>
  );
}
