import { Stack, useLocalSearchParams } from "expo-router";
import { createElement } from "react";
import { Platform, Pressable, View } from "react-native";

import { Icon } from "@/components/blocks";
import { Text } from "@/components/ui/Text";
import { openExternal } from "@/lib/open";
import { useThemeColors } from "@/lib/theme";

/**
 * External pages inside the app (web). The FACV, Ajedrez Valenciano and FIDE
 * allow embedding; a few sites (Chess Stalker) refuse it, so there is always
 * an "Abrir fuera" escape hatch under the viewer.
 */
export default function VerScreen() {
  const c = useThemeColors();
  const params = useLocalSearchParams<{ url?: string; title?: string }>();
  const url = typeof params.url === "string" && /^https?:\/\//i.test(params.url) ? params.url : "";
  const title = (typeof params.title === "string" && params.title) || "Página externa";
  const host = url ? url.replace(/^https?:\/\//i, "").split("/")[0] : "";

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ title }} />
      {Platform.OS === "web" && url
        ? createElement("iframe", {
            src: url,
            title,
            style: { flex: 1, width: "100%", height: "100%", border: 0, backgroundColor: "#ffffff" },
            referrerPolicy: "no-referrer-when-downgrade",
            allow: "fullscreen",
          })
        : null}
      <View className="flex-row items-center gap-item border-t border-border bg-card px-inset py-item">
        <View className="flex-1">
          <Text className="text-[13px] leading-[18px] text-muted-foreground" numberOfLines={1}>
            {host}
          </Text>
          <Text className="text-[13px] leading-[18px] text-muted-foreground">
            Si la página se ve en blanco, ese sitio no deja verse dentro de la app.
          </Text>
        </View>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Abrir ${title} fuera de la app`}
          onPress={() => url && openExternal(url)}
          className="min-h-[44px] flex-row items-center gap-inline rounded-control bg-primary px-inset active:opacity-80"
        >
          <Text className="text-[15px] font-semibold text-primary-foreground">Abrir fuera</Text>
          <Icon sf="arrow.up.right" android="open_in_new" color={c.primaryForeground} size={16} />
        </Pressable>
      </View>
    </View>
  );
}
