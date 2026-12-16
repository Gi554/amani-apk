import { Pressable, View } from 'react-native';
import { AmaniText } from '../../components';
import { brandColors, radii, sizes, spacing, useTheme, type MoodScore } from '../../theme';

const steps: readonly MoodScore[] = [1, 2, 3, 4, 5];
const TRACK = 10;
const THUMB = 34;

export interface ScaleInputProps {
  label: string;
  low: string;
  high: string;
  value: MoodScore;
  onChange: (value: MoodScore) => void;
}

/** Échelle de 1 à 5. On touche un cran ; le lecteur d'écran l'augmente ou la diminue. */
export function ScaleInput({ label, low, high, value, onChange }: ScaleInputProps) {
  const { colors } = useTheme();
  const step = (delta: number) => {
    const next = steps.find((candidate) => candidate === value + delta);
    if (next) onChange(next);
  };
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={`${label}, de ${low} à ${high}`}
      accessibilityValue={{ min: 1, max: 5, now: value, text: `${value} sur 5` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={({ nativeEvent }) =>
        step(nativeEvent.actionName === 'increment' ? 1 : -1)
      }
      style={{ marginBottom: spacing.md }}
    >
      <AmaniText variant="bodyStrong">{label}</AmaniText>
      <View style={{ height: sizes.touch, justifyContent: 'center' }}>
        <View
          style={{
            position: 'absolute',
            left: '10%',
            right: '10%',
            height: TRACK,
            borderRadius: radii.round,
            backgroundColor: colors.accent,
          }}
        />
        <View style={{ flexDirection: 'row' }}>
          {steps.map((candidate) => (
            <Pressable
              key={candidate}
              onPress={() => onChange(candidate)}
              style={{
                flex: 1,
                height: sizes.touch,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <View
                style={
                  candidate === value
                    ? {
                        width: THUMB,
                        height: THUMB,
                        borderRadius: radii.round,
                        borderWidth: 5,
                        borderColor: colors.ink,
                        backgroundColor: brandColors.mango,
                      }
                    : {
                        width: TRACK * 1.8,
                        height: TRACK * 1.8,
                        borderRadius: radii.round,
                        backgroundColor: colors.accent,
                      }
                }
              />
            </Pressable>
          ))}
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <AmaniText variant="caption" color="inkMuted">
          {low}
        </AmaniText>
        <AmaniText variant="caption" color="inkMuted">
          {high}
        </AmaniText>
      </View>
    </View>
  );
}
