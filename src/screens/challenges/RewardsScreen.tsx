import { useWindowDimensions } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  Notice,
  Screen,
  TabBar,
  TopBar,
  type TabKey,
} from '../../components';
import { spacing } from '../../theme';
import { CowrieBalance } from './Cowrie';
import { cowries, formatCount, missing, share } from './cowries';
import { Meter } from './Meter';
import { REFERENT_VALUE } from './referentValue';
import { RewardList } from './RewardList';
import { SessionTicket } from './SessionTicket';
import type { Reward, SessionOffer } from './types';

export interface RewardsScreenProps {
  balance: number;
  session: SessionOffer | null;
  rewards: readonly Reward[];
  /** Dernier jour, par exemple « 28 février ». */
  lastDay: string;
  /** Échange en cours : le bouton attend la réponse du serveur. */
  claiming?: boolean;
  error?: string | null;
  onClaimSession: () => void;
  onChooseReward: (id: string) => void;
  onBack: () => void;
  onSelectTab: (tab: TabKey) => void;
  onHelp: () => void;
}

export function RewardsScreen({
  balance,
  session,
  rewards,
  lastDay,
  claiming = false,
  error,
  onClaimSession,
  onChooseReward,
  onBack,
  onSelectTab,
  onHelp,
}: RewardsScreenProps) {
  const { width } = useWindowDimensions();
  return (
    <Screen footer={<TabBar active="today" onSelect={onSelectTab} onHelp={onHelp} />}>
      <Band top>
        <TopBar onBack={onBack} right={<CowrieBalance balance={balance} />} />
        <AmaniText variant="title">À gagner</AmaniText>
      </Band>
      {error ? (
        <Band>
          <Notice message={error} />
        </Band>
      ) : null}
      {session ? (
        <Band color="mango">
          <SessionTicket width={Math.min(width - 96, 250)} />
          <AmaniText variant="heading" style={{ marginTop: spacing.xs }}>
            Une séance spirituelle offerte
          </AmaniText>
          <AmaniText style={{ marginBottom: spacing.sm }}>
            {`Une consultation avec un référent spirituel, au choix, puis 1 mois pour lui écrire. Valeur : ${REFERENT_VALUE}. Une par personne, à gagner jusqu’au ${lastDay}.`}
          </AmaniText>
          <Meter
            value={share(balance, session.price)}
            label="Vers votre séance offerte"
            track="paper"
          />
          <AmaniText variant="bodyStrong" style={{ marginTop: spacing.xs }}>
            {`${formatCount(balance)} sur ${cowries(session.price)}`}
          </AmaniText>
          {missing(balance, session.price) === 0 ? (
            <Button
              label="Prendre ma séance"
              loading={claiming}
              onPress={onClaimSession}
              style={{ marginTop: spacing.md }}
            />
          ) : null}
        </Band>
      ) : null}
      <Band grow>
        <RewardList rewards={rewards} balance={balance} onChoose={onChooseReward} />
      </Band>
    </Screen>
  );
}
