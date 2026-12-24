/**
 * MediConnect visual system — change these values to recolour the entire app.
 * The teal aliases are retained for compatibility with older screens.
 */
export const C = {
  primary: '#4C63E6',
  primaryDark: '#293B96',
  primarySoft: '#EEF0FF',
  accent: '#0DB69F',
  accentSoft: '#E5F9F4',
  navy: '#14213D',
  ink: '#273552',
  muted: '#77839C',
  border: '#E5EAF3',
  bg: '#F7F9FD',
  white: '#FFFFFF',
  blue: '#3087D9',
  blueSoft: '#EAF4FF',
  orange: '#F3A04E',
  orangeSoft: '#FFF3E5',
  red: '#D9566B',
  redSoft: '#FFF0F1',
  green: '#0D9B78',
  teal: '#4C63E6',
  tealDark: '#293B96',
  tealSoft: '#EEF0FF',
};

export const R = { sm: 14, md: 20, lg: 28, pill: 999 };

export const shadow = {
  shadowColor: '#1A2C64',
  shadowOffset: { width: 0, height: 7 },
  shadowOpacity: 0.06,
  shadowRadius: 17,
  elevation: 2,
} as const;
