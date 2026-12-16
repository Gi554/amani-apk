import { Pressable, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { AmaniText, describeVoice, voicePath } from '../../components';
import { moodWeave, spacing, useTheme } from '../../theme';
import { addDays, longDate, mondayOf, shortDate } from './dates';
import type { JournalDay } from './types';

const WEEKS = 5;
const CELL_HEIGHT = 48;
const SEAM = 3;
const threads = [0, 1, 2, 3, 4, 5];
const weekDays = [0, 1, 2, 3, 4, 5, 6];

export interface WeaveProps {
  entries: readonly JournalDay[];
  today: string;
  onOpenDay: (date: string) => void;
  onDrawToday: () => void;
}

/** Cinq semaines tissées : une bande par jour, un lé par semaine. Un jour vide garde son fil. */
export function Weave({ entries, today, onOpenDay, onDrawToday }: WeaveProps) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const cellWidth = (width - SEAM * (WEEKS - 1)) / WEEKS;
  const byDate = new Map(entries.map((entry) => [entry.date, entry]));
  const firstMonday = addDays(mondayOf(today), -7 * (WEEKS - 1));
  const mondays = Array.from({ length: WEEKS }, (_, week) => addDays(firstMonday, week * 7));

  return (
    <View style={{ flexDirection: 'row', gap: SEAM, marginHorizontal: -spacing.gutter }}>
      {mondays.map((monday, week) => (
        <View key={monday} style={{ width: cellWidth }}>
          <AmaniText
            variant={week === WEEKS - 1 ? 'captionStrong' : 'caption'}
            align="center"
            numberOfLines={1}
            maxFontSizeMultiplier={1}
            style={{ marginBottom: 6 }}
          >
            {shortDate(monday)}
          </AmaniText>
          {weekDays.map((offset) => {
            const date = addDays(monday, offset);
            const isToday = date === today;
            if (date > today) return <View key={date} style={{ height: CELL_HEIGHT }} />;
            const entry = byDate.get(date);
            const frame = isToday
              ? ({ borderWidth: 3, borderColor: colors.ink } as const)
              : undefined;
            if (!entry) {
              return (
                <Pressable
                  key={date}
                  accessibilityRole="button"
                  accessibilityLabel={
                    isToday ? 'Aujourd’hui, à dessiner' : `${longDate(date)}, jour laissé libre`
                  }
                  onPress={() => (isToday ? onDrawToday() : onOpenDay(date))}
                  style={[
                    {
                      height: CELL_HEIGHT,
                      overflow: 'hidden',
                      justifyContent: 'space-evenly',
                      backgroundColor: isToday ? colors.paper : colors.lavender,
                    },
                    frame,
                  ]}
                >
                  {isToday
                    ? null
                    : threads.map((thread) => (
                        <View
                          key={thread}
                          style={{ height: 2, backgroundColor: colors.line, opacity: 0.7 }}
                        />
                      ))}
                </Pressable>
              );
            }
            const { background, stroke } = moodWeave[entry.mood];
            const strokeWidth = 4 + entry.sleep;
            return (
              <Pressable
                key={date}
                accessibilityRole="button"
                accessibilityLabel={`${isToday ? 'Aujourd’hui' : longDate(date)}, ${describeVoice(entry)}`}
                onPress={() => onOpenDay(date)}
                style={[
                  { height: CELL_HEIGHT, overflow: 'hidden', backgroundColor: colors.paper },
                  // L'écart laisse voir le cadre, même autour d'une journée foncée.
                  frame && { ...frame, padding: 2 },
                ]}
              >
                <Svg
                  width="100%"
                  height="100%"
                  viewBox={`0 0 80 ${CELL_HEIGHT}`}
                  style={{ backgroundColor: background }}
                >
                  <Path
                    d={voicePath(entry, 80, CELL_HEIGHT, 0, strokeWidth)}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={strokeWidth * 0.75}
                    strokeLinecap="round"
                  />
                </Svg>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
