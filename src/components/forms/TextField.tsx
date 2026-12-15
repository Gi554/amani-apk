import { hideOnInterruption } from '../../services/passwordVisibility';
import { useLayoutEffect, useState, type ComponentRef, type Ref } from 'react';
import { AppState, TextInput, View, type TextInputProps } from 'react-native';
import { borders, radii, sizes, spacing, useTheme } from '../../theme';
import { IconButton } from '../actions/IconButton';
import { Icon } from '../icons/Icon';
import { AmaniText } from '../text/AmaniText';

export interface TextFieldProps
  extends Omit<TextInputProps, 'style' | 'secureTextEntry' | 'placeholderTextColor' | 'editable'> {
  label: string;
  hint?: string;
  /** Signalée par une icône et un texte, jamais par du rouge. */
  error?: string;
  /** Masque la saisie et ajoute un bouton pour l'afficher. */
  password?: boolean;
  /** `code` agrandit la saisie d'un code à usage unique. */
  look?: 'default' | 'code';
  disabled?: boolean;
  ref?: Ref<ComponentRef<typeof TextInput>>;
}

export function TextField({
  label,
  hint,
  error,
  password = false,
  look = 'default',
  disabled = false,
  multiline = false,
  onFocus,
  onBlur,
  ref,
  ...rest
}: TextFieldProps) {
  const { colors, typography } = useTheme();
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  useLayoutEffect(() => {
    if (password && visible) return hideOnInterruption(AppState, () => setVisible(false));
  }, [password, visible]);
  const code = look === 'code';
  return (
    <View style={{ marginBottom: spacing.md }}>
      <AmaniText
        variant="bodyStrong"
        importantForAccessibility="no"
        style={{ marginBottom: spacing.xxs }}
      >
        {label}
      </AmaniText>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: code ? 92 : sizes.field,
          // Contour toujours de même place : seule la couleur et l'épaisseur du trait changent.
          padding: focused ? 0 : borders.focus - borders.control,
          borderWidth: focused ? borders.focus : borders.control,
          borderColor: focused ? colors.accent : colors.ink,
          borderRadius: radii.field,
          backgroundColor: colors.paper,
          opacity: disabled ? 0.5 : 1,
        }}
      >
        <TextInput
          {...rest}
          ref={ref}
          multiline={multiline}
          editable={!disabled}
          secureTextEntry={password && !visible}
          accessibilityLabel={label}
          accessibilityHint={error ?? hint}
          placeholderTextColor={colors.inkMuted}
          selectionColor={colors.accent}
          maxFontSizeMultiplier={code ? 1.2 : 2}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={{
            flex: 1,
            color: colors.ink,
            fontFamily: code ? typography.figure.fontFamily : typography.body.fontFamily,
            fontSize: code ? 42 : typography.body.fontSize,
            textAlign: code ? 'center' : 'left',
            letterSpacing: code ? 3 : 0,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.xs,
            minHeight: multiline ? 120 : undefined,
            textAlignVertical: multiline ? 'top' : 'center',
          }}
        />
        {password ? (
          <IconButton
            icon={visible ? 'eyeOff' : 'eye'}
            label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            onPress={() => setVisible((value) => !value)}
          />
        ) : null}
      </View>
      {error ? (
        <View
          accessibilityLiveRegion="polite"
          style={{ flexDirection: 'row', gap: spacing.xs, marginTop: spacing.xs }}
        >
          <Icon name="alert" size={20} />
          <AmaniText variant="captionStrong" style={{ flex: 1 }}>
            {error}
          </AmaniText>
        </View>
      ) : hint ? (
        <AmaniText variant="caption" color="inkMuted" style={{ marginTop: spacing.xs }}>
          {hint}
        </AmaniText>
      ) : null}
    </View>
  );
}
