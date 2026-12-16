import { Pressable, View } from 'react-native';
import { borders, radii, sizes, spacing, useTheme } from '../../theme';
import { useOnBackdrop } from '../backdrop/backdropContext';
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
  const { colors } = useTheme();
  // Sur des motifs, les lignes se posent sur une carte unie.
  const card = useOnBackdrop() && {
    paddingHorizontal: spacing.md,
    borderRadius: radii.sheet,
    borderWidth: borders.line,
    borderColor: colors.line,
    backgroundColor: colors.paper,
  };
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={card || undefined}
    >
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
