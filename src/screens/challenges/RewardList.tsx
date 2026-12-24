import { Divided } from '../../components';
import { cowries, formatCount, missing } from './cowries';
import { CowrieRow } from './CowrieRow';
import type { Reward } from './types';

export interface RewardListProps {
  rewards: readonly Reward[];
  balance: number;
  onChoose: (id: string) => void;
}

/** Les cadeaux hors de portée restent visibles et disent ce qu'il manque. */
export function RewardList({ rewards, balance, onChoose }: RewardListProps) {
  return (
    <Divided>
      {rewards.map(({ id, title, detail, icon, price }) => {
        const left = missing(balance, price);
        const note = left > 0 ? `Encore ${cowries(left)}` : detail;
        return (
          <CowrieRow
            key={id}
            icon={icon}
            title={title}
            detail={note}
            amount={formatCount(price)}
            label={`${title}, ${cowries(price)}. ${note}`}
            disabled={left > 0}
            onPress={() => onChoose(id)}
          />
        );
      })}
    </Divided>
  );
}
