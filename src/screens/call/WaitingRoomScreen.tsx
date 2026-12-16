import type { ReactNode } from 'react';
import { View } from 'react-native';
import { AmaniText, Band, Button, HelpButton, Icon, Notice, Screen, TopBar } from '../../components';
import { radii, spacing, useTheme } from '../../theme';
import { MediaButtons, type MediaState } from './MediaButtons';

export interface WaitingRoomScreenProps extends MediaState {
  professionalName: string;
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
  /** Par exemple une autorisation refusée. */
  error?: string | null;
  /** Réglages du téléphone, si une autorisation est bloquée. */
  onOpenSettings?: () => void;
}

const PREVIEW = 250;

/** Micro et caméra sont coupés à l'arrivée : c'est à l'appelant de partir de là. */
export function WaitingRoomScreen({
  professionalName,
  time,
  displayName,
  preview,
  onEnter,
  onBack,
  onHelp,
  connecting = false,
  error,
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
          <PreviewFrame>{media.cameraOn ? preview : null}</PreviewFrame>
        </View>
        <AmaniText variant="title">{`${professionalName}, à ${time}`}</AmaniText>
        <AmaniText style={{ marginTop: spacing.xs, marginBottom: spacing.md }}>
          {`Vous apparaîtrez sous le nom « ${displayName} ».`}
        </AmaniText>
        {error ? (
          <Notice
            message={error}
            action={
              onOpenSettings
                ? { label: 'Ouvrir les réglages', onPress: onOpenSettings }
                : undefined
            }
          />
        ) : null}
        <View style={{ gap: spacing.sm }}>
          {/* Le choix du haut-parleur ne sert qu'une fois l'appel commencé. */}
          <MediaButtons {...media} onToggleSpeaker={undefined} />
          <Button label="On y va" onPress={onEnter} loading={connecting} />
        </View>
      </Band>
    </Screen>
  );
}

function PreviewFrame({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      style={{
        width: PREVIEW,
        height: PREVIEW,
        borderRadius: radii.round,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.line,
      }}
    >
      {children ?? <Icon name="person" size={96} />}
    </View>
  );
}
