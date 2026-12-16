import { View } from 'react-native';
import { AmaniText, Icon, PressableScale, type IconName } from '../../components';
import { radii, spacing, useTheme } from '../../theme';

export interface MediaState {
  microphoneOn: boolean;
  cameraOn: boolean;
  onToggleMicrophone: () => void;
  /** Absent pour une séance audio. */
  onToggleCamera?: () => void;
  /** Caméra avant ou arrière. Proposé seulement quand la caméra est ouverte. */
  onFlipCamera?: () => void;
  speakerOn?: boolean;
  /** Absent si le téléphone ne permet pas de choisir. */
  onToggleSpeaker?: () => void;
}

const SIZE = 64;

/** Boutons ronds d'un appel. Plein : ouvert. Barré : coupé. Les mots le disent aussi. */
export function MediaButtons({
  microphoneOn,
  cameraOn,
  onToggleMicrophone,
  onToggleCamera,
  onFlipCamera,
  speakerOn = false,
  onToggleSpeaker,
}: MediaState) {
  const flip = cameraOn ? onFlipCamera : undefined;
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.xs }}>
      <RoundButton
        label={microphoneOn ? 'Micro ouvert' : 'Micro coupé'}
        icon={microphoneOn ? 'mic' : 'micOff'}
        on={microphoneOn}
        hint={microphoneOn ? 'Coupe le micro' : 'Ouvre le micro'}
        onPress={onToggleMicrophone}
      />
      {onToggleCamera ? (
        <RoundButton
          label={cameraOn ? 'Visible' : 'Masqué'}
          icon={cameraOn ? 'video' : 'videoOff'}
          on={cameraOn}
          hint={cameraOn ? 'Coupe la caméra' : 'Ouvre la caméra'}
          onPress={onToggleCamera}
        />
      ) : null}
      {onToggleSpeaker ? (
        <RoundButton
          label={speakerOn ? 'Son fort' : 'À l’oreille'}
          icon="speaker"
          on={speakerOn}
          hint={speakerOn ? 'Passe le son à l’oreille' : 'Ouvre le haut-parleur'}
          onPress={onToggleSpeaker}
        />
      ) : null}
      {flip ? (
        <RoundButton
          label="Tourner"
          icon="flip"
          on={false}
          hint="Change de caméra"
          onPress={flip}
        />
      ) : null}
    </View>
  );
}

interface RoundButtonProps {
  label: string;
  icon: IconName;
  on: boolean;
  hint: string;
  onPress: () => void;
}

function RoundButton({ label, icon, on, hint, onPress }: RoundButtonProps) {
  const { colors } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={label}
      accessibilityHint={hint}
      containerStyle={{ flex: 1, maxWidth: 110 }}
      style={{ alignItems: 'center', gap: spacing.xs }}
    >
      <View
        style={{
          width: SIZE,
          height: SIZE,
          borderRadius: radii.round,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: on ? colors.accent : colors.line,
        }}
      >
        <Icon name={icon} size={28} color={on ? colors.onAccent : colors.ink} />
      </View>
      <AmaniText variant="caption" align="center">
        {label}
      </AmaniText>
    </PressableScale>
  );
}
