import Svg, { Path } from 'react-native-svg';

const HEIGHT = 12;

/** Bord dentelé sous le reçu, comme un ticket qu'on vient de détacher. Décoratif. */
export function TicketEdge({ width, color }: { width: number; color: string }) {
  const teeth = Math.max(1, Math.round(width / 20));
  const step = width / teeth;
  const edge = Array.from(
    { length: teeth },
    (_, index) => `L${(index + 0.5) * step} ${HEIGHT}L${(index + 1) * step} 0`,
  ).join('');
  return (
    // Un pixel de recouvrement évite une fente entre le reçu et son bord.
    <Svg width={width} height={HEIGHT + 1} accessible={false} style={{ marginTop: -1 }}>
      <Path d={`M0 0${edge}Z`} fill={color} />
    </Svg>
  );
}
