import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { TONE } from '@/constants/ui';

const S = { stroke: TONE.ink, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;

export const HomeIcon = ({ size = 28 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Path d="M8 23 L24 9 L40 23 M13 20 V38 H35 V20" {...S} />
  </Svg>
);
export const LockIcon = ({ size = 26 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Rect x={11} y={21} width={26} height={20} rx={6} {...S} />
    <Path d="M16 21 V15 A8 8 0 0 1 32 15 V21" {...S} />
  </Svg>
);
export const ReplayIcon = ({ size = 34 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Path d="M38 24 A14 14 0 1 1 33.5 13.8 M34 7 V15 H26" {...S} />
  </Svg>
);
export const GridIcon = ({ size = 34 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    {[9, 27].flatMap((x) => [9, 27].map((y) => <Rect key={`${x}${y}`} x={x} y={y} width={12} height={12} rx={4} {...S} />))}
  </Svg>
);
export const SpeakerIcon = ({ size = 26 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Path d="M8 19 H15 L24 11 V37 L15 29 H8 Z M30 17 A10 10 0 0 1 30 31 M34 12 A16 16 0 0 1 34 36" {...S} />
  </Svg>
);
export const HandIcon = ({ size = 52 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Path
      d="M19 22 V9 A3.5 3.5 0 0 1 26 9 V21 M26 19 A3.5 3.5 0 0 1 33 19 V22 M33 21 A3.5 3.5 0 0 1 40 21 V30 C40 38 35 43 28 43 H25 C20 43 17 40 14 36 L8.5 28.5 A3.3 3.3 0 0 1 13.5 24.5 L19 30 V22"
      fill="#FFFFFF"
      stroke={TONE.ink}
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);
export const DotIcon = () => (
  <Svg width={10} height={10}>
    <Circle cx={5} cy={5} r={4} fill={TONE.ink} />
  </Svg>
);

export const EyeIcon = ({ size = 28, off = false }: { size?: number; off?: boolean }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Path d="M5 24 C12 12 36 12 43 24 C36 36 12 36 5 24 Z" {...S} />
    <Circle cx={24} cy={24} r={5} {...S} />
    {off ? <Path d="M10 40 L38 8" {...S} /> : null}
  </Svg>
);

export const WhereIcon = ({ size = 28 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Path d="M24 42 C14 30 11 25 11 19 A13 13 0 0 1 37 19 C37 25 34 30 24 42 Z" {...S} />
    <Circle cx={24} cy={19} r={4.5} {...S} />
  </Svg>
);
export const CountIcon = ({ size = 28 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    {[11, 24, 37].map((x) => (
      <Circle key={x} cx={x} cy={26} r={5} {...S} />
    ))}
    <Path d="M11 13 H13 M24 13 H26 M37 13 H39" {...S} />
  </Svg>
);
export const HiddenIcon = ({ size = 28 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Path d="M16 24 A8 8 0 0 1 32 24" {...S} />
    <Path d="M6 42 A12 12 0 0 1 18 30 H30 A12 12 0 0 1 42 42 Z" {...S} />
  </Svg>
);
export const SwapIcon = ({ size = 28 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Path d="M9 18 H37 M30 10 L38 18 L30 26 M39 32 H11 M18 24 L10 32 L18 40" {...S} />
  </Svg>
);
