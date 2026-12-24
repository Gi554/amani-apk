import { View } from 'react-native';
import { HelpButton } from '../../components';
import { radii, spacing, useTheme } from '../../theme';

const STEPS = [1, 2, 3] as const;

/** Où l'on en est dans l'arrivée 2027, avec l'aide toujours visible. */
export function StepHeader({ step, onHelp }: { step: (typeof STEPS)[number]; onHelp: () => void }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        marginBottom: spacing.md,
      }}
    >
      <View
        accessible
        accessibilityLabel={`Étape ${step} sur ${STEPS.length}`}
        style={{ flex: 1, flexDirection: 'row', gap: spacing.xs }}
      >
        {STEPS.map((item) => (
          <View
            key={item}
            style={{
              flex: 1,
              height: 5,
              borderRadius: radii.round,
              backgroundColor: colors.ink,
              opacity: item <= step ? 1 : 0.25,
            }}
          />
        ))}
      </View>
      <HelpButton onPress={onHelp} />
    </View>
  );
}
