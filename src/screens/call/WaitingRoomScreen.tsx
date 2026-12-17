import type { ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  AnonymousPortrait,
  Band,
  Button,
  HelpButton,
  Notice,
  PersonPhoto,
  PersonScene,
  Screen,
  TopBar,
} from '../../components';
import { radii, spacing, useTheme } from '../../theme';
import { MediaButtons, type MediaState } from './MediaButtons';
import { PermissionNotice, type BlockedMedia } from './PermissionNotice';

export interface WaitingRoomScreenProps extends MediaState {
  professionalName: string;
  /** Photo du spécialiste. Absente : un dessin la remplace. */
  photoUrl?: string | null;
  /** Heure mise en forme par `frenchTime`, par exemple « 14 h 30 ». */
  time: string;
  /** Nom sous lequel la personne apparaît : le pseudonyme s'il est actif. */
  displayName: string;
  /** Aperçu de la caméra, affiché seulement si elle est ouverte. */
  preview?: ReactNode;
  onEnter: () => void;
  onBack: () => void;
  onHelp: () => void;
  connecting?: boolean;
  error?: string | null;
  /** Autorisations refusées par le téléphone. On peut entrer quand même. */
  blocked?: BlockedMedia | null;
  /** Réglages du téléphone, si une autorisation est bloquée. */
  onOpenSettings?: () => void;
}

/** Sur un petit téléphone, le dessin se réduit pour laisser le bouton d'entrée à l'écran. */
const SHORT_SCREEN = 800;

/** Micro et caméra sont coupés à l'arrivée : c'est à l'appelant de partir de là. */
export function WaitingRoomScreen({
  professionalName,
  photoUrl = null,
  time,
  displayName,
  preview,
  onEnter,
  onBack,
  onHelp,
  connecting = false,
  error,
  blocked = null,
  onOpenSettings,
  ...media
}: WaitingRoomScreenProps) {
  return (
    <Screen darkTop>
      <Band color="night" tone="call" top bottom grow>
        <TopBar onBack={onBack} right={<HelpButton onPress={onHelp} />} />
        <View
          style={{
            flexGrow: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: spacing.lg,
          }}
        >
          <Meeting
            professionalName={professionalName}
            photoUrl={photoUrl}
            preview={media.cameraOn ? preview : null}
          />
        </View>
        <AmaniText variant="title">{`${professionalName}, à ${time}`}</AmaniText>
        <AmaniText style={{ marginTop: spacing.xs, marginBottom: spacing.md }}>
          {`Vous apparaîtrez sous le nom « ${displayName} ».`}
        </AmaniText>
        {error ? (
          <Notice
            message={error}
            action={
              onOpenSettings && !blocked
                ? { label: 'Ouvrir les réglages', onPress: onOpenSettings }
                : undefined
            }
          />
        ) : null}
        {blocked ? <PermissionNotice blocked={blocked} onOpenSettings={onOpenSettings} /> : null}
        <View style={{ gap: spacing.md }}>
          {/* Le choix du haut-parleur ne sert qu'une fois l'appel commencé. */}
          <MediaButtons {...media} onToggleSpeaker={undefined} />
          <Button label="On y va" onPress={onEnter} loading={connecting} />
        </View>
      </Band>
    </Screen>
  );
}

interface MeetingProps {
  professionalName: string;
  photoUrl: string | null;
  /** Image de la caméra. Sans elle, vous restez un personnage sans visage. */
  preview: ReactNode;
}

/** Vous et votre spécialiste, déjà ensemble. Caméra ouverte, votre image passe au premier plan. */
function Meeting({ professionalName, photoUrl, preview }: MeetingProps) {
  const { colors } = useTheme();
  const scene = useWindowDimensions().height < SHORT_SCREEN ? 220 : 312;
  const large = scene * 0.79;
  const small = scene * 0.31;
  const frame = {
    borderRadius: radii.round,
    borderWidth: 6,
    borderColor: colors.paper,
    overflow: 'hidden',
  } as const;
  const corner = { position: 'absolute', right: 0, bottom: 0 } as const;
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      style={{ width: scene, height: scene * 0.82, alignItems: 'center', justifyContent: 'center' }}
    >
      {preview ? (
        <>
          <View style={{ ...frame, width: large, height: large }}>{preview}</View>
          <View style={{ ...frame, ...corner }}>
            <PersonPhoto name={professionalName} uri={photoUrl} size={small} />
          </View>
        </>
      ) : (
        <>
          <PersonScene name={professionalName} uri={photoUrl} width={scene} motion="waiting" />
          <View style={{ ...frame, ...corner }}>
            <AnonymousPortrait size={small} />
          </View>
        </>
      )}
    </View>
  );
}
