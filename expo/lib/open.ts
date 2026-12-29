import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Linking, Platform } from "react-native";

/**
 * Opens an external page without leaving the app.
 *
 * Native: the in-app browser (Custom Tab on Android, Safari view controller on iOS),
 * which keeps the app underneath and returns with one tap.
 * Web: our own viewer screen (/ver) with the page embedded, because
 * WebBrowser.openBrowserAsync on web is window.open() — a popup that mobile
 * browsers often block, so the tap looked like it did nothing.
 */
export function openLink(url: string, title?: string): void {
  if (/^mailto:/i.test(url)) {
    Linking.openURL(url).catch(() => {});
    return;
  }
  if (!/^https?:\/\//i.test(url)) return;
  if (Platform.OS === "web") {
    router.push({ pathname: "/ver", params: { url, title: title ?? "" } });
    return;
  }
  WebBrowser.openBrowserAsync(url, {
    showTitle: true,
    enableBarCollapsing: true,
    // Android: keep the page in the app's task instead of a separate one.
    createTask: false,
  }).catch(() => {
    Linking.openURL(url).catch(() => {});
  });
}

/** Last resort, only from the viewer's "Abrir fuera" button (pages that refuse to be embedded). */
export function openExternal(url: string): void {
  if (Platform.OS === "web") {
    const w = (globalThis as { window?: { open?: (u: string, t: string) => unknown } }).window;
    w?.open?.(url, "_blank");
    return;
  }
  Linking.openURL(url).catch(() => {});
}
