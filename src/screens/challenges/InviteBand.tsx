import { Pressable, useWindowDimensions, View } from 'react-native';
import { AmaniText, Band } from '../../components';
import { spacing } from '../../theme';
import { cowries } from './cowries';
import { InviteIllustration } from './InviteIllustration';

export interface InviteBandProps {
  /** Gain de chacune des deux personnes. */
  reward: number;
  onOpen: () => void;
}

/** Entrée du parrainage dans les défis. */
export function InviteBand({ reward, onOpen }: InviteBandProps) {
  const { width, fontScale } = useWindowDimensions();
  const narrow = width / fontScale < 340;
  const text = `${cowries(reward)} pour vous, et autant pour la personne invitée.`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Invitez quelqu’un. ${text}`}
      onPress={onOpen}
    >
      {({ pressed }) => (
        <Band
          color="lavender"
          style={{
            flexDirection: narrow ? 'column' : 'row',
            alignItems: 'center',
            gap: spacing.md,
            opacity: pressed ? 0.8 : 1,
          }}
        >
          <View style={narrow ? { alignSelf: 'stretch' } : { flex: 1 }}>
            <AmaniText variant="heading">Invitez quelqu’un</AmaniText>
            <AmaniText>{text}</AmaniText>
          </View>
          <InviteIllustration width={132} />
        </Band>
      )}
    </Pressable>
  );
}
