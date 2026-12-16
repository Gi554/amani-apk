import { View } from 'react-native';
import { borders, radii, sizes, spacing, useTheme } from '../../theme';
import { PressableScale } from '../actions/PressableScale';
import { useOnBackdrop } from '../backdrop/backdropContext';
import { AmaniText } from '../text/AmaniText';

export interface ChipOption<T extends string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface ChipGroupProps<T extends string> {
  options: readonly ChipOption<T>[];
  selected: readonly T[];
  /** Reçoit la valeur touchée. L'écran décide s'il remplace ou complète la sélection. */
  onToggle: (value: T) => void;
  /** Plusieurs choix possibles. Change seulement l'annonce du lecteur d'écran. */
  multiple?: boolean;
  /** Question à laquelle répond le groupe. */
  accessibilityLabel: string;
}

export function ChipGroup<T extends string>({
  options,
  selected,
  onToggle,
  multiple = false,
  accessibilityLabel,
}: ChipGroupProps<T>) {
  const { colors } = useTheme();
  const free = useOnBackdrop() ? colors.paper : 'transparent';
  return (
    <View
      accessibilityRole={multiple ? undefined : 'radiogroup'}
      accessibilityLabel={accessibilityLabel}
      style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}
    >
      {options.map(({ value, label, disabled = false }) => {
        const checked = selected.includes(value);
        return (
          <PressableScale
            key={value}
            onPress={() => onToggle(value)}
            disabled={disabled}
            accessibilityRole={multiple ? 'checkbox' : 'radio'}
            accessibilityLabel={label}
            accessibilityState={{ checked, disabled }}
            style={{
              minHeight: sizes.touch,
              justifyContent: 'center',
              paddingVertical: spacing.xs,
              paddingHorizontal: spacing.md,
              borderRadius: radii.chip,
              borderWidth: borders.control,
              borderColor: checked ? colors.action : colors.ink,
              backgroundColor: checked ? colors.action : free,
              opacity: disabled ? 0.4 : 1,
            }}
          >
            <AmaniText variant="bodyStrong" color={checked ? 'onAction' : 'ink'}>
              {label}
            </AmaniText>
          </PressableScale>
        );
      })}
    </View>
  );
}
