import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Divided,
  frenchDate,
  ListRow,
  LoadingMark,
  Notice,
  Screen,
  TabBar,
  TopBar,
  VoiceLine,
  type TabKey,
} from '../../components';
import { spacing } from '../../theme';
import type { QuestionnaireResult, QuestionnaireSummary } from './types';

export interface QuestionnairesScreenProps {
  questionnaires: readonly QuestionnaireSummary[];
  results: readonly QuestionnaireResult[];
  onStart: (slug: string) => void;
  onOpenResult: (id: number) => void;
  onBack: () => void;
  onSelectTab: (tab: TabKey) => void;
  onHelp: () => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export const resultDate = (iso: string | null): string =>
  iso
    ? frenchDate(new Date(iso), { day: 'numeric', month: 'long', year: 'numeric' })
    : 'Date inconnue';

export function QuestionnairesScreen({
  questionnaires,
  results,
  onStart,
  onOpenResult,
  onBack,
  onSelectTab,
  onHelp,
  loading = false,
  error,
  onRetry,
}: QuestionnairesScreenProps) {
  return (
    <Screen
      backdrop="formes"
      footer={<TabBar active="journal" onSelect={onSelectTab} onHelp={onHelp} />}
    >
      <Band top>
        <TopBar onBack={onBack} />
        <View style={{ marginHorizontal: -spacing.gutter }}>
          <VoiceLine voice={{ mood: 3, energy: 4, anxiety: 2, sleep: 5 }} height={120} animated />
        </View>
        <AmaniText variant="title">Faire le point</AmaniText>
        <AmaniText variant="reading" style={{ marginTop: spacing.xs }}>
          Quelques questions sur vos derniers jours. C’est un repère, pas un diagnostic.
        </AmaniText>
      </Band>
      <Band grow>
        {loading ? <LoadingMark label="Chargement des questionnaires" /> : null}
        {error ? (
          <Notice
            message={error}
            action={onRetry ? { label: 'Réessayer', onPress: onRetry } : undefined}
          />
        ) : null}
        {loading ? null : questionnaires.length > 0 ? (
          <Divided>
            {questionnaires.map(({ slug, title, description }) => (
              <ListRow
                key={slug}
                title={title}
                subtitle={description}
                onPress={() => onStart(slug)}
              />
            ))}
          </Divided>
        ) : error ? null : (
          <AmaniText>Aucun questionnaire n’est ouvert pour le moment.</AmaniText>
        )}
        {!loading && results.length > 0 ? (
          <>
            <AmaniText variant="heading" style={{ marginTop: spacing.xl }}>
              Déjà faits
            </AmaniText>
            <Divided>
              {results.map(({ id, title, date, visibility }) => (
                <ListRow
                  key={id}
                  title={title}
                  subtitle={`${resultDate(date)}, ${visibility === 'PRIVATE' ? 'privé' : 'partagé'}`}
                  onPress={() => onOpenResult(id)}
                />
              ))}
            </Divided>
          </>
        ) : null}
      </Band>
    </Screen>
  );
}
