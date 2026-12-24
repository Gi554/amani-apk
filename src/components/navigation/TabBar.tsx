import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NightSurface, radii, spacing, useTheme } from '../../theme';
import { PressableScale } from '../actions/PressableScale';
import { Icon } from '../icons/Icon';
import type { IconName } from '../icons/iconPaths';
import { AmaniText } from '../text/AmaniText';

export type TabKey = 'today' | 'talk' | 'journal' | 'breathe';

const tabs: readonly { key: TabKey; label: string; flex: number }[] = [
  { key: 'today', label: 'Aujourd’hui', flex: 1.5 },
  { key: 'talk', label: 'Parler', flex: 1 },
  { key: 'journal', label: 'Carnet', flex: 1 },
  { key: 'breathe', label: 'Souffler', flex: 1 },
];
const icons: Record<TabKey, IconName> = {
  today: 'today',
  talk: 'talk',
  journal: 'journal',
  breathe: 'breathe',
};

const item = (backgroundColor: string) =>
  ({
    minHeight: 60,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderRadius: radii.round,
    backgroundColor,
  }) as const;

export interface TabBarProps {
  active: TabKey;
  onSelect: (tab: TabKey) => void;
  onHelp: () => void;
}

/** Barre du bas : quatre onglets et l'aide, toujours au même endroit. Ne connaît pas le routeur. */
export function TabBar(props: TabBarProps) {
  const { season } = useTheme();
  const bar = <Bar {...props} />;
  return season ? <NightSurface>{bar}</NightSurface> : bar;
}

function Bar({ active, onSelect, onHelp }: TabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  /** À 320 dp, « Souffler » et « Aujourd'hui » remplissent déjà leur onglet. */
  const largest = useWindowDimensions().width < 360 ? 1 : 1.1;
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: 2,
        paddingTop: spacing.xs,
        paddingHorizontal: spacing.xs,
        paddingBottom: Math.max(insets.bottom, spacing.xs),
        backgroundColor: colors.tabBar,
      }}
    >
      <View accessibilityRole="tablist" style={{ flex: 4.5, flexDirection: 'row', gap: 2 }}>
        {tabs.map(({ key, label, flex }) => {
          const selected = key === active;
          return (
            <PressableScale
              key={key}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected }}
              onPress={() => onSelect(key)}
              containerStyle={{ flex }}
              style={item(selected ? colors.tabSelected : 'transparent')}
            >
              <Icon name={icons[key]} size={28} color={selected ? colors.onTabSelected : undefined} />
              <AmaniText
                variant={selected ? 'captionStrong' : 'caption'}
                color={selected ? 'onTabSelected' : 'ink'}
                numberOfLines={1}
                maxFontSizeMultiplier={largest}
              >
                {label}
              </AmaniText>
            </PressableScale>
          );
        })}
      </View>
      <PressableScale
        accessibilityLabel="Aide"
        accessibilityHint="Ouvre la page d’aide"
        onPress={onHelp}
        containerStyle={{ flex: 0.95 }}
        style={item(colors.help)}
      >
        <Icon name="help" size={28} color={colors.onHelp} />
        <AmaniText
          variant="captionStrong"
          color="onHelp"
          numberOfLines={1}
          maxFontSizeMultiplier={largest}
        >
          Aide
        </AmaniText>
      </PressableScale>
    </View>
  );
}
