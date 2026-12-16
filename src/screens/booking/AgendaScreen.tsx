import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  capitalize,
  Divided,
  ListRow,
  LoadingMark,
  PageProblem,
  PersonPhoto,
  Screen,
  StoolIllustration,
  TabBar,
  TopBar,
  type TabKey,
} from '../../components';
import { spacing } from '../../theme';
import { hour, isActive, modeLabel, moment, shortDay, statusLabel } from './format';
import type { Consultation } from './types';

export interface AgendaScreenProps {
  consultations: readonly Consultation[];
  onOpen: (id: number) => void;
  onFindProfessional: () => void;
  onBack: () => void;
  onSelectTab: (tab: TabKey) => void;
  onHelp: () => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

const time = ({ date }: Consultation) => (date ? Date.parse(date) : Number.MAX_SAFE_INTEGER);

export function AgendaScreen({
  consultations,
  onOpen,
  onFindProfessional,
  onBack,
  onSelectTab,
  onHelp,
  loading = false,
  error,
  onRetry,
}: AgendaScreenProps) {
  const upcoming = consultations
    .filter(({ status }) => isActive(status))
    .sort((a, b) => time(a) - time(b));
  const past = consultations
    .filter(({ status }) => !isActive(status))
    .sort((a, b) => time(b) - time(a));
  const next = upcoming[0];
  const idle = loading || Boolean(error);

  const row = (consultation: Consultation) => {
    const { id, mode, date, professionalName, photoUrl } = consultation;
    return (
      <ListRow
        key={id}
        title={date ? moment(date) : 'Date à fixer'}
        subtitle={[professionalName, modeLabel(mode), statusLabel(consultation)]
          .filter(Boolean)
          .join('. ')}
        leading={
          professionalName ? <PersonPhoto name={professionalName} uri={photoUrl ?? null} /> : undefined
        }
        onPress={() => onOpen(id)}
      />
    );
  };

  return (
    <Screen footer={<TabBar active="talk" onSelect={onSelectTab} onHelp={onHelp} />}>
      <Band color="lavender" top>
        <TopBar onBack={onBack} />
        {idle || next ? null : (
          <View style={{ alignItems: 'center', paddingVertical: spacing.lg }}>
            <StoolIllustration width={230} />
          </View>
        )}
        <AmaniText variant="title" style={{ marginTop: spacing.md }}>
          {idle
            ? 'Votre agenda'
            : next
              ? next.date
                ? `${capitalize(shortDay(next.date))} à ${hour(next.date)}`
                : 'Une date à fixer'
              : 'Rien de prévu'}
        </AmaniText>
      </Band>
      <Band grow>
        {loading ? <LoadingMark label="Chargement de votre agenda" /> : null}
        {error ? (
          <PageProblem message={error} onRetry={onRetry} />
        ) : null}
        {idle ? null : (
          <>
            {next ? <Divided>{upcoming.map(row)}</Divided> : null}
            <Button
              label={next ? 'Prendre un autre moment' : 'Trouver quelqu’un'}
              variant={next ? 'outline' : 'primary'}
              onPress={onFindProfessional}
              style={{ marginTop: next ? spacing.md : 0 }}
            />
            {past.length > 0 ? (
              <>
                <AmaniText variant="heading" style={{ marginTop: spacing.xl }}>
                  Passés
                </AmaniText>
                <Divided>{past.map(row)}</Divided>
              </>
            ) : null}
          </>
        )}
      </Band>
    </Screen>
  );
}
