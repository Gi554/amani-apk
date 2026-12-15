import { StatusBar, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AmaniMarkIntro } from './src/animations';
import { ThemeProvider, useAmaniFonts, useTheme } from './src/theme';

function Root() {
  const { colors, scheme, typography } = useTheme();
  const { loaded } = useAmaniFonts();
  const { width } = useWindowDimensions();
  const dark = scheme === 'dark';

  return (
    <SafeAreaView style={[styles.page, { backgroundColor: colors.paper }]}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      <View accessible={false} importantForAccessibility="no-hide-descendants">
        <AmaniMarkIntro width={Math.min(224, width * 0.56)} tone={dark ? 'onNight' : 'original'} />
      </View>
      <Text accessibilityRole="header" style={[loaded && typography.figure, { color: colors.ink }]}>
        Amani
      </Text>
      <Text style={[loaded && typography.body, { color: colors.inkMuted }]}>
        Version de développement
      </Text>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Root />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
});
