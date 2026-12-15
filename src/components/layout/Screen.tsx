import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StatusBar, View } from 'react-native';
import { createEnterSequence, EnterContext } from '../../animations/enterContext';
import { useTheme } from '../../theme';

export interface ScreenProps {
  children: ReactNode;
  /** Reste visible sous le contenu : barre d'onglets, saisie d'un message. */
  footer?: ReactNode;
  /** `false` quand l'écran gère lui-même son défilement, comme une conversation. */
  scroll?: boolean;
  /** À activer si la première bande est sombre (`night`). */
  darkTop?: boolean;
  /** `false` pour un écran qui doit être lisible à l'instant même, comme l'aide. */
  animated?: boolean;
}

export function Screen({ children, footer, scroll = true, darkTop = false, animated = true }: ScreenProps) {
  const { colors, scheme } = useTheme();
  const [sequence] = useState(() => createEnterSequence());
  return (
    <EnterContext.Provider value={animated ? sequence : null}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: colors.paper }}>
        <StatusBar barStyle={darkTop || scheme === 'dark' ? 'light-content' : 'dark-content'} />
        {scroll ? (
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={{ flex: 1 }}>{children}</View>
        )}
        {footer}
      </KeyboardAvoidingView>
    </EnterContext.Provider>
  );
}
