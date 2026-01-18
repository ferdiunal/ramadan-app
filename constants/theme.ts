/**
 * Theme colors for the Ramazan app
 * These colors are synchronized with tailwind.config.js
 * Use NativeWind classes (bg-background, text-foreground, etc.) for styling
 * This file is for programmatic access when needed (e.g., in StyleSheet or native components)
 */

import { Platform } from 'react-native';

export const Colors = {
  light: {
    // Backgrounds
    background: '#FFFFFF',
    surface: '#F8FAFC',
    card: '#FFFFFF',
    cardElevated: '#F1F5F9',

    // Text
    text: '#0F172A',
    textMuted: '#64748B',
    textSubtle: '#94A3B8',

    // Accent (Gold - Ramazan theme)
    accent: '#B8860B',
    accentLight: '#DAA520',
    accentMuted: '#D4AF37',

    // Primary
    primary: '#1E40AF',
    primaryForeground: '#FFFFFF',

    // Secondary
    secondary: '#F1F5F9',
    secondaryForeground: '#475569',

    // Borders
    border: '#E2E8F0',
    borderMuted: '#F1F5F9',

    // Status
    success: '#16A34A',
    warning: '#D97706',
    error: '#DC2626',
    info: '#0284C7',

    // Tab bar
    tabbar: '#FFFFFF',
    tabbarActive: '#B8860B',
    tabbarInactive: '#64748B',

    // Legacy compatibility
    tint: '#B8860B',
    icon: '#64748B',
    tabIconDefault: '#64748B',
    tabIconSelected: '#B8860B',
  },
  dark: {
    // Backgrounds
    background: '#0F172A',
    surface: '#1E293B',
    card: '#1E293B',
    cardElevated: '#334155',

    // Text
    text: '#F8FAFC',
    textMuted: '#94A3B8',
    textSubtle: '#64748B',

    // Accent (Gold - Ramazan theme)
    accent: '#D4AF37',
    accentLight: '#F4D03F',
    accentMuted: '#B8860B',

    // Primary
    primary: '#3B82F6',
    primaryForeground: '#FFFFFF',

    // Secondary
    secondary: '#334155',
    secondaryForeground: '#E2E8F0',

    // Borders
    border: '#334155',
    borderMuted: '#1E293B',

    // Status
    success: '#22C55E',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#38BDF8',

    // Tab bar
    tabbar: '#1E293B',
    tabbarActive: '#D4AF37',
    tabbarInactive: '#94A3B8',

    // Legacy compatibility
    tint: '#D4AF37',
    icon: '#94A3B8',
    tabIconDefault: '#94A3B8',
    tabIconSelected: '#D4AF37',
  },
};

export type ColorScheme = 'light' | 'dark';
export type ThemeColors = typeof Colors.light;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
