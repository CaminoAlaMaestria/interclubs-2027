import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
// Idea: the club's notice board in the pocket: the badge's royal blue, the knight's amber for what comes next.
export const palette = {
  light: {
    background: "#f5f6fb",
    foreground: "#0a1033",
    card: "#ffffff",
    cardForeground: "#0a1033",
    primary: "#1a2aa0",
    primaryForeground: "#ffffff",
    secondary: "#e8eaf4",
    secondaryForeground: "#0a1033",
    muted: "#e8eaf4",
    mutedForeground: "#535a7a",
    destructive: "#c81e1e",
    destructiveForeground: "#ffffff",
    border: "#e1e4f0",
    input: "#e8eaf4",
    accent: "#b04c08",
  },
  dark: {
    background: "#060b2a",
    foreground: "#f1f3ff",
    card: "#101742",
    cardForeground: "#f1f3ff",
    primary: "#8ea2ff",
    primaryForeground: "#060b2a",
    secondary: "#182052",
    secondaryForeground: "#f1f3ff",
    muted: "#182052",
    mutedForeground: "#a6aed0",
    destructive: "#ff6b61",
    destructiveForeground: "#060b2a",
    border: "#222b5e",
    input: "#182052",
    accent: "#ffa24d",
  },
} as const;

// The navy the badge and the hero picture sit on; the same in both appearances.
export const heroNavy = "#03104a";
export const heroAmber = "#ffa24d";

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
