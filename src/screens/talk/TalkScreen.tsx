import { View } from 'react-native';
import {
  AmaniText,
  Band,
  BubblesIllustration,
  Button,
  Divided,
  Icon,
  IconButton,
  ListRow,
  LoadingMark,
  Notice,
  PageProblem,
  PersonPhoto,
  Screen,
  TabBar,
  Thumb,
  TopBar,
  type TabKey,
} from '../../components';
import { spacing } from '../../theme';
import type { ConversationSummary } from './types';

export interface TalkScreenProps {
  conversations: readonly ConversationSummary[];
  onOpenConversation: (id: string) => void;
  onFindProfessional: () => void;
  onOpenAgenda: () => void;
  /** Sans cette fonction, la ligne n'est pas affichée. */
  onOpenGroups?: () => void;
  /** Sans cette fonction, la ligne n'est pas affichée. */
  onOpenRequests?: () => void;
  onSelectTab: (tab: TabKey) => void;
  onHelp: () => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

/** Une seule porte pour trouver quelqu'un, écrire et se réunir. */
export function TalkScreen({
  conversations,
  onOpenConversation,
  onFindProfessional,
  onOpenAgenda,
  onOpenGroups,
  onOpenRequests,
  onSelectTab,
  onHelp,
  loading = false,
  error,
  onRetry,
}: TalkScreenProps) {
  return (
    <Screen
      backdrop="quotidien"
      footer={<TabBar active="talk" onSelect={onSelectTab} onHelp={onHelp} />}
    >
      <Band top>
        <TopBar right={<IconButton icon="calendar" label="Agenda" onPress={onOpenAgenda} />} />
        <View style={{ minHeight: spacing.xl }} />
        <AmaniText variant="title" style={{ marginBottom: spacing.md }}>
          À qui avez-vous envie de parler ?
        </AmaniText>
        <Button label="Trouver quelqu’un" onPress={onFindProfessional} />
      </Band>
      <Band grow>
        {loading ? <LoadingMark label="Chargement de vos conversations" /> : null}
        {error && conversations.length === 0 ? (
          <PageProblem message={error} onRetry={onRetry} />
        ) : error ? (
          <Notice
            message={error}
            action={onRetry ? { label: 'Réessayer', onPress: onRetry } : undefined}
          />
        ) : null}
        <Divided>
          {conversations.map(({ id, name, photoUrl, unread, preview }) => (
            <ListRow
              key={id}
              title={name}
              subtitle={preview}
              leading={<PersonPhoto name={name} uri={photoUrl} />}
              badge={
                unread > 0 ? `${unread} ${unread > 1 ? 'nouveaux' : 'nouveau'}` : undefined
              }
              onPress={() => onOpenConversation(id)}
            />
          ))}
          {onOpenGroups ? (
            <ListRow
              title="Groupes de parole"
              subtitle="Écouter d’autres, sans montrer son visage"
              leading={
                <Thumb>
                  <Icon name="group" />
                </Thumb>
              }
              onPress={onOpenGroups}
            />
          ) : null}
          {onOpenRequests ? (
            <ListRow
              title="Mes demandes"
              subtitle="En attente, en lien, passées"
              leading={
                <Thumb>
                  <Icon name="send" />
                </Thumb>
              }
              onPress={onOpenRequests}
            />
          ) : null}
        </Divided>
        {!loading && !error && conversations.length === 0 ? (
          <View style={{ gap: spacing.md, marginTop: spacing.lg }}>
            <BubblesIllustration width={210} />
            <AmaniText color="inkMuted" align="center">
              Vos conversations apparaîtront ici.
            </AmaniText>
          </View>
        ) : null}
      </Band>
    </Screen>
  );
}
