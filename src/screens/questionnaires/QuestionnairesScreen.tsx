import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Divided,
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
    ? new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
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
  const idle = loading || Boolean(error);
  return (
    <Screen footer={<TabBar active="journal" onSelect={onSelectTab} onHelp={onHelp} />}>
      <Band color="lilac" top>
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
        {idle ? null : questionnaires.length > 0 ? (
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
        ) : (
          <AmaniText>Aucun questionnaire n’est ouvert pour le moment.</AmaniText>
        )}
        {!idle && results.length > 0 ? (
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
