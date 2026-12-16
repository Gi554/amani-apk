import { useState } from 'react';
import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  Divided,
  LoadingMark,
  Notice,
  PersonPhoto,
  Screen,
  Sheet,
  StoolIllustration,
  TabBar,
  TextLink,
  TopBar,
  type TabKey,
} from '../../components';
import { spacing } from '../../theme';

/** Lien avec un spécialiste, tel que renvoyé par `connections/`. */
export interface ConnectionRequest {
  id: number;
  name: string;
  photoUrl: string | null;
  /** `PENDING`, `ACCEPTED`, `SYSTEM_LINKED`, `EMERGENCY`, `REJECTED`, `CANCELLED`, `CLOSED`. */
  status: string;
  /** Date déjà mise en forme, par exemple « 12 décembre ». */
  date: string;
}

export interface RequestsScreenProps {
  requests: readonly ConnectionRequest[];
  /** Ouvre la conversation d'un lien actif. */
  onMessage: (id: number) => void;
  /** Annule une demande en attente. */
  onCancel: (id: number) => void;
  /** Arrête un accompagnement. Déjà confirmé par la personne. */
  onClose?: (id: number) => void;
  onFindProfessional: () => void;
  onBack: () => void;
  onSelectTab: (tab: TabKey) => void;
  onHelp: () => void;
  /** Demande en cours de modification. */
  busyId?: number | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

type Group = 'pending' | 'linked' | 'past';

const groupOf = (status: string): Group => {
  if (status === 'PENDING') return 'pending';
  return ['ACCEPTED', 'SYSTEM_LINKED', 'EMERGENCY'].includes(status) ? 'linked' : 'past';
};

const describe = ({ status, date }: ConnectionRequest): string => {
  switch (status) {
    case 'PENDING':
      return `En attente depuis le ${date}`;
    case 'EMERGENCY':
      return `En lien depuis une alerte, le ${date}`;
    case 'ACCEPTED':
    case 'SYSTEM_LINKED':
      return `En lien depuis le ${date}`;
    case 'REJECTED':
      return `N’a pas pu accepter, le ${date}`;
    case 'CANCELLED':
      return `Demande annulée le ${date}`;
    default:
      return `Accompagnement terminé le ${date}`;
  }
};

const sections: readonly { group: Group; title: string }[] = [
  { group: 'pending', title: 'En attente' },
  { group: 'linked', title: 'En lien avec vous' },
  { group: 'past', title: 'Passées' },
];

/** Une attente a toujours une date et une sortie. Un refus n'est jamais présenté comme un échec. */
export function RequestsScreen({
  requests,
  onMessage,
  onCancel,
  onClose,
  onFindProfessional,
  onBack,
  onSelectTab,
  onHelp,
  busyId = null,
  loading = false,
  error,
  onRetry,
}: RequestsScreenProps) {
  const [closingId, setClosingId] = useState<number | null>(null);
  const closing = requests.find(({ id }) => id === closingId);
  const empty = !loading && !error && requests.length === 0;
  // Une action non confirmée ne doit pas cacher les demandes déjà chargées.
  const hidden = requests.length === 0;

  return (
    <Screen
      backdrop="quotidien"
      footer={<TabBar active="talk" onSelect={onSelectTab} onHelp={onHelp} />}
    >
      <Band top>
        <TopBar onBack={onBack} />
        {empty ? <StoolIllustration /> : <View style={{ minHeight: spacing.lg }} />}
        <AmaniText variant="title" style={{ marginTop: spacing.sm }}>
          Vos demandes
        </AmaniText>
      </Band>
      <Band grow>
        {loading && hidden ? <LoadingMark label="Chargement de vos demandes" /> : null}
        {error ? (
          <Notice
            message={error}
            action={onRetry ? { label: 'Réessayer', onPress: onRetry } : undefined}
          />
        ) : null}
        {empty ? (
          <>
            <AmaniText variant="reading" style={{ marginBottom: spacing.md }}>
              Aucune demande pour l’instant.
            </AmaniText>
            <Button label="Trouver quelqu’un" onPress={onFindProfessional} />
          </>
        ) : null}
        {hidden
          ? null
          : sections.map(({ group, title }) => {
              const rows = requests.filter(({ status }) => groupOf(status) === group);
              if (rows.length === 0) return null;
              return (
                <View key={group} style={{ marginBottom: spacing.lg }}>
                  <AmaniText variant="heading">{title}</AmaniText>
                  <Divided>
                    {rows.map((request) => (
                      <RequestRow
                        key={request.id}
                        request={request}
                        group={group}
                        busy={busyId === request.id}
                        onMessage={onMessage}
                        onCancel={onCancel}
                        onClose={onClose ? setClosingId : undefined}
                      />
                    ))}
                  </Divided>
                </View>
              );
            })}
      </Band>
      <Sheet
        visible={closing !== undefined}
        title="Arrêter cet accompagnement ?"
        onClose={() => setClosingId(null)}
      >
        <AmaniText style={{ marginBottom: spacing.md }}>
          {`Vous n’avez pas à vous justifier. ${closing?.name ?? 'Cette personne'} ne pourra plus vous écrire, sauf si vous renouez le lien.`}
        </AmaniText>
        <Button
          label="Arrêter"
          onPress={() => {
            if (closing) onClose?.(closing.id);
            setClosingId(null);
          }}
        />
        <TextLink align="center" label="Continuer ensemble" onPress={() => setClosingId(null)} />
      </Sheet>
    </Screen>
  );
}

interface RequestRowProps {
  request: ConnectionRequest;
  group: Group;
  busy: boolean;
  onMessage: (id: number) => void;
  onCancel: (id: number) => void;
  onClose?: (id: number) => void;
}

function RequestRow({ request, group, busy, onMessage, onCancel, onClose }: RequestRowProps) {
  const { id, name, photoUrl } = request;
  return (
    <View style={{ flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.sm }}>
      <PersonPhoto name={name} uri={photoUrl} />
      <View style={{ flex: 1 }}>
        <AmaniText variant="bodyStrong">{name}</AmaniText>
        <AmaniText variant="caption" color="inkMuted">
          {describe(request)}
        </AmaniText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg }}>
          {group === 'linked' ? (
            <TextLink label="Écrire" onPress={() => onMessage(id)} disabled={busy} />
          ) : null}
          {group === 'pending' ? (
            <TextLink label="Annuler la demande" onPress={() => onCancel(id)} disabled={busy} />
          ) : null}
          {group === 'linked' && onClose ? (
            <TextLink label="Arrêter" onPress={() => onClose(id)} disabled={busy} />
          ) : null}
        </View>
      </View>
    </View>
  );
}
