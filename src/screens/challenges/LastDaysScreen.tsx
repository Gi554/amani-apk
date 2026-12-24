import { AmaniText, Band, Screen, TabBar, TopBar, type TabKey } from '../../components';
import { spacing } from '../../theme';
import { CowrieBalance } from './Cowrie';
import { cowries } from './cowries';
import { RewardList } from './RewardList';
import type { Reward } from './types';

export interface LastDaysScreenProps {
  balance: number;
  rewards: readonly Reward[];
  /** Dernier jour, par exemple « 28 février ». */
  lastDay: string;
  onChooseReward: (id: string) => void;
  onBack: () => void;
  onSelectTab: (tab: TabKey) => void;
  onHelp: () => void;
}

/** La fin approche : on prévient, sans compte à rebours. */
export function LastDaysScreen({
  balance,
  rewards,
  lastDay,
  onChooseReward,
  onBack,
  onSelectTab,
  onHelp,
}: LastDaysScreenProps) {
  const within = rewards.filter(({ price }) => price <= balance);
  return (
    <Screen footer={<TabBar active="today" onSelect={onSelectTab} onHelp={onHelp} />}>
      <Band top grow={within.length === 0}>
        <TopBar onBack={onBack} right={<CowrieBalance balance={balance} />} />
        <AmaniText variant="title">{`Les défis s’arrêtent le ${lastDay}`}</AmaniText>
        <AmaniText variant="reading" style={{ marginTop: spacing.xs }}>
          {within.length > 0
            ? 'Rien ne presse : vos cauris ont encore de quoi vous faire plaisir.'
            : 'Merci d’avoir joué avec nous.'}
        </AmaniText>
      </Band>
      {within.length > 0 ? (
        <Band>
          <AmaniText variant="heading">{`Avec vos ${cowries(balance)}`}</AmaniText>
          <RewardList rewards={within} balance={balance} onChoose={onChooseReward} />
        </Band>
      ) : null}
      {balance > 0 ? (
        <Band color="mango" grow>
          <AmaniText variant="heading">Et s’il en reste ?</AmaniText>
          <AmaniText>Nous choisirons un cadeau pour vous. Il restera dans votre espace.</AmaniText>
        </Band>
      ) : null}
    </Screen>
  );
}
