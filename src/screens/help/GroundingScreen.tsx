import { View } from 'react-native';
import { AmaniText, Band, Button, HelpButton, Screen, TopBar } from '../../components';
import { spacing } from '../../theme';

const steps = [
  { count: '5', text: 'choses que vous voyez' },
  { count: '4', text: 'que vous pouvez toucher' },
  { count: '3', text: 'sons que vous entendez' },
  { count: '2', text: 'odeurs' },
  { count: '1', text: 'goût' },
];

export interface GroundingScreenProps {
  onBreathe: () => void;
  onHelp: () => void;
  onBack: () => void;
}

/** Exercice d'ancrage. Sans réseau ni image à charger. */
export function GroundingScreen({ onBreathe, onHelp, onBack }: GroundingScreenProps) {
  return (
    <Screen plain darkTop animated={false}>
      <Band color="night" top bottom grow>
        <TopBar onBack={onBack} right={<HelpButton onPress={onHelp} />} />
        <AmaniText variant="title" style={{ marginBottom: spacing.sm }}>
          Regardez autour de vous.
        </AmaniText>
        {steps.map(({ count, text }) => (
          <View
            key={count}
            accessible
            accessibilityLabel={`${count} ${text}`}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.md,
              paddingVertical: spacing.xs,
            }}
          >
            <AmaniText
              variant="figure"
              color="action"
              maxFontSizeMultiplier={1}
              style={{ width: 48 }}
            >
              {count}
            </AmaniText>
            <AmaniText variant="reading" style={{ flex: 1 }}>
              {text}
            </AmaniText>
          </View>
        ))}
        <View style={{ flexGrow: 1, minHeight: spacing.lg }} />
        <Button label="Respirer avec le cœur" onPress={onBreathe} />
      </Band>
    </Screen>
  );
}
