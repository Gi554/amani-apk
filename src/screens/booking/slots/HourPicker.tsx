import { useWindowDimensions, View } from 'react-native';
import { AmaniText, PressableScale } from '../../../components';
import { borders, radii, sizes, spacing, useTheme } from '../../../theme';
import { hour } from '../format';
import type { BookingSlot } from '../types';
import { dayMoment, type DayMoment } from './moments';
import { PartOfDay } from './PartOfDay';

const moments: readonly { value: DayMoment; label: string }[] = [
  { value: 'morning', label: 'Le matin' },
  { value: 'afternoon', label: 'L’après-midi' },
  { value: 'evening', label: 'Le soir' },
];

export interface HourPickerProps {
  slots: readonly BookingSlot[];
  selected: string | null;
  onSelect: (id: string) => void;
  /** Créneau qui vient d'être pris, montré barré à sa place. */
  taken?: BookingSlot | null;
}

/** Heures d'un jour, rangées par moment de la journée. Un moment sans créneau n'apparaît pas. */
export function HourPicker({ slots, selected, onSelect, taken = null }: HourPickerProps) {
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  const all = (taken ? [...slots, taken] : [...slots]).sort(
    (a, b) => Date.parse(a.start) - Date.parse(b.start),
  );
  const groups = moments
    .map((part) => ({ ...part, list: all.filter(({ start }) => dayMoment(start) === part.value) }))
    .filter(({ list }) => list.length > 0);
  /** Une heure le matin, une l'après-midi : les deux tiennent côte à côte. */
  const paired = groups.length === 2 && all.length === 2 && fontScale <= 1.15;
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="Heure de début"
      style={{ flexDirection: paired ? 'row' : 'column', gap: spacing.md }}
    >
      {groups.map(({ value, label, list }) => {
        return (
          <View key={value} style={[{ gap: spacing.xs }, paired && { flex: 1 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
              <PartOfDay moment={value} />
              <AmaniText variant="label">{label}</AmaniText>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
              {list.map(({ id, start }) => {
                const gone = id === taken?.id;
                const checked = !gone && String(id) === selected;
                return (
                  <PressableScale
                    key={id}
                    onPress={() => onSelect(String(id))}
                    disabled={gone}
                    accessibilityRole="radio"
                    accessibilityLabel={gone ? `${hour(start)}, déjà pris` : hour(start)}
                    accessibilityState={{ checked, disabled: gone }}
                    style={{
                      minWidth: 108,
                      minHeight: sizes.button,
                      alignItems: 'center',
                      justifyContent: 'center',
                      paddingHorizontal: spacing.md,
                      borderRadius: radii.chip,
                      borderWidth: gone ? borders.control : 0,
                      borderColor: colors.line,
                      backgroundColor: gone
                        ? 'transparent'
                        : checked
                          ? colors.action
                          : colors.lavender,
                    }}
                  >
                    <AmaniText
                      variant="label"
                      color={gone ? 'inkMuted' : checked ? 'onAction' : 'ink'}
                      style={gone ? { textDecorationLine: 'line-through' } : undefined}
                    >
                      {hour(start)}
                    </AmaniText>
                  </PressableScale>
                );
              })}
            </View>
          </View>
        );
      })}
    </View>
  );
}
