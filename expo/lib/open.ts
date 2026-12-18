import * as WebBrowser from "expo-web-browser";
import { Linking } from "react-native";

/** Opens a page of the federation or the news site over the app, or in the browser if that fails. */
export function openLink(url: string): void {
  WebBrowser.openBrowserAsync(url).catch(() => {
    Linking.openURL(url).catch(() => {});
  });
}
