// Full-colour illustrations from the design system's Illustrations group.
// They carry their own gradients and do not recolour with the theme.
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

type Props = { size?: number };

export function Bud({ size = 52 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <LinearGradient id="bud" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#ffd0bf" />
          <Stop offset="1" stopColor="#f08a6c" />
        </LinearGradient>
      </Defs>
      <Ellipse cx="32" cy="58" rx="14" ry="3.5" fill="#f08a6c" opacity={0.25} />
      <Path d="M32 58 V36" stroke="#c9634a" strokeWidth={3.5} strokeLinecap="round" />
      <Path d="M32 40 C24 40 20 34 22 28 C27 30 31 34 32 40Z" fill="#f4a68c" />
      <Path d="M32 38 C22 34 20 20 32 8 C44 20 42 34 32 38Z" fill="url(#bud)" />
      <Path d="M32 38 C28 30 28 20 32 12" stroke="#fff" strokeWidth={1.6} fill="none" opacity={0.55} strokeLinecap="round" />
    </Svg>
  );
}

export function Egg({ size = 52 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <RadialGradient id="egg" cx="0.38" cy="0.35" r="0.7">
          <Stop offset="0" stopColor="#fffbe8" />
          <Stop offset="0.55" stopColor="#ffe082" />
          <Stop offset="1" stopColor="#f6c23e" />
        </RadialGradient>
      </Defs>
      <Circle cx="34" cy="34" r="27" fill="#ffe082" opacity={0.3} />
      <Circle cx="34" cy="34" r="21" fill="#ffe082" opacity={0.4} />
      <Circle cx="34" cy="34" r="15" fill="url(#egg)" />
      <Circle cx="37" cy="36" r="5" fill="#fff" opacity={0.9} />
      <Circle cx="29" cy="28" r="3" fill="#fff" opacity={0.8} />
    </Svg>
  );
}

export function DropArt({ size = 52 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <LinearGradient id="drop" x1="0.2" y1="0" x2="0.8" y2="1">
          <Stop offset="0" stopColor="#ff9ec2" />
          <Stop offset="1" stopColor="#b0275a" />
        </LinearGradient>
      </Defs>
      <Ellipse cx="32" cy="58" rx="14" ry="3.5" fill="#b0275a" opacity={0.2} />
      <Path d="M32 6 C32 6 13 28 13 40 a19 19 0 0 0 38 0 C51 28 32 6 32 6Z" fill="url(#drop)" />
      <Path d="M22 38 C22 32 25 27 28 23" stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.65} />
      <Circle cx="23" cy="44" r="2" fill="#fff" opacity={0.6} />
    </Svg>
  );
}

export function MoonArt({ size = 52 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <LinearGradient id="moon" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#e6d2f2" />
          <Stop offset="1" stopColor="#a978c4" />
        </LinearGradient>
      </Defs>
      <Ellipse cx="32" cy="58" rx="14" ry="3.5" fill="#a978c4" opacity={0.25} />
      <Path d="M40 8 A22 22 0 1 0 54 44 A18 18 0 1 1 40 8Z" fill="url(#moon)" />
      <Circle cx="50" cy="14" r="2.5" fill="#a978c4" opacity={0.6} />
      <Circle cx="56" cy="24" r="1.6" fill="#a978c4" opacity={0.5} />
    </Svg>
  );
}

export function ShieldArt({ size = 104 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 96 96">
      <Defs>
        <LinearGradient id="shp" x1="0.2" y1="0" x2="0.8" y2="1">
          <Stop offset="0" stopColor="#ffb6d0" />
          <Stop offset="1" stopColor="#b0275a" />
        </LinearGradient>
      </Defs>
      <Circle cx="48" cy="50" r="44" fill="#fff" opacity={0.45} />
      <Ellipse cx="48" cy="88" rx="22" ry="4" fill="#b0275a" opacity={0.18} />
      <Path d="M48 10 L76 20 V44 C76 62 64 74 48 82 C32 74 20 62 20 44 V20 Z" fill="url(#shp)" />
      <Path d="M28 24 L48 17 V40" stroke="#fff" strokeWidth={3} fill="none" opacity={0.45} strokeLinecap="round" strokeLinejoin="round" />
      <Rect x="37" y="42" width="22" height="18" rx="5" fill="#fff" />
      <Path d="M41 42 V37 a7 7 0 0 1 14 0 V42" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
      <Circle cx="48" cy="51" r="3" fill="#b0275a" />
    </Svg>
  );
}
