import { Image } from "expo-image";
import { router, type Href } from "expo-router";
import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import { Pressable, View } from "react-native";

import { Group, Icon, SectionTitle, TabScreen } from "@/components/blocks";
import { Toggle } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { setDarkMode } from "@/lib/appearance";
import { openLink } from "@/lib/open";
import { CLUB, SEASON } from "@/lib/interclubs";
import { useAppColorScheme, useThemeColors } from "@/lib/theme";

type Item = { href: Href; title: string; sf: SFSymbol; android: AndroidSymbol };

const sections: Item[] = [
  { href: "/calendario", title: "Calendario", sf: "calendar", android: "calendar_today" },
  { href: "/fechas-clave", title: "Fechas clave", sf: "clock", android: "schedule" },
  { href: "/diario", title: "Diario de la competición", sf: "doc.text", android: "description" },
  { href: "/cronicas", title: "Crónicas", sf: "pencil.and.list.clipboard", android: "edit_note" },
  { href: "/arbitro", title: "Árbitro interclubs", sf: "flag", android: "flag" },
  { href: "/rivales", title: "Estudiar rivales", sf: "scope", android: "my_location" },
  { href: "/tablero", title: "Tablero de análisis", sf: "checkerboard.rectangle", android: "grid_view" },
  { href: "/grupos", title: "Grupos", sf: "square.grid.2x2", android: "grid_view" },
  { href: "/mantenimiento", title: "Mantenimiento", sf: "wrench", android: "build" },
];

function NavRow({ item }: { item: Item }) {
  const c = useThemeColors();
  return (
    // router.push on press, not <Link asChild>: on web the anchor that Link
    // clones around the Pressable swallowed taps on phones, so rows such as
    // "Diario de la competición" appeared to do nothing.
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={item.title}
        onPress={() => router.push(item.href)}
        className="min-h-[52px] flex-row items-center gap-item px-inset active:bg-secondary"
      >
        <Icon sf={item.sf} android={item.android} color={c.primary} />
        <Text className="flex-1 text-[17px] leading-[22px]">{item.title}</Text>
        <Icon sf="chevron.right" color={c.mutedForeground} size={16} />
      </Pressable>
  );
}

export default function MasScreen() {
  const c = useThemeColors();
  const dark = useAppColorScheme() === "dark";
  return (
    <TabScreen title="Más">
      <View className="mt-inset">
        <Group inset={16 + 22 + 12}>
          {sections.map((item) => (
            <NavRow key={item.title} item={item} />
          ))}
        </Group>
      </View>

      <SectionTitle>Aspecto</SectionTitle>
      <View className="rounded-card bg-card px-inset py-inline">
        <Toggle label="Modo oscuro" value={dark} onChange={setDarkMode} />
      </View>

      <SectionTitle>Sobre la app</SectionTitle>
      <Group inset={16 + 22 + 12}>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Catálogo de apps de Shadow Codes Estudio"
          onPress={() => openLink("https://shadow-codes-estudio.vercel.app/", "Shadow Codes Estudio")}
          className="min-h-[52px] flex-row items-center gap-item px-inset active:bg-secondary"
        >
          <Icon sf="square.grid.2x2" android="grid_view" color={c.primary} />
          <View className="flex-1">
            <Text className="text-[17px] leading-[22px]">Catálogo de apps</Text>
            <Text className="text-[13px] text-muted-foreground">Shadow Codes Estudio</Text>
          </View>
          <Icon sf="arrow.up.right" color={c.mutedForeground} size={16} />
        </Pressable>
        <NavRow item={{ href: "/privacidad", title: "Política de privacidad", sf: "lock", android: "lock" }} />
        <NavRow item={{ href: "/eliminar-cuenta", title: "Eliminar mi cuenta", sf: "trash", android: "delete" }} />
      </Group>

      <View className="mt-pause items-center gap-item">
        <Image
          source={require("../../assets/icon.png")}
          style={{ width: 88, height: 88, borderRadius: 20 }}
          accessibilityLabel={`Escudo del ${CLUB}`}
        />
        <Text className="text-center text-[22px] font-extrabold leading-[28px] tracking-tight">Interclubs {SEASON}</Text>
        <Text className="text-center text-[15px] text-muted-foreground">{CLUB}</Text>
      </View>
    </TabScreen>
  );
}
