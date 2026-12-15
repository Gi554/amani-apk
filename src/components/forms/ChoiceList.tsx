import { Pressable, View } from 'react-native';
import { sizes, spacing } from '../../theme';
import { Icon } from '../icons/Icon';
import { Divided } from '../lists/Divided';
import { AmaniText } from '../text/AmaniText';

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
}

export interface ChoiceListProps<T extends string> {
  options: readonly ChoiceOption<T>[];
  selected: T | null;
  onSelect: (value: T) => void;
  /** Question à laquelle répond la liste. */
  accessibilityLabel: string;
}

/** Un seul choix parmi des lignes. Pour des réponses longues ; sinon, préférer `ChipGroup`. */
export function ChoiceList<T extends string>({
  options,
  selected,
  onSelect,
  accessibilityLabel,
}: ChoiceListProps<T>) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel}>
      <Divided>
        {options.map(({ value, label }) => {
          const checked = value === selected;
          return (
            <Pressable
              key={value}
              accessibilityRole="radio"
              accessibilityLabel={label}
              accessibilityState={{ checked }}
              onPress={() => onSelect(value)}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.md,
                minHeight: sizes.row,
                paddingVertical: spacing.sm,
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <AmaniText variant="label" style={{ flex: 1 }}>
                {label}
              </AmaniText>
              <View style={{ width: sizes.icon, height: sizes.icon }}>
                {checked ? <Icon name="check" /> : null}
              </View>
            </Pressable>
          );
        })}
      </Divided>
    </View>
  );
}
