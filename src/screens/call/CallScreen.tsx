import { useEffect, useState, type ReactNode } from 'react';
import { ScrollView, StatusBar, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AmaniText,
  Band,
  Button,
  HelpButton,
  Notice,
  PersonScene,
  VoiceLine,
  type SceneMotion,
} from '../../components';
import { radii, sizes, spacing, useTheme } from '../../theme';
import { MediaButtons, type MediaState } from './MediaButtons';
import { PermissionNotice, type BlockedMedia } from './PermissionNotice';

export type CallStatus = 'waiting' | 'connecting' | 'active' | 'reconnecting';

export interface CallScreenProps extends MediaState {
  professionalName: string;
  photoUrl: string | null;
  status: CallStatus;
  /** Image reçue. Sans elle : photo ou dessin, comme en séance audio. */
  remoteVideo?: ReactNode;
  localVideo?: ReactNode;
  elapsedMinutes: number;
  /** Durée prévue. Absente pour un appel hors rendez-vous. */
  plannedMinutes?: number;
  /** Demander d'abord confirmation avec `EndCallSheet`. */
  onEnd: () => void;
  onHelp: () => void;
  /** Par exemple un micro refusé. L'appel continue. */
  error?: string | null;
  /** Autorisations refusées par le téléphone. L'appel continue. */
  blocked?: BlockedMedia | null;
  onOpenSettings?: () => void;
}

/** En dessous, la photo rapetisse pour laisser la place au nom et aux boutons. */
const SHORT_SCREEN = 800;

/** Au-delà, l'attente est expliquée : rester sans nouvelles inquiète. */
const LONG_WAIT = 40_000;

const statusText: Record<Exclude<CallStatus, 'active'>, string> = {
  waiting: 'En attente de votre spécialiste',
  connecting: 'Connexion en cours',
  reconnecting: 'La connexion revient, restez là',
};

/** Les ondes s'arrêtent quand la connexion est perdue : l'image dit la même chose que le texte. */
const sceneMotion: Record<CallStatus, SceneMotion> = {
  waiting: 'waiting',
  connecting: 'waiting',
  active: 'talking',
  reconnecting: 'still',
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
  error,
  blocked = null,
  onOpenSettings,
  ...media
}: CallScreenProps) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const { height, fontScale } = useWindowDimensions();
  const short = height < SHORT_SCREEN;
  const warned = Boolean(error) || blocked !== null;
  /** Petit écran ou texte agrandi : un avertissement prend la place du dessin. */
  const cramped = warned && height / fontScale < 700;
  const [longWait, setLongWait] = useState(false);

  useEffect(() => {
    setLongWait(false);
    if (status === 'active') return;
    const timer = setTimeout(() => setLongWait(true), LONG_WAIT);
    return () => clearTimeout(timer);
  }, [status]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.lavender }}>
      <StatusBar
        barStyle={remoteVideo || scheme === 'dark' ? 'light-content' : 'dark-content'}
      />
      <View style={{ flex: 1, overflow: 'hidden' }}>
        {remoteVideo ? (
          <View style={StyleSheet.absoluteFill}>{remoteVideo}</View>
        ) : cramped ? null : (
          <View
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              paddingTop: insets.top + sizes.touch + spacing.md,
            }}
          >
            <PersonScene
              name={professionalName}
              uri={photoUrl}
              width={short ? 230 : 340}
              motion={sceneMotion[status]}
            />
            <VoiceLine
              voice={{ mood: 3, energy: status === 'active' ? 4 : 1, anxiety: 2, sleep: 5 }}
              height={short ? 64 : 110}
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
      <Band color="night" tone="call" bottom style={{ gap: spacing.md }}>
        <AmaniText
          variant="bodyStrong"
          align="center"
          accessibilityLiveRegion={status === 'active' ? 'none' : 'polite'}
        >
          {status === 'active'
            ? `${elapsedMinutes} min${plannedMinutes ? ` sur ${plannedMinutes}` : ''}`
            : longWait
              ? status === 'waiting'
                ? 'Pas encore de réponse. Vous pouvez attendre ici, ou revenir plus tard.'
                : 'La connexion prend du temps. Vous pouvez attendre ici, ou terminer.'
              : statusText[status]}
        </AmaniText>
        {warned ? (
          // L'écran ne défile pas : seul l'avertissement défile, « Terminer » reste visible.
          <ScrollView style={{ flexGrow: 0, maxHeight: height * 0.22 }}>
            {error ? <Notice message={error} /> : null}
            {blocked ? (
              <PermissionNotice blocked={blocked} onOpenSettings={onOpenSettings} />
            ) : null}
          </ScrollView>
        ) : null}
        <MediaButtons {...media} />
        <Button label="Terminer" icon="phone" onPress={onEnd} />
      </Band>
    </View>
  );
}
