import { useMemo, useRef, useState } from 'react';
import {
  PanResponder,
  useWindowDimensions,
  View,
  type AccessibilityActionEvent,
} from 'react-native';
import { AmaniText, describeVoice, VoiceLine, type Voice } from '../../components';
import { borders, brandColors, radii, spacing, useTheme, type MoodScore } from '../../theme';

const HEIGHT = 250;
const HANDLE = 58;
const LINE_HEIGHT = 170;

/** Position du point, en part de la surface : 12 à 88 % en largeur, 84 à 16 % en hauteur. */
const toLeft = (mood: number) => 0.12 + (mood - 1) * 0.19;
const toTop = (energy: number) => 0.84 - (energy - 1) * 0.17;
const clamp = (value: number) => Math.min(5, Math.max(1, value));
const toScore = (value: number) => clamp(Math.round(value)) as MoodScore;

const actions = [
  { name: 'lighter', label: 'Plus léger' },
  { name: 'heavier', label: 'Plus lourd' },
  { name: 'moreEnergy', label: 'Plus d’énergie' },
  { name: 'lessEnergy', label: 'Moins d’énergie' },
];

export interface VoicePadProps {
  voice: Voice;
  onChange: (patch: Pick<Voice, 'mood' | 'energy'>) => void;
}

/** On déplace le point : de gauche à droite l'humeur, de bas en haut l'énergie. */
export function VoicePad({ voice, onChange }: VoicePadProps) {
  const { colors } = useTheme();
  const window = useWindowDimensions();
  // La surface occupe la largeur de l'écran ; la mesure réelle corrige ensuite.
  const [width, setWidth] = useState(window.width);
  const [drag, setDrag] = useState<{ mood: number; energy: number } | null>(null);
  const latest = useRef({ width, onChange });
  latest.current = { width, onChange };
  const origin = useRef({ x: 0, y: 0 });

  const responder = useMemo(() => {
    const move = (x: number, y: number) => {
      const { width: current, onChange: notify } = latest.current;
      if (current === 0) return;
      const mood = clamp(1 + (x / current - 0.12) / 0.19);
      const energy = clamp(1 + (0.84 - y / HEIGHT) / 0.17);
      setDrag({ mood, energy });
      notify({ mood: toScore(mood), energy: toScore(energy) });
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      // Le geste reste au point : l'écran ne défile pas pendant le déplacement.
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: ({ nativeEvent }) => {
        origin.current = { x: nativeEvent.locationX, y: nativeEvent.locationY };
        move(origin.current.x, origin.current.y);
      },
      onPanResponderMove: (_, { dx, dy }) => move(origin.current.x + dx, origin.current.y + dy),
      onPanResponderRelease: () => setDrag(null),
      onPanResponderTerminate: () => setDrag(null),
    });
  }, []);

  const onAction = ({ nativeEvent }: AccessibilityActionEvent) => {
    const { mood, energy } = voice;
    const next = {
      lighter: { mood: mood + 1, energy },
      heavier: { mood: mood - 1, energy },
      moreEnergy: { mood, energy: energy + 1 },
      lessEnergy: { mood, energy: energy - 1 },
    }[nativeEvent.actionName];
    if (next) onChange({ mood: toScore(next.mood), energy: toScore(next.energy) });
  };

  const { mood, energy } = drag ?? voice;
  return (
    <View
      {...responder.panHandlers}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Humeur et énergie"
      accessibilityHint="Utilisez les actions pour changer l’humeur ou l’énergie"
      accessibilityValue={{ text: describeVoice(voice) }}
      accessibilityActions={actions}
      onAccessibilityAction={onAction}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      style={{ height: HEIGHT, marginHorizontal: -spacing.gutter }}
    >
      <View pointerEvents="none" style={{ flex: 1 }}>
        <View style={{ position: 'absolute', top: (HEIGHT - LINE_HEIGHT) / 2, left: 0 }}>
          <VoiceLine voice={voice} height={LINE_HEIGHT} animated />
        </View>
        <AmaniText
          variant="captionStrong"
          align="center"
          style={{ position: 'absolute', top: 0, left: 0, right: 0 }}
        >
          plein d’élan
        </AmaniText>
        <View
          style={{
            position: 'absolute',
            bottom: 0,
            left: spacing.gutter,
            right: spacing.gutter,
            flexDirection: 'row',
            justifyContent: 'space-between',
          }}
        >
          <AmaniText variant="captionStrong">lourd</AmaniText>
          <AmaniText variant="captionStrong">à plat</AmaniText>
          <AmaniText variant="captionStrong">léger</AmaniText>
        </View>
        <View
          style={{
            position: 'absolute',
            left: width * toLeft(mood) - HANDLE / 2,
            top: HEIGHT * toTop(energy) - HANDLE / 2,
            width: HANDLE,
            height: HANDLE,
            borderRadius: radii.round,
            borderWidth: drag ? borders.focus * 3 : borders.focus + 1,
            borderColor: colors.ink,
            backgroundColor: brandColors.mango,
          }}
        />
      </View>
    </View>
  );
}
