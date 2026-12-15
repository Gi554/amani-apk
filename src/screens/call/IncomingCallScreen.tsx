import { View } from 'react-native';
import { AmaniText, Band, Button, PersonPhoto, Screen } from '../../components';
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
      <Band color="rose" top bottom grow>
        <View style={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center' }}>
          <PersonPhoto name={callerName} uri={photoUrl} size={190} />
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
