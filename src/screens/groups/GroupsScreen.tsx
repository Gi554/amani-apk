import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  Divided,
  ListRow,
  LoadingMark,
  Notice,
  PageProblem,
  Screen,
  TabBar,
  TopBar,
  type TabKey,
} from '../../components';
import { spacing } from '../../theme';
import { CircleIllustration } from './CircleIllustration';
import type { InvitedGroup } from './types';

export interface GroupsScreenProps {
  groups: readonly InvitedGroup[];
  onOpen: (groupId: number) => void;
  onFindProfessional: () => void;
  onBack: () => void;
  onSelectTab: (tab: TabKey) => void;
  onHelp: () => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

/** On n'entre dans un groupe que sur invitation : l'écran le dit, au lieu de montrer un catalogue. */
export function GroupsScreen({
  groups,
  onOpen,
  onFindProfessional,
  onBack,
  onSelectTab,
  onHelp,
  loading = false,
  error,
  onRetry,
}: GroupsScreenProps) {
  const empty = !loading && !error && groups.length === 0;
  return (
    <Screen
      backdrop="quotidien"
      footer={<TabBar active="talk" onSelect={onSelectTab} onHelp={onHelp} />}
    >
      <Band top>
        <TopBar onBack={onBack} />
        <View style={{ alignItems: 'center', marginTop: -spacing.xl, marginBottom: spacing.md }}>
          <CircleIllustration width={270} />
        </View>
        <AmaniText variant="title">S’asseoir avec d’autres</AmaniText>
      </Band>
      <Band grow>
        {loading ? <LoadingMark label="Chargement de vos groupes" /> : null}
        {error && groups.length === 0 ? (
          <PageProblem message={error} onRetry={onRetry} />
        ) : error ? (
          <Notice
            message={error}
            action={onRetry ? { label: 'Réessayer', onPress: onRetry } : undefined}
          />
        ) : null}
        <Divided>
          {groups.map(({ groupId, name }) => (
            <ListRow
              key={groupId}
              title={name || 'Groupe de parole'}
              onPress={() => onOpen(groupId)}
            />
          ))}
        </Divided>
        {empty ? (
          <>
            <AmaniText variant="reading" style={{ marginBottom: spacing.md }}>
              Un spécialiste qui vous accompagne peut vous inviter dans un groupe. Le groupe
              apparaîtra ici à l’ouverture de sa première séance.
            </AmaniText>
            <Button label="Trouver quelqu’un" onPress={onFindProfessional} />
          </>
        ) : null}
      </Band>
    </Screen>
  );
}
