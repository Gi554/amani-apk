import { Pressable, View } from 'react-native';
import { AmaniText, Band } from '../../components';
import { spacing } from '../../theme';
import { CowrieIcon } from './Cowrie';
import { cowries, sessionProgress, share } from './cowries';
import { Meter } from './Meter';

export interface ChallengesBandProps {
  balance: number;
  /** Prix de la séance offerte, ou `null` si elle n'est plus à gagner. */
  sessionPrice: number | null;
  onOpen: () => void;
}

/** Entrée des défis sur l'accueil. */
export function ChallengesBand({ balance, sessionPrice, onOpen }: ChallengesBandProps) {
  const text =
    sessionPrice === null ? `Vous avez ${cowries(balance)}` : sessionProgress(balance, sessionPrice);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Vos défis. ${text}`} onPress={onOpen}>
      {({ pressed }) => (
        <Band color="mango" style={{ gap: spacing.sm, opacity: pressed ? 0.8 : 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <View style={{ flex: 1 }}>
              <AmaniText variant="heading">Vos défis</AmaniText>
              <AmaniText>{text}</AmaniText>
            </View>
            <CowrieIcon size={64} smiling />
          </View>
          {sessionPrice === null ? null : (
            <Meter value={share(balance, sessionPrice)} label={text} track="paper" />
          )}
        </Band>
      )}
    </Pressable>
  );
}
