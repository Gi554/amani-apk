import { View } from 'react-native';
import { radii, useTheme } from '../../theme';

export interface MeterProps {
  /** De 0 à 1. */
  value: number;
  /** Lu par le lecteur d'écran. */
  label: string;
  /** Fond de la barre : `line` sur une bande claire ou sombre, `paper` sur une bande colorée. */
  track?: 'line' | 'paper';
}

const HEIGHT = 16;

export function Meter({ value, label, track = 'line' }: MeterProps) {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
      style={{
        height: HEIGHT,
        borderRadius: radii.round,
        backgroundColor: colors[track],
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          width: `${value * 100}%`,
          height: HEIGHT,
          borderRadius: radii.round,
          backgroundColor: colors.action,
        }}
      />
    </View>
  );
}
