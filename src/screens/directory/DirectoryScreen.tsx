import { useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import {
  AmaniText,
  Band,
  ChipGroup,
  formatPrice,
  isFree,
  LoadingMark,
  Notice,
  PersonPhoto,
  Screen,
  TabBar,
  TopBar,
  type TabKey,
} from '../../components';
import { spacing, type BandColor } from '../../theme';
import { isSpiritual, type DirectoryProfessional } from './types';

type Filter = 'all' | 'specialists' | 'spiritual';

const filters: readonly { value: Filter; label: string }[] = [
  { value: 'all', label: 'Tous' },
  { value: 'specialists', label: 'Spécialistes' },
  { value: 'spiritual', label: 'Spirituel' },
];
const bands: readonly BandColor[] = ['rose', 'sky', 'mango', 'orchid'];

export interface DirectoryScreenProps {
  professionals: readonly DirectoryProfessional[];
  onOpen: (slug: string) => void;
  onBack: () => void;
  onSelectTab: (tab: TabKey) => void;
  onHelp: () => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

/** Prix et métier visibles avant d'ouvrir un profil. Ni note, ni étoile, ni rareté. */
export function DirectoryScreen({
  professionals,
  onOpen,
  onBack,
  onSelectTab,
  onHelp,
  loading = false,
  error,
  onRetry,
}: DirectoryScreenProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const shown = useMemo(
    () =>
      professionals.filter(
        ({ role }) => filter === 'all' || isSpiritual(role) === (filter === 'spiritual'),
      ),
    [filter, professionals],
  );

  return (
    <Screen
      scroll={false}
      footer={<TabBar active="talk" onSelect={onSelectTab} onHelp={onHelp} />}
    >
      <FlatList
        data={loading || error ? [] : shown}
        keyExtractor={({ slug }) => slug}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
        ListHeaderComponent={
          <Band color="lilac" top>
            <TopBar onBack={onBack} />
            <AmaniText variant="title" style={{ marginBottom: spacing.md }}>
              Des gens formés pour écouter
            </AmaniText>
            <ChipGroup
              accessibilityLabel="Type d’accompagnement"
              options={filters}
              selected={[filter]}
              onToggle={setFilter}
            />
          </Band>
        }
        ListEmptyComponent={
          <Band>
            {loading ? (
              <LoadingMark label="Chargement de l’annuaire" />
            ) : error ? (
              <Notice
                message={error}
                action={onRetry ? { label: 'Réessayer', onPress: onRetry } : undefined}
              />
            ) : (
              <AmaniText>
                {filter === 'all'
                  ? 'Personne n’est disponible pour le moment. Revenez un peu plus tard.'
                  : 'Personne ici pour le moment. Essayez « Tous ».'}
              </AmaniText>
            )}
          </Band>
        }
        renderItem={({ item, index }) => (
          <ProfessionalBand
            professional={item}
            color={bands[index % bands.length] ?? 'rose'}
            onOpen={onOpen}
          />
        )}
      />
    </Screen>
  );
}

interface ProfessionalBandProps {
  professional: DirectoryProfessional;
  color: BandColor;
  onOpen: (slug: string) => void;
}

function ProfessionalBand({ professional, color, onOpen }: ProfessionalBandProps) {
  const { slug, name, specialty, role, languages, price, currency, photoUrl, available } =
    professional;
  const job = specialty || (isSpiritual(role) ? 'Accompagnement spirituel' : 'Spécialiste');
  const cost = price && !isFree(price) ? formatPrice(price, currency) : 'Gratuit';
  const languagesText = languages.join(', ');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[name, job, languagesText, cost, available ? '' : 'indisponible']
        .filter(Boolean)
        .join(', ')}
      accessibilityHint="Ouvre le profil"
      onPress={() => onOpen(slug)}
    >
      {({ pressed }) => (
        <Band
          color={color}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
            minHeight: 164,
            opacity: pressed ? 0.8 : 1,
          }}
        >
          <View style={{ flex: 1 }}>
            <AmaniText variant="heading">{name}</AmaniText>
            <AmaniText>{job}</AmaniText>
            {languagesText ? <AmaniText>{languagesText}</AmaniText> : null}
            <AmaniText variant="bodyStrong" style={{ marginTop: spacing.xs }}>
              {available ? cost : 'Indisponible en ce moment'}
            </AmaniText>
          </View>
          <PersonPhoto name={name} uri={photoUrl} size={108} />
        </Band>
      )}
    </Pressable>
  );
}
