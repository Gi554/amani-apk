import {LockPanel,PrivateWindow} from '../PrivateWindow';
import { useContext, useEffect, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReducedMotion } from '../../animations/useReducedMotion';
import { durations, easings, radii, spacing, useTheme } from '../../theme';
import { BandColorProvider } from '../layout/bandContext';
import { AmaniText } from '../text/AmaniText';

const soft = Easing.bezier(...easings.soft);

export interface SheetProps {
  visible: boolean;
  /** Bouton retour d'Android ou appui hors de la feuille. */
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/** Feuille qui monte du bas, pour confirmer ou choisir. */
export function Sheet({ visible, onClose, title, children }: SheetProps) {
  const locked = !!useContext(LockPanel);
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!visible || reduced !== false) {
      progress.setValue(visible ? 1 : 0);
      return;
    }
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: durations.sheet,
      easing: soft,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, reduced, visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={locked?()=>{}:onClose}
    >
      <PrivateWindow><BandColorProvider value="paper">
        <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end' }}>
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: progress }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fermer"
              onPress={onClose}
              style={{ flex: 1, backgroundColor: colors.scrim }}
            />
          </Animated.View>
          <Animated.View
            accessibilityViewIsModal
            style={{
              maxHeight: height * 0.86,
              backgroundColor: colors.paper,
              borderTopLeftRadius: radii.sheet,
              borderTopRightRadius: radii.sheet,
              overflow: 'hidden',
              transform: [
                {
                  translateY: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [height, 0],
                  }),
                },
              ],
            }}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{
                padding: spacing.gutter,
                paddingTop: spacing.xl,
                paddingBottom: spacing.lg + insets.bottom,
              }}
            >
              <AmaniText variant="heading" style={{ marginBottom: spacing.xs }}>
                {title}
              </AmaniText>
              {children}
            </ScrollView>
          </Animated.View>
        </KeyboardAvoidingView>
      </BandColorProvider></PrivateWindow>
    </Modal>
  );
}
