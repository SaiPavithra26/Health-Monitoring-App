import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

// Color Palette
export const colors = {
  // Primary Colors (Purple)
  primary: {
    50: '#faf5ff',
    100: '#f3e8ff',
    200: '#e9d5ff',
    300: '#d8b4fe',
    400: '#c084fc',
    500: '#a855f7',
    600: '#9333ea',
    700: '#7e22ce',
    800: '#6b21a8',
    900: '#581c87',
  },
  
  // Secondary Colors (Pink)
  secondary: {
    50: '#fdf2f8',
    100: '#fce7f3',
    200: '#fbcfe8',
    300: '#f9a8d4',
    400: '#f472b6',
    500: '#ec4899',
    600: '#db2777',
    700: '#be185d',
    800: '#9f1239',
    900: '#831843',
  },
  
  // Accent Colors (Blue)
  accent: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',
  },
  
  // Gray Scale
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
  },
  
  // Semantic Colors
  success: {
    light: '#86efac',
    main: '#22c55e',
    dark: '#15803d',
  },
  error: {
    light: '#fca5a5',
    main: '#ef4444',
    dark: '#b91c1c',
  },
  warning: {
    light: '#fcd34d',
    main: '#f59e0b',
    dark: '#b45309',
  },
  info: {
    light: '#93c5fd',
    main: '#3b82f6',
    dark: '#1e40af',
  },
  
  // Background Colors
  background: {
    light: '#ffffff',
    default: '#f9fafb',
    dark: '#111827',
  },
  
  // Text Colors
  text: {
    primary: '#111827',
    secondary: '#6b7280',
    disabled: '#9ca3af',
    inverse: '#ffffff',
  },
};

// Typography
export const typography = {
  fontFamily: {
    regular: 'System',
    medium: 'System',
    semibold: 'System',
    bold: 'System',
  },
  
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
  },
  
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  
  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },
};

// Spacing
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
};

// Border Radius
export const borderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  '3xl': 24,
  full: 9999,
};

// Shadows
export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 16,
  },
};

// Layout
export const layout = {
  window: {
    width,
    height,
  },
  isSmallDevice: width < 375,
  isMediumDevice: width >= 375 && width < 768,
  isLargeDevice: width >= 768,
};

// Animation Duration
export const animation = {
  duration: {
    fast: 200,
    normal: 300,
    slow: 500,
  },
  easing: {
    easeIn: 'ease-in' as const,
    easeOut: 'ease-out' as const,
    easeInOut: 'ease-in-out' as const,
  },
};

// Theme Types
export type Theme = {
  colors: typeof colors;
  typography: typeof typography;
  spacing: typeof spacing;
  borderRadius: typeof borderRadius;
  shadows: typeof shadows;
  layout: typeof layout;
  animation: typeof animation;
};

// Light Theme
export const lightTheme: Theme = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  layout,
  animation,
};

// Dark Theme
export const darkTheme: Theme = {
  ...lightTheme,
  colors: {
    ...colors,
    background: {
      light: '#1f2937',
      default: '#111827',
      dark: '#000000',
    },
    text: {
      primary: '#f9fafb',
      secondary: '#d1d5db',
      disabled: '#6b7280',
      inverse: '#111827',
    },
  },
};

// Helper function to get theme based on mode
export const getTheme = (mode: 'light' | 'dark' = 'light'): Theme => {
  return mode === 'dark' ? darkTheme : lightTheme;
};

// Context-aware theme helper
export const getContextualTheme = (
  baseTheme: 'light' | 'dark',
  context?: {
    isNightTime?: boolean;
    isWorkout?: boolean;
    stressLevel?: 'low' | 'medium' | 'high';
  }
): Theme => {
  let theme = getTheme(baseTheme);

  if (context?.isNightTime) {
    // Use dark theme with reduced brightness
    theme = {
      ...darkTheme,
      colors: {
        ...darkTheme.colors,
        primary: {
          ...colors.primary,
          500: '#7c3aed', // Slightly dimmer purple
        },
      },
    };
  }

  if (context?.isWorkout) {
    // High contrast theme for workouts
    theme = {
      ...theme,
      colors: {
        ...theme.colors,
        primary: {
          ...colors.accent,
          500: '#ef4444', // Red for energy
        },
      },
    };
  }

  if (context?.stressLevel === 'high') {
    // Calming theme for high stress
    theme = {
      ...theme,
      colors: {
        ...theme.colors,
        primary: {
          ...colors.accent,
          500: '#3b82f6', // Calming blue
        },
      },
    };
  }

  return theme;
};

// Export default theme
export default lightTheme;