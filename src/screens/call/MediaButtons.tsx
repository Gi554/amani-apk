import { View } from 'react-native';
import { Button } from '../../components';
import { spacing } from '../../theme';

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
  const main = (
    <View style={{ flexDirection: 'row', gap: spacing.sm }}>
      <Button
        label={microphoneOn ? 'Micro ouvert' : 'Micro coupé'}
        icon="mic"
        variant={microphoneOn ? 'primary' : 'outline'}
        accessibilityHint={microphoneOn ? 'Coupe le micro' : 'Ouvre le micro'}
        onPress={onToggleMicrophone}
        style={{ flex: 1 }}
      />
      {onToggleCamera ? (
        <Button
          label={cameraOn ? 'Visible' : 'Masqué'}
          icon="video"
          variant={cameraOn ? 'primary' : 'outline'}
          accessibilityHint={cameraOn ? 'Coupe la caméra' : 'Ouvre la caméra'}
          onPress={onToggleCamera}
          style={{ flex: 1 }}
        />
      ) : null}
    </View>
  );
  if (!flip && !onToggleSpeaker) return main;
  return (
    <View style={{ gap: spacing.sm }}>
      {main}
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        {onToggleSpeaker ? (
          <Button
            label={speakerOn ? 'Son fort' : 'À l’oreille'}
            icon="speaker"
            variant={speakerOn ? 'primary' : 'outline'}
            accessibilityHint={speakerOn ? 'Passe le son à l’oreille' : 'Ouvre le haut-parleur'}
            onPress={onToggleSpeaker}
            style={{ flex: 1 }}
          />
        ) : null}
        {flip ? (
          <Button
            label="Tourner"
            icon="flip"
            variant="outline"
            accessibilityHint="Change de caméra"
            onPress={flip}
            style={{ flex: 1 }}
          />
        ) : null}
      </View>
    </View>
  );
}
