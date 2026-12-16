import Svg, { Circle, Path } from 'react-native-svg';
import { illustrationColors, useTheme } from '../../../theme';
import type { DayMoment } from './moments';

const RAYS = 'M22 4V8M9.300 9.300L12 12M4 22H8M40 22H36M34.700 9.300L32 12';

/** Petit ciel posé devant les heures : soleil levant, plein soleil ou lune. Décoratif. */
export function PartOfDay({ moment, size = 36 }: { moment: DayMoment; size?: number }) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 44 44" accessible={false}>
      {moment === 'evening' ? (
        <Path d="M27 5A17 17 0 1 0 39 28A14 14 0 0 1 27 5Z" fill={illustrationColors.lilac} />
      ) : (
        <>
          <Path
            d={moment === 'morning' ? RAYS : `${RAYS}M22 40V36M9.300 34.700L12 32M34.700 34.700L32 32`}
            stroke={illustrationColors.mango}
            strokeWidth={4}
            strokeLinecap="round"
          />
          {moment === 'morning' ? (
            <>
              <Path d="M11 30V24A11 11 0 0 1 33 24V30Z" fill={illustrationColors.mango} />
              <Path d="M4 32H40" stroke={colors.accent} strokeWidth={4} strokeLinecap="round" />
            </>
          ) : (
            <Circle cx={22} cy={22} r={10} fill={illustrationColors.mango} />
          )}
        </>
      )}
    </Svg>
  );
}
