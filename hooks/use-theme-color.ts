/**
 * Theme color hook for programmatic access to theme colors
 *
 * For most UI components, prefer using NativeWind classes:
 * - bg-background dark:bg-background-dark
 * - text-foreground dark:text-foreground-dark
 *
 * This hook is useful for:
 * - StyleSheet-based components
 * - Native components that don't support className
 * - Dynamic color calculations
 */

import { Colors, type ThemeColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type ColorKey = keyof ThemeColors;

/**
 * Get a specific theme color based on the current color scheme
 * @param colorName - The name of the color to retrieve
 * @param overrides - Optional light/dark overrides
 */
export function useThemeColor(
  colorName: ColorKey,
  overrides?: { light?: string; dark?: string }
): string {
  const { colorScheme } = useColorScheme();
  const theme = colorScheme ?? 'light';

  // Check for overrides first
  if (overrides?.[theme]) {
    return overrides[theme]!;
  }

  return Colors[theme][colorName];
}

/**
 * Get all theme colors for the current color scheme
 * Useful when you need multiple colors at once
 */
export function useThemeColors(): ThemeColors {
  const { colorScheme } = useColorScheme();
  const theme = colorScheme ?? 'light';
  return Colors[theme];
}

/**
 * Check if the current theme is dark
 */
export function useIsDarkTheme(): boolean {
  const { colorScheme } = useColorScheme();
  return colorScheme === 'dark';
}
