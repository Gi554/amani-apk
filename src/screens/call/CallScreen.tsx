import { useEffect, useState, type ReactNode } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AmaniText, Band, Button, HelpButton, PersonPhoto, VoiceLine } from '../../components';
import { radii, spacing, useTheme } from '../../theme';
import { MediaButtons, type MediaState } from './MediaButtons';

export type CallStatus = 'connecting' | 'active' | 'reconnecting';

export interface CallScreenProps extends MediaState {
  professionalName: string;
  photoUrl: string | null;
  status: CallStatus;
  /** Image reçue. Sans elle : photo ou initiales, comme en séance audio. */
  remoteVideo?: ReactNode;
  localVideo?: ReactNode;
  elapsedMinutes: number;
  /** Durée prévue. Absente pour un appel hors rendez-vous. */
  plannedMinutes?: number;
  onEnd: () => void;
  onHelp: () => void;
}

/** Au-delà, l'attente est expliquée : rester sans nouvelles inquiète. */
const LONG_WAIT = 40_000;

const statusText: Record<Exclude<CallStatus, 'active'>, string> = {
  connecting: 'Connexion en cours',
  reconnecting: 'La connexion revient, restez là',
};

/** Rien d'autre que la personne. Le temps restant n'est jamais affiché comme une alarme. */
export function CallScreen({
  professionalName,
  photoUrl,
  status,
  remoteVideo,
  localVideo,
  elapsedMinutes,
  plannedMinutes,
  onEnd,
  onHelp,
  ...media
}: CallScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [longWait, setLongWait] = useState(false);

  useEffect(() => {
    setLongWait(false);
    if (status === 'active') return;
    const timer = setTimeout(() => setLongWait(true), LONG_WAIT);
    return () => clearTimeout(timer);
  }, [status]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.rose }}>
      <StatusBar barStyle="light-content" />
      <View style={{ flex: 1, overflow: 'hidden' }}>
        {remoteVideo ? (
          <View style={StyleSheet.absoluteFill}>{remoteVideo}</View>
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <PersonPhoto name={professionalName} uri={photoUrl} size={190} />
            <VoiceLine
              voice={{ mood: 3, energy: status === 'active' ? 3 : 1, anxiety: 2, sleep: 3 }}
              height={90}
              animated={status === 'active'}
            />
          </View>
        )}
        <View
          style={{
            position: 'absolute',
            top: insets.top + spacing.xs,
            left: spacing.gutter,
            right: spacing.gutter,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: spacing.sm,
          }}
        >
          <View
            style={{
              flexShrink: 1,
              paddingVertical: spacing.xs,
              paddingHorizontal: spacing.md,
              borderRadius: radii.round,
              backgroundColor: colors.paper,
            }}
          >
            <AmaniText variant="bodyStrong" numberOfLines={1}>
              {professionalName}
            </AmaniText>
          </View>
          <HelpButton onPress={onHelp} />
        </View>
        {media.cameraOn && localVideo ? (
          <View
            importantForAccessibility="no-hide-descendants"
            style={{
              position: 'absolute',
              right: spacing.md,
              bottom: spacing.md,
              width: 108,
              height: 108,
              borderRadius: radii.round,
              borderWidth: 5,
              borderColor: colors.paper,
              overflow: 'hidden',
            }}
          >
            {localVideo}
          </View>
        ) : null}
      </View>
      <Band color="night" bottom style={{ gap: spacing.sm }}>
        <AmaniText align="center" accessibilityLiveRegion={status === 'active' ? 'none' : 'polite'}>
          {status === 'active'
            ? `${elapsedMinutes} min${plannedMinutes ? ` sur ${plannedMinutes}` : ''}`
            : longWait
              ? 'La connexion prend du temps. Vous pouvez attendre ici, ou terminer.'
              : statusText[status]}
        </AmaniText>
        <MediaButtons {...media} />
        <Button label="Terminer" variant="outline" onPress={onEnd} />
      </Band>
    </View>
  );
}
