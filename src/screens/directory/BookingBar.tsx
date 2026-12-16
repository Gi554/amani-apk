import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AmaniText, Button, formatPrice, isFree } from '../../components';
import { spacing, useTheme } from '../../theme';

export interface BookingBarProps {
  /** Montant en texte, ou `null` si la séance est gratuite. */
  price: string | null;
  currency: string | null;
  available: boolean;
  onBook: () => void;
  /** Proposé à la place des créneaux quand la personne ne prend pas de rendez-vous. */
  onMessage?: () => void;
}

/** Le prix et le bouton restent visibles pendant qu'on lit la fiche. */
export function BookingBar({ price, currency, available, onBook, onMessage }: BookingBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        columnGap: spacing.md,
        rowGap: spacing.sm,
        paddingHorizontal: spacing.gutter,
        paddingTop: spacing.md,
        paddingBottom: spacing.md + insets.bottom,
        backgroundColor: colors.mango,
      }}
    >
      {available ? (
        <>
          <View accessible style={{ flexGrow: 1 }}>
            <AmaniText variant="heading">
              {price && !isFree(price) ? formatPrice(price, currency) : 'Gratuit'}
            </AmaniText>
            <AmaniText>la séance</AmaniText>
          </View>
          <Button label="Voir les créneaux" onPress={onBook} style={{ flexGrow: 1 }} />
        </>
      ) : (
        <>
          <AmaniText variant="label" style={{ flexGrow: 1, flexShrink: 1, flexBasis: 150 }}>
            Pas de rendez-vous en ce moment
          </AmaniText>
          {onMessage ? (
            <Button label="Lui écrire" onPress={onMessage} style={{ flexGrow: 1 }} />
          ) : null}
        </>
      )}
    </View>
  );
}
