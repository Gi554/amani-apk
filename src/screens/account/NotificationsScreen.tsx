import { FlatList, View } from 'react-native';
import {
  AmaniText,
  Band,
  frenchDate,
  Icon,
  IconButton,
  ListRow,
  LoadingMark,
  Notice,
  Screen,
  TextLink,
  Thumb,
  TopBar,
  type IconName,
} from '../../components';
import { borders, spacing, useTheme, type BandColor } from '../../theme';

export interface InboxItem {
  id: number;
  /** Type du serveur, par exemple `APPOINTMENT_CONFIRMED`. */
  kind: string;
  title: string;
  message: string;
  read: boolean;
  /** Date ISO. */
  createdAt: string | null;
}

export interface NotificationsScreenProps {
  items: readonly InboxItem[];
  /** Ouvre la destination et marque comme lue. */
  onOpen: (id: number) => void;
  onMarkAllRead: () => void;
  onOpenSettings: () => void;
  onBack: () => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

const look = (kind: string): { icon: IconName; color: BandColor } => {
  if (kind.startsWith('APPOINTMENT')) return { icon: 'calendar', color: 'sky' };
  if (kind === 'MESSAGE') return { icon: 'talk', color: 'rose' };
  if (kind.startsWith('SUPPORT_GROUP')) return { icon: 'group', color: 'lilac' };
  return { icon: 'bell', color: 'mango' };
};

const when = (iso: string | null): string => {
  if (!iso) return '';
  const date = new Date(iso);
  const day = frenchDate(date, { day: 'numeric', month: 'long' });
  return `${day}, ${date.getHours()} h ${String(date.getMinutes()).padStart(2, '0')}`;
};

export function NotificationsScreen({
  items,
  onOpen,
  onMarkAllRead,
  onOpenSettings,
  onBack,
  loading = false,
  error,
  onRetry,
}: NotificationsScreenProps) {
  const { colors } = useTheme();
  const unread = items.filter(({ read }) => !read).length;
  // Tant que la liste n'est pas lue, on ne peut pas dire qu'il n'y a rien.
  const unknown = items.length === 0 && (loading || Boolean(error));
  const notice = error ? (
    <Notice
      message={error}
      action={onRetry ? { label: 'Réessayer', onPress: onRetry } : undefined}
    />
  ) : null;
  return (
    <Screen scroll={false}>
      <FlatList
        data={items}
        keyExtractor={({ id }) => String(id)}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: spacing.xl }}
        ListHeaderComponent={
          <>
            <Band color="mango" top style={{ marginBottom: spacing.xs }}>
              <TopBar
                onBack={onBack}
                right={
                  <IconButton
                    icon="filter"
                    label="Choisir mes notifications"
                    onPress={onOpenSettings}
                  />
                }
              />
              <AmaniText variant="title" style={{ marginTop: spacing.lg }}>
                {unknown ? 'Notifications' : unread > 0 ? 'Du nouveau' : 'Rien de nouveau'}
              </AmaniText>
              {unread > 0 ? (
                <TextLink label="Tout marquer comme lu" onPress={onMarkAllRead} disabled={loading} />
              ) : null}
            </Band>
            {items.length > 0 && notice ? (
              <View style={{ paddingHorizontal: spacing.gutter }}>{notice}</View>
            ) : null}
          </>
        }
        ListEmptyComponent={
          <View style={{ paddingHorizontal: spacing.gutter, paddingTop: spacing.md }}>
            {loading ? (
              <LoadingMark label="Chargement des notifications" />
            ) : notice ? (
              notice
            ) : (
              <AmaniText>
                Vos rendez-vous et vos messages apparaîtront ici.
              </AmaniText>
            )}
          </View>
        }
        ItemSeparatorComponent={() => (
          <View
            style={{
              height: borders.line,
              marginHorizontal: spacing.gutter,
              backgroundColor: colors.line,
            }}
          />
        )}
        renderItem={({ item }) => {
          const { icon, color } = look(item.kind);
          return (
            <View style={{ paddingHorizontal: spacing.gutter }}>
              <ListRow
                title={item.title || item.message}
                subtitle={[item.title ? item.message : '', when(item.createdAt)]
                  .filter(Boolean)
                  .join('\n')}
                badge={item.read ? undefined : 'à lire'}
                leading={
                  <Thumb color={color}>
                    <Icon name={icon} />
                  </Thumb>
                }
                onPress={() => onOpen(item.id)}
              />
            </View>
          );
        }}
      />
    </Screen>
  );
}
