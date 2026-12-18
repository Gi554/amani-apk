import { useMemo, useState } from 'react';
import { FlatList, Pressable, useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  Band,
  ChipGroup,
  CupIllustration,
  formatPrice,
  isFree,
  LoadingMark,
  PageProblem,
  PersonBust,
  Screen,
  TabBar,
  TopBar,
  type TabKey,
} from '../../components';
import { borders, spacing } from '../../theme';
import { isSpiritual, type DirectoryProfessional } from './types';

type Filter = 'all' | 'specialists' | 'spiritual';

const filters: readonly { value: Filter; label: string }[] = [
  { value: 'all', label: 'Tous' },
  { value: 'specialists', label: 'Spécialistes' },
  { value: 'spiritual', label: 'Spirituel' },
];

export interface DirectoryScreenProps {
  professionals: readonly DirectoryProfessional[];
  onOpen: (slug: string) => void;
  onBack: () => void;
  onSelectTab: (tab: TabKey) => void;
  onHelp: () => void;
  /** Sans compte : dit tout de suite ce qui est libre et ce qui ne l'est pas. */
  visitor?: boolean;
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
  visitor = false,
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
      backdrop="quotidien"
      footer={<TabBar active="talk" onSelect={onSelectTab} onHelp={onHelp} />}
    >
      <FlatList
        data={loading || error ? [] : shown}
        keyExtractor={({ slug }) => slug}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
        ListHeaderComponent={
          <Band top>
            <TopBar onBack={onBack} />
            <AmaniText variant="title" style={{ marginBottom: visitor ? spacing.xs : spacing.md }}>
              Des gens formés pour écouter
            </AmaniText>
            {visitor ? (
              <AmaniText style={{ marginBottom: spacing.md }}>
                Prenez le temps de regarder. Le compte ne sert que pour écrire ou réserver.
              </AmaniText>
            ) : null}
            <ChipGroup
              accessibilityLabel="Type d’accompagnement"
              options={filters}
              selected={[filter]}
              onToggle={setFilter}
            />
          </Band>
        }
        ListEmptyComponent={
          <Band grow>
            {loading ? (
              <LoadingMark label="Chargement de l’annuaire" />
            ) : error ? (
              <PageProblem message={error} onRetry={onRetry} />
            ) : (
              <View style={{ gap: spacing.lg, paddingVertical: spacing.lg }}>
                <CupIllustration />
                <AmaniText align="center">
                  {filter === 'all'
                    ? 'Personne n’est disponible pour le moment. Revenez un peu plus tard.'
                    : 'Personne ici pour le moment. Essayez « Tous ».'}
                </AmaniText>
              </View>
            )}
          </Band>
        }
        renderItem={({ item }) => <ProfessionalBand professional={item} onOpen={onOpen} />}
      />
    </Screen>
  );
}

interface ProfessionalBandProps {
  professional: DirectoryProfessional;
  onOpen: (slug: string) => void;
}

function ProfessionalBand({ professional, onOpen }: ProfessionalBandProps) {
  const { slug, name, specialty, role, languages, price, currency, photoUrl, available } =
    professional;
  const job = specialty || (isSpiritual(role) ? 'Accompagnement spirituel' : 'Spécialiste');
  const cost = price && !isFree(price) ? formatPrice(price, currency) : 'Gratuit';
  const languagesText = languages.join(', ');
  const { width, fontScale } = useWindowDimensions();
  /** Grand texte : le portrait passe dessous, pour ne jamais cacher le prix. */
  const stacked = width / fontScale < 260;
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
          color="lavender"
          style={{
            flexDirection: stacked ? 'column' : 'row',
            gap: stacked ? 0 : spacing.xs,
            marginBottom: borders.line,
            paddingTop: 0,
            paddingRight: 0,
            paddingBottom: 0,
            opacity: pressed ? 0.8 : 1,
          }}
        >
          <View
            style={{
              ...(stacked ? { paddingRight: spacing.gutter } : { flex: 1 }),
              justifyContent: 'center',
              paddingVertical: spacing.md,
            }}
          >
            <AmaniText variant="heading">{name}</AmaniText>
            <AmaniText>{job}</AmaniText>
            {languagesText ? <AmaniText>{languagesText}</AmaniText> : null}
            <AmaniText variant="bodyStrong" style={{ marginTop: spacing.xs }}>
              {available ? cost : 'Indisponible en ce moment'}
            </AmaniText>
          </View>
          <View style={stacked ? { alignSelf: 'flex-end', marginTop: -spacing.md } : null}>
            <PersonBust name={name} uri={photoUrl} />
          </View>
        </Band>
      )}
    </Pressable>
  );
}
