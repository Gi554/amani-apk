import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  capitalize,
  Divided,
  ListRow,
  LoadingMark,
  Notice,
  Screen,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';
import { longDate } from './dates';
import type { JournalPage } from './types';

export interface PagesScreenProps {
  /** Déjà triées : épinglées d'abord, puis les plus récentes. */
  pages: readonly JournalPage[];
  onOpen: (id: number) => void;
  onCreate: () => void;
  onBack: () => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export function PagesScreen({
  pages,
  onOpen,
  onCreate,
  onBack,
  loading = false,
  error,
  onRetry,
}: PagesScreenProps) {
  return (
    <Screen backdrop="formes">
      <Band top>
        <TopBar onBack={onBack} />
        <View style={{ minHeight: spacing.xxl }} />
        <AmaniText variant="title">Vos pages</AmaniText>
      </Band>
      <Band bottom grow style={{ gap: spacing.md }}>
        {loading ? <LoadingMark label="Chargement de vos pages" /> : null}
        {error ? (
          <Notice
            message={error}
            action={onRetry ? { label: 'Réessayer', onPress: onRetry } : undefined}
          />
        ) : null}
        {!loading && !error && pages.length === 0 ? (
          <AmaniText>
            Aucune page pour l’instant. Une phrase suffit, et personne d’autre ne la lira.
          </AmaniText>
        ) : null}
        <Divided>
          {pages.map(({ id, title, content, date, pinned }) => (
            <ListRow
              key={id}
              title={title || content.slice(0, 40)}
              subtitle={`${capitalize(longDate(date))}${pinned ? ', épinglée' : ''}`}
              onPress={() => onOpen(id)}
            />
          ))}
        </Divided>
        <Button label="Nouvelle page" onPress={onCreate} />
      </Band>
    </Screen>
  );
}
