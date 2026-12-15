import { View } from 'react-native';
import {
  AmaniText,
  audioClock,
  AudioTrack,
  ChipGroup,
  Notice,
  PlayButton,
  spokenClock,
  TextLink,
  type AudioPlayback,
} from '../../components';
import { spacing } from '../../theme';

const rates = [
  { value: '0.8', label: 'Plus lent' },
  { value: '1', label: 'Normal' },
  { value: '1.25', label: 'Plus vite' },
] as const;

export interface ResourcePlayback extends AudioPlayback {
  /** Vitesse : 0,8, 1 ou 1,25. Le choix n'apparaît que si `onRateChange` est fourni. */
  rate?: number;
  onRateChange?: (rate: number) => void;
}

export interface AudioPlayerProps {
  playback: ResourcePlayback;
  /** Identifiant de la ressource, pour garder le même dessin. */
  seed: string | number;
}

const JUMP = 15;

/** Lecteur intégré. Aucune lecture automatique et rien ne s'enchaîne à la fin. */
export function AudioPlayer({ playback, seed }: AudioPlayerProps) {
  const { status, position, duration, onToggle, onSeek, error, rate = 1, onRateChange } = playback;
  const jumpable = Boolean(onSeek) && duration !== null;
  const jump = (seconds: number) => {
    if (duration !== null) onSeek?.(Math.max(0, Math.min(duration, position + seconds)));
  };
  return (
    <View style={{ gap: spacing.sm }}>
      <AudioTrack seed={seed} position={position} duration={duration} onSeek={onSeek} height={72} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <AmaniText variant="captionStrong" accessibilityLabel={`Écouté : ${spokenClock(position)}`}>
          {audioClock(position)}
        </AmaniText>
        {duration === null ? null : (
          <AmaniText variant="captionStrong" accessibilityLabel={`Durée : ${spokenClock(duration)}`}>
            {audioClock(duration)}
          </AmaniText>
        )}
      </View>
      <View style={{ alignItems: 'center' }}>
        <PlayButton status={status} subject="cette ressource" onPress={onToggle} size={72} />
      </View>
      {jumpable ? (
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            columnGap: spacing.md,
          }}
        >
          <TextLink label={`Reculer de ${JUMP} s`} onPress={() => jump(-JUMP)} />
          <TextLink label={`Avancer de ${JUMP} s`} onPress={() => jump(JUMP)} />
        </View>
      ) : null}
      {error ? <Notice message={error} /> : null}
      {onRateChange ? (
        <ChipGroup
          accessibilityLabel="Vitesse de lecture"
          options={rates}
          selected={rates.filter(({ value }) => Number(value) === rate).map(({ value }) => value)}
          onToggle={(value) => onRateChange(Number(value))}
        />
      ) : null}
    </View>
  );
}
