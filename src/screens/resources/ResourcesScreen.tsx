import { useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import {
  AmaniText,
  Band,
  ChipGroup,
  Icon,
  ListRow,
  LoadingMark,
  Notice,
  Screen,
  TabBar,
  TextField,
  Thumb,
  TopBar,
  type TabKey,
} from '../../components';
import { borders, spacing, useTheme } from '../../theme';
import { lookOf, type Resource } from './kinds';

type Filter = 'all' | 'read' | 'listen' | 'watch' | 'favorites';

const filters: readonly { value: Filter; label: string }[] = [
  { value: 'all', label: 'Tout' },
  { value: 'read', label: 'Lire' },
  { value: 'listen', label: 'Écouter' },
  { value: 'watch', label: 'Regarder' },
  { value: 'favorites', label: 'Gardés' },
];
const kindsOf: Partial<Record<Filter, readonly string[]>> = {
  read: ['DOCUMENT'],
  listen: ['AUDIO', 'PODCAST'],
  watch: ['VIDEO', 'IMAGE'],
};

/** Recherche sans tenir compte des accents ni des majuscules. */
const simplify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

export interface ResourcesScreenProps {
  resources: readonly Resource[];
  favoriteIds: readonly number[];
  onOpen: (id: number) => void;
  onBack: () => void;
  onSelectTab: (tab: TabKey) => void;
  onHelp: () => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export function ResourcesScreen({
  resources,
  favoriteIds,
  onOpen,
  onBack,
  onSelectTab,
  onHelp,
  loading = false,
  error,
  onRetry,
}: ResourcesScreenProps) {
  const { colors } = useTheme();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const shown = useMemo(() => {
    const words = simplify(query.trim());
    return resources.filter(({ id, kind, title, description }) => {
      if (filter === 'favorites' && !favoriteIds.includes(id)) return false;
      const kinds = kindsOf[filter];
      if (kinds && !kinds.includes(kind)) return false;
      return !words || simplify(`${title} ${description}`).includes(words);
    });
  }, [favoriteIds, filter, query, resources]);
  const empty = resources.length === 0;
  const notice = error ? (
    <Notice
      message={error}
      action={onRetry ? { label: 'Réessayer', onPress: onRetry } : undefined}
    />
  ) : null;

  return (
    <Screen
      scroll={false}
      footer={<TabBar active="breathe" onSelect={onSelectTab} onHelp={onHelp} />}
    >
      <FlatList
        data={shown}
        keyExtractor={({ id }) => String(id)}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: spacing.lg }}
        ListHeaderComponent={
          <>
            <Band color="palm" top style={{ marginBottom: spacing.sm }}>
              <TopBar onBack={onBack} />
              <AmaniText variant="title" style={{ marginBottom: spacing.sm }}>
                Lire et écouter
              </AmaniText>
              <TextField
                label="Chercher"
                value={query}
                onChangeText={setQuery}
                placeholder="Sommeil, colère, deuil"
                returnKeyType="search"
                autoCorrect={false}
              />
              <ChipGroup
                accessibilityLabel="Type de ressource"
                options={filters}
                selected={[filter]}
                onToggle={setFilter}
              />
            </Band>
            {notice && !empty ? (
              <View style={{ paddingHorizontal: spacing.gutter }}>{notice}</View>
            ) : null}
          </>
        }
        ListEmptyComponent={
          <View style={{ paddingHorizontal: spacing.gutter, paddingTop: spacing.sm }}>
            {loading && empty ? (
              <LoadingMark label="Chargement des ressources" />
            ) : notice && empty ? (
              notice
            ) : filter === 'favorites' && (loading || error) ? null : (
              <AmaniText>
                {filter === 'favorites' && !query
                  ? 'Rien de gardé pour l’instant. Touchez le cœur d’une ressource pour la retrouver ici.'
                  : 'Rien ne correspond. Essayez un autre mot, ou « Tout ».'}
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
          const look = lookOf(item.kind);
          return (
            <View style={{ paddingHorizontal: spacing.gutter }}>
              <ListRow
                title={item.title}
                subtitle={`${look.label}${favoriteIds.includes(item.id) ? ', gardé' : ''}`}
                leading={
                  <Thumb color={look.color}>
                    <Icon name={look.icon} />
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
