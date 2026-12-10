import { Platform } from 'react-native';

export const colors = {
  bg: '#0D0652',
  bgAlt: '#130C5E',
  surface: '#19116B',
  surfaceAlt: '#1B1373',
  surfaceStrong: '#221B7A',
  ink: '#FFFFFF',
  ink2: '#E0E7FF',
  ink3: '#C7D2FE',
  ink4: '#A5B4FC',
  ink5: '#8B93D9',
  border: '#2C2487',
  borderStrong: '#3C34A8',
  primary: '#34F5A4',
  primary2: '#34F5A4',
  primary3: '#7CF7C6',
  primarySoft: 'rgba(52,245,164,0.13)',
  accent: '#34F5A4',
  accent2: '#5EF7B8',
  accentSoft: 'rgba(52,245,164,0.13)',
  neon: '#34F5A4',
  neonSoft: 'rgba(52,245,164,0.14)',
  cyan: '#38BDF8',
  cyanSoft: 'rgba(56,189,248,0.15)',
  violet: '#A78BFA',
  violetSoft: 'rgba(167,139,250,0.16)',
  pink: '#F472B6',
  pinkSoft: 'rgba(244,114,182,0.15)',
  lime: '#A3E635',
  limeSoft: 'rgba(163,230,53,0.14)',
  amber: '#FBBF24',
  amberSoft: 'rgba(251,191,36,0.15)',
  orange: '#FB923C',
  orangeSoft: 'rgba(251,146,60,0.15)',
  danger: '#FB7185',
  dangerSoft: 'rgba(251,113,133,0.15)',
  info: '#38BDF8',
  infoSoft: 'rgba(56,189,248,0.15)',
  navy: '#070C24',
  navy2: '#111A3E',
  white: '#FFFFFF',
};

export const gradients = {
  brand: ['#34F5A4', '#10B981'],
  brandDeep: ['#2DD4BF', '#3B82F6'],
  hero: ['#0D0652', '#1B1373', '#2E1FA8'],
  heroRose: ['#130C5E', '#3A1058', '#5A1668'],
  heroCyan: ['#0D0652', '#123A6B', '#1B5A8A'],
  navy: ['#070C24', '#0D0652'],
  mint: ['#34F5A4', '#10B981'],
  cyan: ['#38BDF8', '#2563EB'],
  violet: ['#A78BFA', '#7C3AED'],
  sunset: ['#FBBF24', '#FB7185'],
  aurora: ['#34F5A4', '#38BDF8', '#A78BFA'],
};

export const lineGradients = [
  ['#10B981', '#047857'],
  ['#0EA5E9', '#1D4ED8'],
  ['#F59E0B', '#C2410C'],
  ['#8B5CF6', '#6D28D9'],
  ['#EC4899', '#9D174D'],
  ['#84CC16', '#4D7C0F'],
];

export function gradientForLinha(index = 0) {
  return lineGradients[Math.abs(index) % lineGradients.length];
}

export const accentList = [
  colors.neon,
  colors.cyan,
  colors.amber,
  colors.violet,
  colors.pink,
  colors.lime,
];

export function accentForIndex(index = 0) {
  return accentList[Math.abs(index) % accentList.length];
}

const SOFT_BY_ACCENT = {
  [colors.neon]: colors.neonSoft,
  [colors.cyan]: colors.cyanSoft,
  [colors.amber]: colors.amberSoft,
  [colors.violet]: colors.violetSoft,
  [colors.pink]: colors.pinkSoft,
  [colors.lime]: colors.limeSoft,
};

export function softForAccent(accent) {
  return SOFT_BY_ACCENT[accent] || colors.primarySoft;
}

export function tintForAccent(accent, alpha = '40') {
  return `${accent}${alpha}`;
}

export const cityAccents = {
  Valinhos: colors.neon,
  Campinas: colors.cyan,
  'São Paulo': colors.violet,
};

export function accentForCidade(nome = '') {
  return cityAccents[nome] || colors.cyan;
}

export const avatarGradients = [
  ['#34F5A4', '#38BDF8'],
  ['#A78BFA', '#F472B6'],
  ['#FBBF24', '#FB7185'],
  ['#38BDF8', '#818CF8'],
  ['#A3E635', '#34F5A4'],
];

export function avatarGradientFor(nome = '') {
  const texto = String(nome || 'buddy');
  let hash = 0;
  for (let i = 0; i < texto.length; i += 1) {
    hash = (hash * 31 + texto.charCodeAt(i)) % 9973;
  }
  return avatarGradients[hash % avatarGradients.length];
}

export const radius = {
  xs: 8,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  xxl: 30,
  pill: 999,
};

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 28,
  xxl: 40,
};

export const shadow = {
  card: Platform.select({
    web: { boxShadow: '0 18px 44px rgba(0, 0, 0, 0.38)' },
    default: {
      shadowColor: '#000000',
      shadowOpacity: 0.38,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 12 },
      elevation: 7,
    },
  }),
  soft: Platform.select({
    web: { boxShadow: '0 8px 22px rgba(0, 0, 0, 0.3)' },
    default: {
      shadowColor: '#000000',
      shadowOpacity: 0.3,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 6 },
      elevation: 4,
    },
  }),
  none: {
    shadowColor: 'transparent',
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
};

export const layout = {
  maxWidth: 1200,
  desktopBreakpoint: 920,
  tabletBreakpoint: 640,
  wideBreakpoint: 1120,
  sidebarWidth: 264,
  pagePaddingDesktop: 36,
  pagePaddingTablet: 28,
  pagePaddingMobile: 16,
  gridGap: 18,
};

export const interactive =
  Platform.OS === 'web' ? { cursor: 'pointer' } : {};
