import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { BreathingHeart, type BreathPhase } from '../../animations';
import { AmaniText, Band, Screen, TextLink, TopBar } from '../../components';
import { spacing } from '../../theme';

export interface BreathingScreenProps {
  onDone: () => void;
  /** Durée proposée, en secondes. */
  duration?: number;
}

/** 4 secondes dedans, 6 secondes dehors. On peut s'arrêter à tout moment. */
export function BreathingScreen({ onDone, duration = 120 }: BreathingScreenProps) {
  const [phase, setPhase] = useState<BreathPhase>('in');
  const [remaining, setRemaining] = useState(duration);
  const finished = remaining <= 0;

  useEffect(() => {
    const end = Date.now() + duration * 1000;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [duration]);

  return (
    <Screen darkTop>
      <Band color="night" top bottom grow>
        <TopBar
          onBack={onDone}
          caption={
            finished ? undefined : remaining > 60 ? `${Math.ceil(remaining / 60)} min` : `${remaining} s`
          }
        />
        <View
          style={{
            flexGrow: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: spacing.lg,
          }}
        >
          <BreathingHeart active={!finished} onPhaseChange={setPhase} />
        </View>
        <AmaniText variant="title" align="center" accessibilityLiveRegion="polite">
          {finished ? 'C’est assez.' : phase === 'in' ? 'Inspirez' : 'Expirez'}
        </AmaniText>
        <AmaniText align="center" style={{ marginTop: spacing.sm }}>
          {finished
            ? 'Restez encore un peu, si vous voulez.'
            : '4 secondes dedans, 6 secondes dehors. Arrêtez si vous êtes mal à l’aise.'}
        </AmaniText>
        <TextLink align="center" label="J’ai fini" onPress={onDone} />
      </Band>
    </Screen>
  );
}
