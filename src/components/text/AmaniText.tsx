import { Children } from 'react';
import { Text, type TextProps } from 'react-native';
import { localTextStyle, useTheme, type ThemeColors, type TypographyVariant } from '../../theme';
import { mutedTextBands, useBandColor } from '../layout/bandContext';
import { frenchSpacing } from './frenchSpacing';

const headings: ReadonlySet<TypographyVariant> = new Set(['title', 'heading']);

export interface AmaniTextProps extends TextProps {
  variant?: TypographyVariant;
  /**
   * Nom d'une couleur du thème, jamais un code.
   * `inkMuted` devient `ink` sur une bande colorée, pour garder un contraste suffisant.
   */
  color?: keyof ThemeColors;
  align?: 'left' | 'center' | 'right';
}

/**
 * Tous les textes de l'app passent par ici. Les titres sont annoncés comme tels par TalkBack
 * et les espaces insécables du français sont posées automatiquement.
 */
export function AmaniText({
  variant = 'body',
  color = 'ink',
  align = 'left',
  style,
  children,
  ...rest
}: AmaniTextProps) {
  const { colors, typography } = useTheme();
  const band = useBandColor();
  const heading = headings.has(variant);
  const resolved = color === 'inkMuted' && !mutedTextBands.has(band) ? 'ink' : color;
  const local = localTextStyle(
    Children.toArray(children).filter((child) => typeof child === 'string').join(''),
    variant,
  );
  return (
    <Text
      accessibilityRole={heading ? 'header' : undefined}
      maxFontSizeMultiplier={heading ? 1.4 : 2}
      {...rest}
      style={[typography[variant], local, { color: colors[resolved], textAlign: align }, style]}
    >
      {Children.map(children, (child) =>
        typeof child === 'string' ? frenchSpacing(child) : child,
      )}
    </Text>
  );
}
