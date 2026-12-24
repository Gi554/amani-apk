import { Divided } from '../../components';
import { cowries, formatCount } from './cowries';
import { CowrieRow } from './CowrieRow';
import type { Challenge } from './types';

export interface ChallengeListProps {
  challenges: readonly Challenge[];
  onOpen: (id: string) => void;
}

export function ChallengeList({ challenges, onOpen }: ChallengeListProps) {
  return (
    <Divided>
      {challenges.map(({ id, title, detail, icon, reward, done, steps }) => {
        const note = steps ? `${steps.value} sur ${steps.target}. ${detail}` : detail;
        return (
          <CowrieRow
            key={id}
            icon={icon}
            title={title}
            detail={done ? 'C’est fait' : note}
            amount={done ? null : `+${formatCount(reward)}`}
            label={done ? `${title}, c’est fait` : `${title}, ${cowries(reward)} à gagner. ${note}`}
            onPress={() => onOpen(id)}
          />
        );
      })}
    </Divided>
  );
}
