import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Divided,
  HelpButton,
  Icon,
  ListRow,
  Notice,
  PersonPhoto,
  Screen,
  TextLink,
  Thumb,
  TopBar,
  type IconName,
} from '../../components';
import { spacing, type BandColor } from '../../theme';

export interface AccountScreenProps {
  /** Nom visible par les autres. */
  displayName: string;
  /** Absent tant que le choix n'est pas connu : l'écran n'affirme alors rien. */
  usesPseudonym?: boolean;
  unreadNotifications?: number;
  /** Une destination absente n'est pas affichée. */
  onEditIdentity?: () => void;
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
  color: BandColor;
  onPress?: () => void;
}

export function AccountScreen({
  displayName,
  usesPseudonym,
  unreadNotifications = 0,
  onEditIdentity,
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
  const entries: readonly Entry[] = [
    {
      title: 'Discrétion',
      subtitle: 'Accueil, verrouillage, apparence',
      icon: 'eye',
      color: 'lilac',
      onPress: onOpenPrivacy,
    },
    {
      title: 'Notifications',
      subtitle:
        unreadNotifications > 0
          ? `${unreadNotifications} à lire`
          : 'Ce que vous recevez, et quand',
      icon: 'bell',
      color: 'mango',
      onPress: onOpenNotifications,
    },
    {
      title: 'Langue',
      subtitle: languageName ?? 'Celle de l’application',
      icon: 'talk',
      color: 'rose',
      onPress: onOpenLanguage,
    },
    {
      title: 'Paiements',
      subtitle: 'Historique et reçus',
      icon: 'calendar',
      color: 'sky',
      onPress: onOpenPayments,
    },
    {
      title: 'Mes données',
      subtitle: 'Emporter ou tout effacer',
      icon: 'lock',
      color: 'palm',
      onPress: onOpenData,
    },
  ];
  return (
    <Screen>
      <Band color="orchid" top>
        <TopBar onBack={onBack} right={<HelpButton onPress={onHelp} />} />
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
            marginTop: spacing.lg,
          }}
        >
          <PersonPhoto name={displayName} uri={null} size={92} />
          <View style={{ flex: 1 }}>
            <AmaniText variant="title">{displayName}</AmaniText>
            {usesPseudonym === undefined ? null : (
              <AmaniText>
                {usesPseudonym
                  ? 'Votre vrai nom est caché aux spécialistes'
                  : 'Votre vrai nom est visible'}
              </AmaniText>
            )}
            {onEditIdentity ? <TextLink label="Modifier" onPress={onEditIdentity} /> : null}
          </View>
        </View>
      </Band>
      <Band bottom grow>
        {error ? <Notice message={error} /> : null}
        <Divided>
          {entries.map(({ title, subtitle, icon, color, onPress }) =>
            onPress ? (
              <ListRow
                key={title}
                title={title}
                subtitle={subtitle}
                leading={
                  <Thumb color={color}>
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
      </Band>
    </Screen>
  );
}
