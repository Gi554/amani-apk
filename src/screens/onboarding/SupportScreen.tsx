import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  ChipGroup,
  ChoiceList,
  Notice,
  Screen,
  TextLink,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';
import {
  onboardingIntensities,
  onboardingStyles,
  type OnboardingIntensity,
  type OnboardingStyle,
} from './answers';

export interface SupportScreenProps {
  styles: readonly OnboardingStyle[];
  onToggleStyle: (style: OnboardingStyle) => void;
  intensity: OnboardingIntensity | null;
  onSelectIntensity: (intensity: OnboardingIntensity) => void;
  onContinue: () => void;
  onSkip: () => void;
  /** Ouvre l'aide urgente. Proposé dès que la personne dit en avoir besoin rapidement. */
  onHelp: () => void;
  onBack?: () => void;
  /** Enregistrement en cours. */
  saving?: boolean;
  /** Message lisible si l'enregistrement a échoué. « Continuer » permet de réessayer. */
  error?: string | null;
}

export function SupportScreen({
  styles,
  onToggleStyle,
  intensity,
  onSelectIntensity,
  onContinue,
  onSkip,
  onHelp,
  onBack,
  saving = false,
  error,
}: SupportScreenProps) {
  return (
    // Une demande d'aide rapide passe en fond uni, comme tous les écrans d'urgence.
    <Screen backdrop={intensity === 'high' ? undefined : 'formes'}>
      <Band top bottom grow>
        <TopBar onBack={onBack} right={<TextLink label="Plus tard" onPress={onSkip} />} />
        <AmaniText variant="title" style={{ marginBottom: spacing.md }}>
          Et comment vous aider ?
        </AmaniText>
        <ChipGroup
          multiple
          accessibilityLabel="Le soutien souhaité"
          options={onboardingStyles}
          selected={styles}
          onToggle={onToggleStyle}
        />
        <AmaniText variant="label" style={{ marginTop: spacing.lg }}>
          Aujourd’hui
        </AmaniText>
        <ChoiceList
          accessibilityLabel="Votre besoin aujourd’hui"
          options={onboardingIntensities}
          selected={intensity}
          onSelect={onSelectIntensity}
        />
        {intensity === 'high' ? (
          <View accessibilityLiveRegion="polite" style={{ marginTop: spacing.xs, gap: spacing.sm }}>
            <AmaniText>Si vous êtes en danger, n’attendez pas un rendez-vous.</AmaniText>
            <Button label="Ouvrir l’aide maintenant" variant="help" onPress={onHelp} />
          </View>
        ) : null}
        <View style={{ flexGrow: 1, minHeight: spacing.lg }} />
        {error ? <Notice message={error} /> : null}
        <Button label="Voir qui peut m’écouter" onPress={onContinue} loading={saving} />
      </Band>
    </Screen>
  );
}
