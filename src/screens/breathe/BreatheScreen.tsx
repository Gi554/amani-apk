import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import {
  AmaniMark,
  AmaniText,
  Band,
  Icon,
  KnotIllustration,
  ListRow,
  Screen,
  TabBar,
  Thumb,
  type TabKey,
} from '../../components';
import { spacing, useTheme } from '../../theme';

export interface BreatheScreenProps {
  onBreathe: () => void;
  onUntangle: () => void;
  onStrings: () => void;
  onOpenResources: () => void;
  onSelectTab: (tab: TabKey) => void;
  onHelp: () => void;
}

/** Trois objets à manipuler, sans score, sans chrono, sans récompense. */
export function BreatheScreen({
  onBreathe,
  onUntangle,
  onStrings,
  onOpenResources,
  onSelectTab,
  onHelp,
}: BreatheScreenProps) {
  const { colors } = useTheme();
  return (
    <Screen
      backdrop="copains"
      backdropColor="mango"
      footer={<TabBar active="breathe" onSelect={onSelectTab} onHelp={onHelp} />}
    >
      <Band color="mango" top>
        <AmaniText variant="title" style={{ marginTop: spacing.md }}>
          Rien à réussir ici.
        </AmaniText>
      </Band>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Respirer, deux minutes avec le cœur d’Amani"
        onPress={onBreathe}
        style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
      >
        <Band color="night">
          <AmaniText variant="heading">Respirer</AmaniText>
          <AmaniText>Deux minutes avec le cœur d’Amani</AmaniText>
          <View style={{ alignSelf: 'center', marginTop: spacing.md }}>
            <AmaniMark width={190} tone="onNight" decorative />
          </View>
        </Band>
      </Pressable>
      <View style={{ flexDirection: 'row' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Démêler un fil"
          onPress={onUntangle}
          style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.8 : 1 })}
        >
          <Band grow style={{ justifyContent: 'space-between', gap: spacing.md }}>
            <KnotIllustration width={130} />
            <AmaniText variant="heading">Démêler</AmaniText>
          </Band>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Pincer des cordes"
          onPress={onStrings}
          style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.8 : 1 })}
        >
          <Band grow style={{ justifyContent: 'space-between', gap: spacing.md }}>
            <Svg width="100%" height={81} viewBox="0 0 160 80" accessible={false}>
              {[0, 1, 2, 3, 4, 5].map((index) => {
                const x = 14 + index * 26;
                return (
                  <Path
                    key={index}
                    d={`M${x} 6Q${x + (index === 2 ? 24 : 0)} 40 ${x} 74`}
                    fill="none"
                    stroke={colors.ink}
                    strokeWidth={8 - index}
                    strokeLinecap="round"
                  />
                );
              })}
            </Svg>
            <AmaniText variant="heading">Pincer</AmaniText>
          </Band>
        </Pressable>
      </View>
      <Band grow>
        <ListRow
          title="Lire et écouter"
          subtitle="Articles, audios et vidéos"
          leading={
            <Thumb>
              <Icon name="play" />
            </Thumb>
          }
          onPress={onOpenResources}
        />
      </Band>
    </Screen>
  );
}
