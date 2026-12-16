import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  Icon,
  IconButton,
  LoadingMark,
  Notice,
  PageProblem,
  Screen,
  TextLink,
  TopBar,
} from '../../components';
import { illustrationColors, radii, spacing } from '../../theme';
import { AudioPlayer, type ResourcePlayback } from './AudioPlayer';
import { lookOf, type Resource } from './kinds';

export interface ResourceScreenProps {
  resource: Resource | null;
  favorite: boolean;
  onToggleFavorite: () => void;
  /** Lecteur intégré, fichier ou lien, au choix de l'appelant. */
  onOpen: () => void;
  /** Prévient la personne qu'elle va quitter l'app. */
  opensOutside?: boolean;
  /** Pour un son : le lecteur passe devant, l'ouverture ailleurs reste possible. */
  playback?: ResourcePlayback;
  onWritePage: () => void;
  onBack: () => void;
  busy?: boolean;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export function ResourceScreen({
  resource,
  favorite,
  onToggleFavorite,
  onOpen,
  opensOutside = false,
  playback,
  onWritePage,
  onBack,
  busy = false,
  loading = false,
  error,
  onRetry,
}: ResourceScreenProps) {
  if (!resource) {
    return (
      <Screen>
        <Band color="lavender" top bottom grow>
          <TopBar onBack={onBack} />
          <View style={{ flexGrow: 1, justifyContent: 'center' }}>
            {loading ? (
              <LoadingMark label="Chargement de la ressource" />
            ) : (
              <PageProblem
                message={error ?? 'Cette ressource n’est plus disponible.'}
                onRetry={onRetry}
              />
            )}
          </View>
        </Band>
      </Screen>
    );
  }

  const look = lookOf(resource.kind);
  return (
    <Screen>
      <Band color="lavender" top>
        <TopBar
          onBack={onBack}
          right={
            <IconButton
              icon="heart"
              label={favorite ? 'Ne plus garder' : 'Garder'}
              selected={favorite}
              disabled={busy}
              onPress={onToggleFavorite}
            />
          }
        />
        {playback ? (
          <View style={{ height: spacing.lg }} />
        ) : (
          <View
            style={{
              width: 148,
              height: 148,
              marginVertical: spacing.md,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: radii.round,
              backgroundColor: illustrationColors.mango,
            }}
          >
            <Icon name={look.icon} size={80} color={illustrationColors.ink} />
          </View>
        )}
        <AmaniText>{look.label}</AmaniText>
        <AmaniText variant="title">{resource.title}</AmaniText>
      </Band>
      <Band bottom grow style={{ gap: spacing.md }}>
        {error ? <Notice message={error} /> : null}
        {resource.description ? (
          <AmaniText variant="reading">{resource.description}</AmaniText>
        ) : null}
        {playback ? (
          <View>
            <AudioPlayer playback={playback} seed={resource.id} />
            {resource.openable && opensOutside ? (
              <TextLink align="center" label="Ouvrir dans une autre application" onPress={onOpen} />
            ) : null}
          </View>
        ) : resource.openable ? (
          <View>
            <Button label={look.action} icon={look.icon} onPress={onOpen} />
            {opensOutside ? (
              <AmaniText
                variant="caption"
                color="inkMuted"
                align="center"
                style={{ marginTop: spacing.xs }}
              >
                S’ouvre en dehors d’Amani.
              </AmaniText>
            ) : null}
          </View>
        ) : null}
        <Button label="Écrire une page" variant="outline" onPress={onWritePage} />
      </Band>
    </Screen>
  );
}
