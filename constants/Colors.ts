export const Colors = {
  primary: '#9B7B5E',
  primaryDark: '#6B5344',
  primaryLight: '#B89968',

  secondary: '#D4A574',
  secondaryLight: '#E8C9A0',

  accent: '#D4A574',
  accentLight: '#E8C9A0',

  success: '#7CB342',
  warning: '#FB8C00',
  error: '#E53935',

  text: {
    primary: '#3D2817',
    secondary: '#6B5344',
    tertiary: '#8B7355',
    inverse: '#FFFBF5',
  },

  background: {
    primary: '#FFFBF5',
    secondary: '#F5E6D3',
    tertiary: '#EDD9C3',
    dark: '#3D2817',
  },

  border: {
    light: '#E8D4B8',
    medium: '#D4A574',
    dark: '#9B7B5E',
  },

  overlay: {
    light: 'rgba(61, 40, 23, 0.1)',
    medium: 'rgba(61, 40, 23, 0.3)',
    dark: 'rgba(61, 40, 23, 0.6)',
  },
};

export const Shadows = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

export const Typography = {
  h1: {
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 38,
  },
  h2: {
    fontSize: 28,
    fontWeight: '700' as const,
    lineHeight: 34,
  },
  h3: {
    fontSize: 24,
    fontWeight: '600' as const,
    lineHeight: 29,
  },
  h4: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 24,
  },
  body: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
  },
  bodyLarge: {
    fontSize: 18,
    fontWeight: '400' as const,
    lineHeight: 27,
  },
  caption: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  small: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 16,
  },
};
