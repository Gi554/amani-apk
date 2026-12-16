import { useWindowDimensions, View } from 'react-native';
import { AmaniText, Icon, PressableScale, type IconName } from '../../../components';
import { illustrationColors, radii, spacing, useTheme } from '../../../theme';
import { modeLabel } from '../format';
import type { ConsultationMode } from '../types';

const modes: readonly { value: ConsultationMode; icon: IconName; hint: string }[] = [
  { value: 'VIDEO', icon: 'video', hint: 'Vous pourrez couper votre caméra à tout moment.' },
  { value: 'AUDIO', icon: 'phone', hint: 'L’appel passe par l’application.' },
  { value: 'CHAT', icon: 'talk', hint: 'Vous écrivez, à votre vitesse.' },
];

/** Au-delà, les libellés ne tiennent plus à trois par ligne. */
const LARGE_TEXT = 1.15;

export interface ModePickerProps {
  selected: ConsultationMode;
  onSelect: (mode: ConsultationMode) => void;
}

/** Vidéo, audio ou messagerie : trois grandes touches avec leur dessin. */
export function ModePicker({ selected, onSelect }: ModePickerProps) {
  const { colors } = useTheme();
  const stacked = useWindowDimensions().fontScale > LARGE_TEXT;
  return (
    <View>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="Façon de se parler"
        style={{ flexDirection: stacked ? 'column' : 'row', gap: spacing.xs }}
      >
        {modes.map(({ value, icon, hint }) => {
          const checked = value === selected;
          return (
            <PressableScale
              key={value}
              onPress={() => onSelect(value)}
              accessibilityRole="radio"
              accessibilityLabel={modeLabel(value)}
              accessibilityHint={hint}
              accessibilityState={{ checked }}
              containerStyle={stacked ? undefined : { flex: 1 }}
              style={{
                flexDirection: stacked ? 'row' : 'column',
                alignItems: 'center',
                gap: stacked ? spacing.md : spacing.xs,
                paddingVertical: stacked ? spacing.xs : spacing.md,
                paddingHorizontal: stacked ? spacing.md : spacing.xxs,
                borderRadius: radii.chip,
                backgroundColor: checked ? colors.action : colors.lavender,
              }}
            >
              <View
                style={{
                  width: 52,
                  height: 52,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: radii.round,
                  backgroundColor: checked ? illustrationColors.mango : colors.paper,
                }}
              >
                <Icon name={icon} color={checked ? illustrationColors.ink : colors.ink} />
              </View>
              <AmaniText variant="bodyStrong" color={checked ? 'onAction' : 'ink'}>
                {modeLabel(value)}
              </AmaniText>
            </PressableScale>
          );
        })}
      </View>
      <AmaniText variant="caption" color="inkMuted" style={{ marginTop: spacing.xs }}>
        {modes.find(({ value }) => value === selected)?.hint}
      </AmaniText>
    </View>
  );
}
