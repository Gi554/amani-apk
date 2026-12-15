import { View } from 'react-native';
import { BreathingHeart } from '../../animations/BreathingHeart';
import type { LogoTone } from '../brand/logoColors';

export interface LoadingMarkProps {
  /** Annoncé par le lecteur d'écran. */
  label: string;
  width?: number;
  tone?: LogoTone;
}

/** Attente d'un chargement : le cœur respire. */
export function LoadingMark({ label, width = 120, tone = 'original' }: LoadingMarkProps) {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityState={{ busy: true }}
      style={{ alignItems: 'center' }}
    >
      <BreathingHeart width={width} tone={tone} />
    </View>
  );
}
