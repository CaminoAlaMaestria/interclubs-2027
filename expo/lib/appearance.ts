import AsyncStorage from "@react-native-async-storage/async-storage";
import { colorScheme } from "nativewind";

const KEY = "apariencia";

/** Applies the appearance chosen with the switch in Más, if there is one; otherwise the phone's setting stays. */
export async function loadAppearance(): Promise<void> {
  try {
    const saved = await AsyncStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") colorScheme.set(saved);
  } catch {
    // Without storage the app follows the phone.
  }
}

export function setDarkMode(dark: boolean): void {
  const value = dark ? "dark" : "light";
  colorScheme.set(value);
  AsyncStorage.setItem(KEY, value).catch(() => {});
}
