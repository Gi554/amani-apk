import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { sizes, useTheme } from '../../theme';
import { voicePath } from '../voice';

/** Lecture en cours, pilotée par l'appelant. Le composant ne joue aucun son lui-même. */
export interface AudioPlayback {
  status: 'loading' | 'playing' | 'paused';
  /** En secondes. */
  position: number;
  /** En secondes. `null` tant que le fichier n'est pas ouvert. */
  duration: number | null;
  onToggle: () => void;
  onSeek?: (seconds: number) => void;
  /** Le son n'a pas pu être ouvert. Toucher le bouton réessaie. */
  error?: string | null;
}

/** « 1:05 » */
export const audioClock = (seconds: number): string => {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
};

/** La même durée, pour le lecteur d'écran. */
export const spokenClock = (seconds: number): string => {
  const whole = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(whole / 60);
  return minutes ? `${minutes} min ${whole % 60} s` : `${whole} s`;
};

export interface AudioTrackProps {
  position: number;
  duration: number | null;
  /** Toucher le trait pour avancer ou reculer. */
  onSeek?: (seconds: number) => void;
  /** Donne à chaque son une ondulation un peu différente, toujours la même. */
  seed?: string | number;
  height?: number;
  onLongPress?: () => void;
}

const STEP = 10;
const STROKE = 4;

/** Le trait d'Amani se remplit pendant la lecture. Son dessin n'est pas une mesure du son. */
export function AudioTrack({
  position,
  duration,
  onSeek,
  seed = 0,
  height = 48,
  onLongPress,
}: AudioTrackProps) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const known = duration !== null && duration > 0;
  const progress = known ? Math.min(1, Math.max(0, position / duration)) : 0;
  const seekable = Boolean(onSeek) && known;
  const seek = (seconds: number) => {
    if (onSeek && known) onSeek(Math.min(duration, Math.max(0, seconds)));
  };
  const phase =
    Array.from(String(seed)).reduce((sum, char) => (sum * 7 + char.charCodeAt(0)) % 63, 0) / 10;
  const line = (
    <Svg width={width} height={height}>
      <Path
        d={voicePath({ mood: 3, energy: 4, anxiety: 4, sleep: 1 }, width, height, phase, STROKE)}
        fill="none"
        stroke={colors.accent}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );

  return (
    <Pressable
      accessible={seekable}
      importantForAccessibility={seekable ? 'yes' : 'no-hide-descendants'}
      accessibilityRole="adjustable"
      accessibilityLabel="Position dans l’écoute"
      accessibilityValue={
        known ? { text: `${spokenClock(position)} sur ${spokenClock(duration)}` } : undefined
      }
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={({ nativeEvent }) =>
        seek(position + (nativeEvent.actionName === 'increment' ? STEP : -STEP))
      }
      disabled={!seekable}
      onLongPress={onLongPress}
      onPress={({ nativeEvent }) => {
        if (width > 0 && known) seek((nativeEvent.locationX / width) * duration);
      }}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      style={{
        alignSelf: 'stretch',
        minHeight: sizes.touch,
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {width > 0 ? (
        <View pointerEvents="none" style={{ width, height }}>
          <View style={{ opacity: 0.3 }}>{line}</View>
          <View
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              height,
              width: width * progress,
              overflow: 'hidden',
            }}
          >
            {line}
          </View>
        </View>
      ) : null}
    </Pressable>
  );
}
