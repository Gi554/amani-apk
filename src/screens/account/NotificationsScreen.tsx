import { FlatList, View } from 'react-native';
import {
  AmaniText,
  Band,
  BellIllustration,
  frenchDate,
  frenchTime,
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
import { borders, spacing, useTheme } from '../../theme';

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

const iconOf = (kind: string): IconName => {
  if (kind.startsWith('APPOINTMENT')) return 'calendar';
  if (kind === 'MESSAGE') return 'talk';
  if (kind.startsWith('SUPPORT_GROUP')) return 'group';
  return 'bell';
};

const when = (iso: string | null): string => {
  if (!iso) return '';
  const date = new Date(iso);
  const day = frenchDate(date, { day: 'numeric', month: 'long' });
  return `${day}, ${frenchTime(date)}`;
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
    <Screen scroll={false} backdrop={items.length === 0 && !unknown ? 'copains' : undefined}>
      <FlatList
        data={items}
        keyExtractor={({ id }) => String(id)}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: spacing.xl }}
        ListHeaderComponent={
          <>
            <Band color="lavender" top style={{ marginBottom: spacing.xs }}>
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
              <View style={{ gap: spacing.lg, paddingTop: spacing.xl }}>
                <BellIllustration />
                <AmaniText align="center">
                  Vos rendez-vous et vos messages apparaîtront ici.
                </AmaniText>
              </View>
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
          const icon = iconOf(item.kind);
          return (
            <View style={{ paddingHorizontal: spacing.gutter }}>
              <ListRow
                title={item.title || item.message}
                subtitle={[item.title ? item.message : '', when(item.createdAt)]
                  .filter(Boolean)
                  .join('\n')}
                badge={item.read ? undefined : 'à lire'}
                leading={
                  <Thumb>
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
