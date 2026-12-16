import { View } from 'react-native';
import { AmaniText, Band, Button, PersonScene, Screen } from '../../components';
import { spacing } from '../../theme';

export interface IncomingCallScreenProps {
  callerName: string;
  photoUrl: string | null;
  video: boolean;
  onAccept: () => void;
  onDecline: () => void;
  busy?: boolean;
}

export function IncomingCallScreen({
  callerName,
  photoUrl,
  video,
  onAccept,
  onDecline,
  busy = false,
}: IncomingCallScreenProps) {
  return (
    <Screen>
      <Band color="lavender" top bottom grow>
        <View style={{ flexGrow: 1, justifyContent: 'center', marginHorizontal: -spacing.gutter }}>
          <PersonScene name={callerName} uri={photoUrl} width={360} motion="calling" />
        </View>
        <AmaniText variant="title">{callerName} vous appelle</AmaniText>
        <AmaniText style={{ marginTop: spacing.xs, marginBottom: spacing.lg }}>
          {video
            ? 'En vidéo. Votre caméra restera coupée tant que vous ne l’ouvrez pas.'
            : 'En audio.'}
        </AmaniText>
        <View style={{ gap: spacing.sm }}>
          <Button label="Répondre" icon="phone" onPress={onAccept} loading={busy} />
          <Button label="Pas maintenant" variant="outline" onPress={onDecline} disabled={busy} />
        </View>
      </Band>
    </Screen>
  );
}
