import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, BackHandler, useWindowDimensions, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { AmaniText, Band, Button, Screen } from '../../components';
import { spacing, useTheme } from '../../theme';
import { countdownLabel } from './alertCopy';
import { EmergencyCalls } from './EmergencyCalls';
import type { EmergencyContact } from './types';

const SIZE = 190;
const RADIUS = 84;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export interface AlertCountdownScreenProps {
  /** Envoie l'alerte. Appelé une seule fois, à la fin du décompte ou tout de suite. */
  onSend: () => void;
  onCancel: () => void;
  contacts: readonly EmergencyContact[];
  onCall: (number: string) => void;
  seconds?: number;
}

/** Cinq secondes pour annuler un appui par erreur. On peut aussi ne pas attendre. */
export function AlertCountdownScreen({
  onSend,
  onCancel,
  contacts,
  onCall,
  seconds = 5,
}: AlertCountdownScreenProps) {
  const { colors } = useTheme();
  const { height, fontScale } = useWindowDimensions();
  const short = height / fontScale < 700;
  const [remaining, setRemaining] = useState(seconds);
  // Une alerte envoyée ou annulée ne peut plus changer d'état.
  const settled = useRef(false);
  const callbacks = useRef({ onSend, onCancel });
  callbacks.current = { onSend, onCancel };

  const settle = (action: 'onSend' | 'onCancel') => {
    if (settled.current) return;
    settled.current = true;
    callbacks.current[action]();
  };

  // Le lecteur d'écran n'a pas le temps de parcourir la page avant l'envoi.
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(
      `${countdownLabel(seconds)}. Pour annuler, revenez en arrière.`,
    );
  }, [seconds]);

  useEffect(() => {
    const end = Date.now() + seconds * 1000;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        clearInterval(timer);
        settle('onSend');
      }
    }, 200);
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      settle('onCancel');
      return true;
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [seconds]);

  return (
    <Screen plain animated={false}>
      <Band top bottom grow>
        <AmaniText variant="title" align="center" style={{ marginTop: short ? 0 : spacing.lg }}>
          On prévient quelqu’un
        </AmaniText>
        <View
          accessible
          accessibilityRole="timer"
          accessibilityLabel={countdownLabel(remaining)}
          style={{
            width: SIZE,
            height: SIZE,
            alignSelf: 'center',
            alignItems: 'center',
            justifyContent: 'center',
            marginVertical: short ? spacing.xs : spacing.md,
          }}
        >
          <View style={{ position: 'absolute', top: 0, left: 0 }}>
            <Svg width={SIZE} height={SIZE}>
              <Circle
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke={colors.lavender}
                strokeWidth={14}
              />
              <Circle
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke={colors.accent}
                strokeWidth={14}
                strokeLinecap="round"
                strokeDasharray={[CIRCUMFERENCE, CIRCUMFERENCE]}
                strokeDashoffset={CIRCUMFERENCE * (1 - remaining / seconds)}
                transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
              />
            </Svg>
          </View>
          <AmaniText variant="countdown" align="center" maxFontSizeMultiplier={1}>
            {String(remaining)}
          </AmaniText>
        </View>
        <AmaniText align="center" style={{ marginBottom: spacing.md }}>
          Appuyé par erreur ? Rien n’est encore parti.
        </AmaniText>
        <View style={{ gap: spacing.sm }}>
          <Button label="Annuler" onPress={() => settle('onCancel')} />
          <Button
            label="Envoyer tout de suite"
            variant="outline"
            onPress={() => settle('onSend')}
          />
        </View>
        <View style={{ flexGrow: 1, minHeight: spacing.lg }} />
        <EmergencyCalls contacts={contacts} onCall={onCall} />
      </Band>
    </Screen>
  );
}
