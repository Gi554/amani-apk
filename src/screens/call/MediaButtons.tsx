import { View } from 'react-native';
import { Button } from '../../components';
import { spacing } from '../../theme';

export interface MediaState {
  microphoneOn: boolean;
  cameraOn: boolean;
  onToggleMicrophone: () => void;
  /** Absent pour une séance audio. */
  onToggleCamera?: () => void;
}

export function MediaButtons({
  microphoneOn,
  cameraOn,
  onToggleMicrophone,
  onToggleCamera,
}: MediaState) {
  return (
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
}
