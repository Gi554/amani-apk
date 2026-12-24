import { StatusBar, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AmaniMark,
  AmaniText,
  Band,
  Button,
  FacesScene,
  HelpButton,
  Screen,
  TextLink,
} from '../../components';
import { brandColors, festiveColors, isNewYear, spacing, ThemeProvider, useTheme } from '../../theme';
import type { WelcomeScreenProps } from './WelcomeScreen';

const TITLE = { fontSize: 50, lineHeight: 54 } as const;
const TITLE_SMALL = { fontSize: 38, lineHeight: 42 } as const;

/** Bienvenue de l'édition 2027. Les boutons restent visibles, le reste défile. */
export function Welcome2027({
  onStart,
  onLogin,
  onSkip,
  onHelp,
  now = new Date(),
}: WelcomeScreenProps & { now?: Date }) {
  const { season } = useTheme();
  const { width, height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const small = width / fontScale < 340 || height / fontScale < 760;
  return (
    <Screen
      footer={
        <Band bottom style={{ paddingTop: spacing.md, paddingBottom: spacing.xs }}>
          <View style={{ gap: spacing.xs }}>
            <Button label="Commencer" onPress={onStart} />
            <Button label="Explorer sans compte" variant="outline" onPress={onSkip} />
          </View>
          <TextLink label="J’ai déjà un compte" align="center" onPress={onLogin} />
        </Band>
      }
    >
      {/* L'or est clair dans les deux modes : le texte y reste foncé, même la nuit. */}
      <ThemeProvider preference="light" season={season}>
        <StatusBar barStyle="dark-content" />
        <View
          style={{
            flexGrow: 1,
            paddingTop: insets.top + spacing.xs,
            backgroundColor: festiveColors.gold,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: spacing.gutter,
            }}
          >
            <AmaniMark width={84} color={brandColors.violet} />
            <HelpButton onPress={onHelp} />
          </View>
          <View style={{ paddingHorizontal: spacing.gutter, paddingTop: spacing.md }}>
            <AmaniText
              variant="title"
              maxFontSizeMultiplier={1.2}
              style={small ? TITLE_SMALL : TITLE}
            >
              {isNewYear(now) ? 'Bonne année ! On commence ensemble ?' : 'On commence ensemble ?'}
            </AmaniText>
            <AmaniText variant="heading" style={{ marginTop: spacing.sm }}>
              Un carnet à vous, des gens formés pour écouter, et de quoi souffler.
            </AmaniText>
          </View>
          <View style={{ flexGrow: 1, justifyContent: 'flex-end', paddingTop: spacing.xs }}>
            <FacesScene width={width} />
          </View>
        </View>
      </ThemeProvider>
    </Screen>
  );
}
