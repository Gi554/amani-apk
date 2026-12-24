import {
  AmaniText,
  Band,
  Screen,
  TabBar,
  TextLink,
  TopBar,
  type TabKey,
} from '../../components';
import { spacing } from '../../theme';
import { CowrieBalance } from './Cowrie';
import { ChallengeList } from './ChallengeList';
import { cowries, formatCount, sessionProgress, share } from './cowries';
import { InviteBand } from './InviteBand';
import { Meter } from './Meter';
import type { Challenge, SessionOffer, SharedChallenge } from './types';

export interface ChallengesScreenProps {
  balance: number;
  /** `null` si la séance offerte est déjà gagnée ou n'est plus proposée. */
  session: SessionOffer | null;
  challenges: readonly Challenge[];
  /** Défis plus longs, à relever quand on veut avant la fin. */
  ongoing?: readonly Challenge[];
  shared: SharedChallenge | null;
  /** Parrainage. `null` s'il est fermé ou si toutes les invitations ont servi. */
  invite?: { reward: number; onOpen: () => void } | null;
  /** Dernier jour, par exemple « 28 février ». */
  lastDay: string;
  onOpenChallenge: (id: string) => void;
  onOpenRewards: () => void;
  onBack: () => void;
  onSelectTab: (tab: TabKey) => void;
  onHelp: () => void;
}

export function ChallengesScreen({
  balance,
  session,
  challenges,
  ongoing = [],
  shared,
  invite = null,
  lastDay,
  onOpenChallenge,
  onOpenRewards,
  onBack,
  onSelectTab,
  onHelp,
}: ChallengesScreenProps) {
  return (
    <Screen footer={<TabBar active="today" onSelect={onSelectTab} onHelp={onHelp} />}>
      <Band color="lavender" top style={{ paddingBottom: spacing.sm }}>
        <TopBar onBack={onBack} right={<CowrieBalance balance={balance} />} />
        <AmaniText variant="title">Vos défis</AmaniText>
        {session ? (
          <>
            <AmaniText
              variant="bodyStrong"
              style={{ marginTop: spacing.sm, marginBottom: spacing.xs }}
            >
              {sessionProgress(balance, session.price)}
            </AmaniText>
            <Meter value={share(balance, session.price)} label="Vers votre séance offerte" />
          </>
        ) : null}
        <AmaniText style={{ marginTop: spacing.xs }}>{`Jusqu’au ${lastDay}`}</AmaniText>
        <TextLink label="Voir ce que je peux gagner" onPress={onOpenRewards} />
      </Band>
      <Band>
        <AmaniText variant="heading">Aujourd’hui</AmaniText>
        <ChallengeList challenges={challenges} onOpen={onOpenChallenge} />
      </Band>
      {invite ? <InviteBand {...invite} /> : null}
      {ongoing.length > 0 ? (
        <Band>
          <AmaniText variant="heading">À votre rythme</AmaniText>
          <ChallengeList challenges={ongoing} onOpen={onOpenChallenge} />
        </Band>
      ) : null}
      {shared ? (
        <Band color="mango" grow>
          <AmaniText variant="heading">Le grand défi de la semaine</AmaniText>
          <AmaniText style={{ marginBottom: spacing.sm }}>
            {`${shared.description} Chacun gagne ${cowries(shared.reward)}.`}
          </AmaniText>
          <Meter
            value={share(shared.progress, shared.target)}
            label="Le grand défi de la semaine"
            track="paper"
          />
          <AmaniText variant="bodyStrong" style={{ marginTop: spacing.xs }}>
            {`${formatCount(shared.progress)} ${shared.unit} déjà`}
          </AmaniText>
        </Band>
      ) : null}
    </Screen>
  );
}
