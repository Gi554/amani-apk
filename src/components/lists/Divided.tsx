import { Children, Fragment, type ReactNode } from 'react';
import { View } from 'react-native';
import { borders, useTheme } from '../../theme';

export interface DividedProps {
  children: ReactNode;
}

/** Sépare des lignes par un filet, sans filet au-dessus de la première. */
export function Divided({ children }: DividedProps) {
  const { colors } = useTheme();
  return (
    <View>
      {Children.map(children, (child, index) => (
        <Fragment>
          {index > 0 && child ? (
            <View style={{ height: borders.line, backgroundColor: colors.line }} />
          ) : null}
          {child}
        </Fragment>
      ))}
    </View>
  );
}
