import { View } from 'react-native';
import {
  AmaniText,
  AnonymousPortrait,
  Band,
  Divided,
  HelpButton,
  Icon,
  ListRow,
  Notice,
  PressableScale,
  Screen,
  TextLink,
  Thumb,
  TopBar,
  type IconName,
} from '../../components';
import { versionLabel } from '../../services/appVersion';
import { radii, spacing, useTheme } from '../../theme';

export interface AccountScreenProps {
  /** Nom visible par les autres. */
  displayName: string;
  /** Absent tant que le choix n'est pas connu : l'écran n'affirme alors rien. */
  usesPseudonym?: boolean;
  unreadNotifications?: number;
  /** Une destination absente n'est pas affichée. */
  onEditIdentity?: () => void;
  /** Ouvre le choix du personnage. */
  onEditAvatar?: () => void;
  onOpenPrivacy?: () => void;
  onOpenNotifications?: () => void;
  onOpenLanguage?: () => void;
  /** Nom de la langue actuelle, par exemple « Français ». */
  languageName?: string;
  onOpenPayments?: () => void;
  onOpenData?: () => void;
  onLogout: () => void;
  onHelp: () => void;
  onBack: () => void;
  busy?: boolean;
  error?: string | null;
}

interface Entry {
  title: string;
  subtitle: string;
  icon: IconName;
  onPress?: () => void;
}

export function AccountScreen({
  displayName,
  usesPseudonym,
  unreadNotifications = 0,
  onEditIdentity,
  onEditAvatar,
  onOpenPrivacy,
  onOpenNotifications,
  onOpenLanguage,
  languageName,
  onOpenPayments,
  onOpenData,
  onLogout,
  onHelp,
  onBack,
  busy = false,
  error,
}: AccountScreenProps) {
  const { colors } = useTheme();
  const entries: readonly Entry[] = [
    {
      title: 'Discrétion',
      subtitle: 'Accueil, verrouillage, apparence',
      icon: 'eye',
      onPress: onOpenPrivacy,
    },
    {
      title: 'Notifications',
      subtitle:
        unreadNotifications > 0
          ? `${unreadNotifications} à lire`
          : 'Ce que vous recevez, et quand',
      icon: 'bell',
      onPress: onOpenNotifications,
    },
    {
      title: 'Langue',
      subtitle: languageName ?? 'Celle de l’application',
      icon: 'talk',
      onPress: onOpenLanguage,
    },
    {
      title: 'Paiements',
      subtitle: 'Historique et reçus',
      icon: 'calendar',
      onPress: onOpenPayments,
    },
    {
      title: 'Mes données',
      subtitle: 'Emporter ou tout effacer',
      icon: 'lock',
      onPress: onOpenData,
    },
  ];
  return (
    <Screen>
      <Band color="lavender" top>
        <TopBar onBack={onBack} right={<HelpButton onPress={onHelp} />} />
        <View style={{ alignItems: 'center', gap: spacing.sm }}>
          {onEditAvatar ? (
            <PressableScale
              onPress={onEditAvatar}
              accessibilityLabel="Changer de personnage"
              style={{ padding: 6, borderRadius: radii.round, backgroundColor: colors.paper }}
            >
              <AnonymousPortrait size={148} />
              <View
                style={{
                  position: 'absolute',
                  right: 0,
                  bottom: 0,
                  padding: spacing.xs,
                  borderRadius: radii.round,
                  backgroundColor: colors.action,
                }}
              >
                <Icon name="pen" color={colors.onAction} />
              </View>
            </PressableScale>
          ) : (
            <AnonymousPortrait size={148} />
          )}
          <View style={{ alignItems: 'center' }}>
            <AmaniText variant="title" align="center">
              {displayName}
            </AmaniText>
            {usesPseudonym === undefined ? null : (
              <AmaniText align="center">
                {usesPseudonym
                  ? 'Votre vrai nom est caché aux spécialistes'
                  : 'Votre vrai nom est visible'}
              </AmaniText>
            )}
            {onEditIdentity ? (
              <TextLink align="center" label="Modifier mon nom" onPress={onEditIdentity} />
            ) : null}
          </View>
        </View>
      </Band>
      <Band bottom grow>
        {error ? <Notice message={error} /> : null}
        <Divided>
          {entries.map(({ title, subtitle, icon, onPress }) =>
            onPress ? (
              <ListRow
                key={title}
                title={title}
                subtitle={subtitle}
                leading={
                  <Thumb>
                    <Icon name={icon} />
                  </Thumb>
                }
                onPress={onPress}
              />
            ) : null,
          )}
        </Divided>
        <View style={{ marginTop: spacing.md }}>
          <TextLink label="Me déconnecter" onPress={onLogout} disabled={busy} />
        </View>
        {versionLabel ? (
          <AmaniText
            variant="caption"
            color="inkMuted"
            align="center"
            selectable
            style={{ marginTop: spacing.lg }}
          >
            {versionLabel}
          </AmaniText>
        ) : null}
      </Band>
    </Screen>
  );
}
