import { View } from 'react-native';
import { AmaniText, Band, Button, ChipGroup, Screen, TextLink, TopBar } from '../../components';
import { spacing } from '../../theme';
import { onboardingNeeds, type OnboardingNeed } from './answers';

export interface NeedsScreenProps {
  selected: readonly OnboardingNeed[];
  onToggle: (need: OnboardingNeed) => void;
  /** Possible sans aucun choix : « Je ne sais pas encore » est une réponse. */
  onContinue: () => void;
  /** Reporte le questionnaire. */
  onSkip: () => void;
  onBack?: () => void;
}

export function NeedsScreen({ selected, onToggle, onContinue, onSkip, onBack }: NeedsScreenProps) {
  return (
    <Screen backdrop="formes">
      <Band top bottom grow>
        <TopBar onBack={onBack} right={<TextLink label="Plus tard" onPress={onSkip} />} />
        <AmaniText variant="title">Qu’est-ce qui pèse en ce moment ?</AmaniText>
        <AmaniText style={{ marginTop: spacing.sm, marginBottom: spacing.md }}>
          Choisissez tout ce qui vous parle. Rien n’est définitif.
        </AmaniText>
        <ChipGroup
          multiple
          accessibilityLabel="Ce que vous vivez en ce moment"
          options={onboardingNeeds}
          selected={selected}
          onToggle={onToggle}
        />
        <View style={{ flexGrow: 1, minHeight: spacing.lg }} />
        <Button
          label={selected.length > 0 ? 'Continuer' : 'Je ne sais pas encore'}
          onPress={onContinue}
        />
      </Band>
    </Screen>
  );
}
