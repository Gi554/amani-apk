import { ScrollView } from 'react-native';
import { AmaniText, PressableScale } from '../../../components';
import { radii, spacing, useTheme } from '../../../theme';
import { dayParts, longDay } from '../format';
import type { BookingSlot } from '../types';

export interface SlotDay {
  value: string;
  slots: readonly BookingSlot[];
}

export interface DayStripProps {
  days: readonly SlotDay[];
  selected: string;
  onSelect: (value: string) => void;
}

/** Les jours ouverts, comme des feuilles d'éphéméride à faire défiler. */
export function DayStrip({ days, selected, onSelect }: DayStripProps) {
  const { colors } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      accessibilityLabel="Jour"
      style={{ flexGrow: 0, marginHorizontal: -spacing.gutter }}
      contentContainerStyle={{ gap: spacing.xs, paddingHorizontal: spacing.gutter }}
    >
      {days.map(({ value, slots }) => {
        const start = slots[0]?.start ?? '';
        const { weekday, day, month } = dayParts(start);
        const checked = value === selected;
        const color = checked ? 'onAction' : 'ink';
        const count = `${slots.length} libre${slots.length > 1 ? 's' : ''}`;
        return (
          <PressableScale
            key={value}
            onPress={() => onSelect(value)}
            accessibilityRole="radio"
            accessibilityLabel={`${longDay(start)}, ${count}`}
            accessibilityState={{ checked }}
            style={{
              minWidth: 86,
              alignItems: 'center',
              paddingVertical: spacing.sm,
              paddingHorizontal: spacing.sm,
              borderRadius: radii.chip,
              backgroundColor: checked ? colors.action : colors.lavender,
            }}
          >
            <AmaniText variant="captionStrong" color={color}>
              {weekday}
            </AmaniText>
            <AmaniText variant="title" color={color}>
              {day}
            </AmaniText>
            <AmaniText variant="captionStrong" color={color}>
              {month}
            </AmaniText>
            <AmaniText variant="caption" color={checked ? 'onAction' : 'inkMuted'}>
              {count}
            </AmaniText>
          </PressableScale>
        );
      })}
    </ScrollView>
  );
}
