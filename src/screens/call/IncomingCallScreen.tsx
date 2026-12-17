import { useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  HelpButton,
  PersonScene,
  Screen,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';
import { PermissionNotice, type BlockedMedia } from './PermissionNotice';

export interface IncomingCallScreenProps {
  callerName: string;
  photoUrl: string | null;
  video: boolean;
  onAccept: () => void;
  onDecline: () => void;
  /** Absent : pas de bouton d'aide. */
  onHelp?: () => void;
  busy?: boolean;
  /**
   * De retour après un déverrouillage : l'appel est peut-être déjà terminé. On ne peut répondre
   * qu'une fois son état relu.
   */
  checking?: boolean;
  /** Autorisations déjà refusées. Répondre reste possible. */
  blocked?: BlockedMedia | null;
  onOpenSettings?: () => void;
}

export function IncomingCallScreen({
  callerName,
  photoUrl,
  video,
  onAccept,
  onDecline,
  onHelp,
  busy = false,
  checking = false,
  blocked = null,
  onOpenSettings,
}: IncomingCallScreenProps) {
  const { width, height, fontScale } = useWindowDimensions();
  /** Petit écran ou texte agrandi : répondre et refuser restent visibles. */
  const short = height / fontScale < 700;
  return (
    <Screen>
      <Band color="lavender" top bottom grow>
        {onHelp ? <TopBar right={<HelpButton onPress={onHelp} />} /> : null}
        <View style={{ flexGrow: 1, justifyContent: 'center', marginHorizontal: -spacing.gutter }}>
          <PersonScene name={callerName} uri={photoUrl} width={short ? 190 : Math.min(360, width)} motion="calling" />
        </View>
        <AmaniText variant="title">{callerName} vous appelle</AmaniText>
        <AmaniText
          accessibilityLiveRegion="polite"
          style={{ marginTop: spacing.xs, marginBottom: spacing.lg }}
        >
          {checking
            ? 'On vérifie que l’appel est toujours en cours.'
            : video
              ? 'En vidéo. Votre caméra restera coupée tant que vous ne l’ouvrez pas.'
              : 'En audio.'}
        </AmaniText>
        {blocked ? <PermissionNotice blocked={blocked} onOpenSettings={onOpenSettings} /> : null}
        <View style={{ gap: spacing.sm }}>
          <Button label="Répondre" icon="phone" onPress={onAccept} loading={busy || checking} />
          <Button label="Pas maintenant" variant="outline" onPress={onDecline} disabled={busy} />
        </View>
      </Band>
    </Screen>
  );
}
