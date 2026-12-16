// Cyra design tokens, ported from the Cyra Fit design system (tokens.json).
// Light mode uses a pure white background: the pink hero gradient fades
// into white just past the middle of the screen.

export type ColorTokens = {
  hero100: string;
  hero200: string;
  hero300: string;
  heroText: string;
  surface100: string;
  surface200: string;
  surfaceRaised: string;
  glass: string;
  glassSoft: string;
  ink: string;
  inkMuted: string;
  line: string;
  lineStrong: string;
  orb100: string;
  orb200: string;
  orb300: string;
  orb400: string;
  onOrb: string;
  period: string;
  onPeriod: string;
  periodSoft: string;
  periodText: string;
  follicular: string;
  follicularSoft: string;
  follicularText: string;
  ovulation: string;
  onOvulation: string;
  ovulationSoft: string;
  ovulationText: string;
  luteal: string;
  lutealSoft: string;
  lutealText: string;
  red: string;
  redSoft: string;
  redText: string;
  focusRing: string;
};

export const light: ColorTokens = {
  hero100: '#f39bbb',
  hero200: '#f7bfd2',
  hero300: '#fbdbe6',
  heroText: '#7a1f45',
  surface100: '#ffffff',
  surface200: '#fff0f5',
  surfaceRaised: '#ffffff',
  glass: 'rgba(255,255,255,0.6)',
  glassSoft: 'rgba(255,255,255,0.45)',
  ink: '#3b1a28',
  inkMuted: '#6b4052',
  line: '#f3cdd9',
  lineStrong: '#b07a8f',
  orb100: '#ffb6d0',
  orb200: '#f2729f',
  orb300: '#e04c84',
  orb400: '#c93a72',
  onOrb: '#ffffff',
  period: '#b0275a',
  onPeriod: '#ffffff',
  periodSoft: '#ffd6e4',
  periodText: '#a0204f',
  follicular: '#f08a6c',
  follicularSoft: '#fde2d8',
  follicularText: '#8a3b22',
  ovulation: '#f6c23e',
  onOvulation: '#3b2a05',
  ovulationSoft: '#fdf0c4',
  ovulationText: '#7a5a08',
  luteal: '#a978c4',
  lutealSoft: '#efe2f6',
  lutealText: '#6a3f86',
  red: '#e53935',
  redSoft: '#fdd5d3',
  redText: '#9b1c1c',
  focusRing: '#3b1a28',
};

export const dark: ColorTokens = {
  hero100: '#6b2448',
  hero200: '#4a1a33',
  hero300: '#361528',
  heroText: '#ffb3cf',
  surface100: '#2a1220',
  surface200: '#351828',
  surfaceRaised: '#3d1d2f',
  glass: 'rgba(255,255,255,0.10)',
  glassSoft: 'rgba(255,255,255,0.07)',
  ink: '#fbe9f0',
  inkMuted: '#d4a9bb',
  line: '#55304a',
  lineStrong: '#9a6f84',
  orb100: '#ff9ec2',
  orb200: '#e2588f',
  orb300: '#c93a72',
  orb400: '#9e2559',
  onOrb: '#ffffff',
  period: '#f06a9a',
  onPeriod: '#2a1220',
  periodSoft: '#5a2140',
  periodText: '#ffa8c6',
  follicular: '#f4a07f',
  follicularSoft: '#4a2a20',
  follicularText: '#ffc2a8',
  ovulation: '#f6c23e',
  onOvulation: '#3b2a05',
  ovulationSoft: '#3f3312',
  ovulationText: '#ffe08a',
  luteal: '#c39bdc',
  lutealSoft: '#3e2650',
  lutealText: '#dcc3f0',
  red: '#ef5350',
  redSoft: '#5a2224',
  redText: '#ffb3b0',
  focusRing: '#fbe9f0',
};

export const space = { s1: 4, s2: 8, s3: 10, s4: 16, s5: 20, s6: 32 } as const;

export const radius = { sm: 12, md: 18, lg: 22, xl: 28, pill: 999 } as const;

export const fonts = {
  display: 'Fraunces_600SemiBold',
  sans: 'NunitoSans_400Regular',
  sansSemi: 'NunitoSans_600SemiBold',
  sansBold: 'NunitoSans_700Bold',
  sansHeavy: 'NunitoSans_800ExtraBold',
} as const;

export const shadows = {
  light: {
    card: '0px 4px 14px rgba(176,39,90,0.08)',
    float: '0px 8px 18px rgba(176,39,90,0.35)',
    orb: '0px 18px 34px rgba(201,58,114,0.35)',
  },
  dark: {
    card: '0px 4px 14px rgba(0,0,0,0.35)',
    float: '0px 8px 18px rgba(0,0,0,0.5)',
    orb: '0px 18px 34px rgba(0,0,0,0.5)',
  },
} as const;
