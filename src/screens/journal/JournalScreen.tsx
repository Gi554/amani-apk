import {
  AmaniText,
  Band,
  Button,
  Divided,
  Icon,
  ListRow,
  LoadingMark,
  Notice,
  Screen,
  TabBar,
  Thumb,
  type TabKey,
} from '../../components';
import { spacing } from '../../theme';
import { observeSleep } from './observation';
import type { JournalDay } from './types';
import { Weave } from './Weave';

export interface JournalScreenProps {
  entries: readonly JournalDay[];
  /** Jour local, `AAAA-MM-JJ`. */
  today: string;
  onOpenDay: (date: string) => void;
  /** Dessiner la voix du jour. */
  onCheckIn: () => void;
  onWritePage: () => void;
  onOpenPages: () => void;
  onOpenQuestionnaires: () => void;
  /** Sans cette fonction, la ligne n'est pas affichée. */
  onExport?: () => void;
  onSelectTab: (tab: TabKey) => void;
  onHelp: () => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export function JournalScreen({
  entries,
  today,
  onOpenDay,
  onCheckIn,
  onWritePage,
  onOpenPages,
  onOpenQuestionnaires,
  onExport,
  onSelectTab,
  onHelp,
  loading = false,
  error,
  onRetry,
}: JournalScreenProps) {
  const observation = observeSleep(entries);
  // Une erreur ailleurs ne doit pas cacher les jours déjà chargés.
  const hidden = entries.length === 0 && (loading || Boolean(error));
  return (
    <Screen footer={<TabBar active="journal" onSelect={onSelectTab} onHelp={onHelp} />}>
      <Band top style={{ paddingBottom: hidden ? spacing.lg : 0 }}>
        <AmaniText variant="title" style={{ marginBottom: spacing.md }}>
          Votre bande
        </AmaniText>
        {hidden && loading ? (
          <LoadingMark label="Chargement de votre carnet" />
        ) : error ? (
          <Notice
            message={error}
            action={onRetry ? { label: 'Réessayer', onPress: onRetry } : undefined}
          />
        ) : null}
        {hidden ? null : (
          <Weave
            entries={entries}
            today={today}
            onOpenDay={onOpenDay}
            onDrawToday={onCheckIn}
          />
        )}
      </Band>
      {hidden ? null : (
        <Band color="night">
          <AmaniText variant="heading" style={{ marginBottom: spacing.xs }}>
            {observation
              ? 'Après une bonne nuit, la tension descend.'
              : entries.length > 0
                ? 'Votre bande prend forme.'
                : 'Votre premier trait est à faire.'}
          </AmaniText>
          <AmaniText>
            {observation
              ? `En moyenne ${observation.afterGoodNight} sur 5, contre ${observation.afterBadNight} après une mauvaise nuit. Une observation sur ${observation.days} jours, pas un diagnostic.`
              : 'Touchez un jour pour le revoir. Un jour vide garde le fil écru, et il n’y a rien à rattraper.'}
          </AmaniText>
        </Band>
      )}
      <Band grow>
        <Button label="Écrire une page" onPress={onWritePage} />
        <Divided>
          <ListRow
            title="Mes pages"
            subtitle="Rien que pour vous"
            leading={
              <Thumb color="orchid">
                <Icon name="pen" />
              </Thumb>
            }
            onPress={onOpenPages}
          />
          <ListRow
            title="Faire le point"
            subtitle="Questionnaires courts, privés"
            leading={
              <Thumb color="palm">
                <Icon name="check" />
              </Thumb>
            }
            onPress={onOpenQuestionnaires}
          />
          {onExport ? (
            <ListRow
              title="Emporter mon carnet"
              subtitle="Un PDF protégé par mot de passe"
              leading={
                <Thumb color="mango">
                  <Icon name="download" />
                </Thumb>
              }
              onPress={onExport}
            />
          ) : null}
        </Divided>
      </Band>
    </Screen>
  );
}
