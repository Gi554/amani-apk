import { View } from 'react-native';
import { spacing } from '../../theme';
import { AmaniText } from '../text/AmaniText';

export interface SummaryItem {
  label: string;
  value: string;
}

export interface SummaryListProps {
  items: readonly SummaryItem[];
}

/** Récapitulatif : libellé à gauche, valeur à droite, ou dessous quand la place manque. */
export function SummaryList({ items }: SummaryListProps) {
  return (
    <View style={{ gap: spacing.xs }}>
      {items.map(({ label, value }) => (
        <View
          key={label}
          accessible
          accessibilityLabel={`${label} : ${value}`}
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            columnGap: spacing.md,
          }}
        >
          <AmaniText style={{ flexShrink: 1 }}>{label}</AmaniText>
          <AmaniText
            variant="bodyStrong"
            align="right"
            style={{ flexShrink: 1, marginLeft: 'auto' }}
          >
            {value}
          </AmaniText>
        </View>
      ))}
    </View>
  );
}
