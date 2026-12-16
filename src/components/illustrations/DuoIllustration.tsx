import Svg, { Circle, G, Path } from 'react-native-svg';
import { illustrationColors as c } from '../../theme';
import { logoColors } from '../brand/logoColors';
import { LogoBrush, LogoDetails, LogoStrokes } from '../brand/LogoParts';

/** Deux personnes se parlent ; entre elles, le cœur du logo. À poser sur une bande lavande, décorative. */
export function DuoIllustration() {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 412 400"
      preserveAspectRatio="xMidYMax slice"
      accessible={false}
    >
      <G transform="translate(-22 92) scale(0.94)">
        <Path fill={c.mango} d="M-60 340C-50 306 -8 296 40 296C60 318 100 322 126 300C160 306 178 322 184 340Z" />
        <Path fill={c.skinWarm} d="M44 330C50 290 46 262 34 238C10 222 -4 190 -2 154C2 98 44 66 94 68C134 70 158 92 162 124C163 136 161 144 164 152C168 164 178 178 184 188C188 196 183 202 172 203C170 208 178 212 177 219C176 224 172 225 170 227C174 231 176 236 172 241C168 246 170 250 169 258C166 272 152 278 136 277C126 276 118 275 112 280C110 300 118 318 130 330Z" />
        <Path fill={c.skinWarmShade} d="M112 280C92 280 74 268 62 250C66 280 66 306 58 330H130C118 318 110 300 112 280Z" />
        <Path fill="none" stroke={c.skinWarmShade} strokeWidth={6} strokeLinecap="round" d="M66 168C56 160 46 168 48 182C50 194 62 198 66 190C68 184 62 180 60 176" />
        <Path fill="none" stroke={c.hair} strokeWidth={6} strokeLinecap="round" d="M126 150C134 157 144 157 150 152M120 130C130 122 142 122 151 128M172 227C164 229 156 227 151 222" />
        <Path fill={c.hair} d="M34 238C8 222 -6 190 -4 154C0 96 44 62 94 64C128 65 152 80 160 106C140 98 120 104 108 118C96 132 88 146 84 162C70 150 44 156 42 182C41 200 46 214 34 238Z" />
        <Path fill={c.hair} d="M-34 108C-50 94 -46 70 -30 64C-34 44 -14 28 4 36C18 20 44 28 46 46C60 56 56 80 42 88C40 106 22 116 6 110C-6 122 -28 120 -34 108Z" />
        <Path fill="none" stroke={c.mango} strokeWidth={10} strokeLinecap="round" d="M22 112C34 108 42 98 46 88" />
        <Circle cx={62} cy={212} r={9} fill={c.mango} />
      </G>
      <G transform="translate(434 92) scale(-0.94 0.94)">
        <Path fill={c.white} d="M-60 340C-50 306 -8 296 40 296C60 318 100 322 126 300C160 306 178 322 184 340Z" />
        <Path fill={c.skinDeep} d="M44 330C50 290 46 262 34 238C10 222 -4 190 -2 154C2 98 44 66 94 68C134 70 158 92 162 124C163 136 161 144 164 152C168 164 178 178 184 188C188 196 183 202 172 203C170 208 178 212 177 219C176 224 172 225 170 227C174 231 176 236 172 241C168 246 170 250 169 258C166 272 152 278 136 277C126 276 118 275 112 280C110 300 118 318 130 330Z" />
        <Path fill={c.skinDeepShade} d="M112 280C92 280 74 268 62 250C66 280 66 306 58 330H130C118 318 110 300 112 280Z" />
        <Path fill="none" stroke={c.skinDeepShade} strokeWidth={6} strokeLinecap="round" d="M66 168C56 160 46 168 48 182C50 194 62 198 66 190C68 184 62 180 60 176" />
        <Path fill="none" stroke={c.hair} strokeWidth={6} strokeLinecap="round" d="M126 150C134 157 144 157 150 152M120 130C130 122 142 122 151 128M172 227C164 229 156 227 151 222" />
        <Path fill={c.violetDeep} d="M38 232C10 214 -8 188 -6 150C-2 92 42 56 96 60C132 62 158 82 164 112C136 112 108 126 88 150C74 168 52 190 38 232Z" />
        <Path fill={c.violetDeep} d="M-2 168C-44 172 -58 136 -38 120C-54 98 -30 70 -6 84C10 92 14 130 -2 168Z" />
        <G fill="none" stroke={c.orchid} strokeWidth={9} strokeLinecap="round">
          <Path d="M12 190C22 140 70 96 142 92" />
          <Path d="M6 148C18 108 56 82 100 78" />
          <Path d="M-28 122C-18 118 -10 122 -6 130" />
        </G>
        <Path fill="none" stroke={c.mango} strokeWidth={8} strokeLinecap="round" d="M34 212C44 168 84 124 150 112" />
      </G>
      <G transform="translate(81 6) scale(0.1786)">
        <LogoBrush colors={logoColors.original} />
        <LogoStrokes colors={logoColors.original} />
        <LogoDetails colors={logoColors.original} />
      </G>
      <G fill="none" strokeLinecap="round" strokeWidth={11}>
        <Path stroke={c.orchid} d="M168 276C174 286 174 298 168 308" />
        <Path stroke={c.lilac} d="M185 264C195 282 195 302 185 320" />
        <Path stroke={c.lilac} d="M227 264C217 282 217 302 227 320" />
        <Path stroke={c.orchid} d="M244 276C238 286 238 298 244 308" />
      </G>
    </Svg>
  );
}
