import { Image } from "expo-image";
import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import { View } from "react-native";

import { Group, Icon, PushedScreen, SectionTitle } from "@/components/blocks";
import { Text } from "@/components/ui/Text";
import { useThemeColors } from "@/lib/theme";

const areas: { title: string; body: string; sf: SFSymbol; android: AndroidSymbol }[] = [
  { title: "Mantenimiento app", body: "Avisos y ajustes generales. Sólo personal autorizado.", sf: "lock", android: "lock" },
  { title: "Club", body: "Datos del club y de sus equipos.", sf: "person.2", android: "group" },
  { title: "Locales de respaldo", body: "Sedes alternativas para jugar.", sf: "house", android: "home" },
  { title: "Orden de fuerza", body: "Jugadores del club por orden.", sf: "list.number", android: "format_list_numbered" },
  { title: "Orden de fuerza escolar", body: "Jugadores de Promoción.", sf: "graduationcap", android: "school" },
];

export default function MantenimientoScreen() {
  const c = useThemeColors();
  return (
    <PushedScreen>
      <View className="overflow-hidden rounded-card">
        <Image
          source={require("../assets/vitrina.jpg")}
          contentFit="cover"
          style={{ width: "100%", aspectRatio: 16 / 10 }}
          accessibilityLabel="Vitrina del club con trofeos y piezas de ajedrez"
        />
      </View>

      <SectionTitle>Zonas del club</SectionTitle>
      <Group inset={16 + 22 + 12}>
        {areas.map((a) => (
          <View key={a.title} className="min-h-[64px] flex-row items-center gap-item px-inset py-item">
            <Icon sf={a.sf} android={a.android} color={c.mutedForeground} />
            <View className="flex-1 gap-inline">
              <Text className="text-[17px] leading-[22px]">{a.title}</Text>
              <Text className="text-[15px] leading-[21px] text-muted-foreground">{a.body}</Text>
            </View>
          </View>
        ))}
      </Group>
      <Text className="mt-inset text-[15px] leading-[21px] text-muted-foreground">
        Todavía no se puede editar desde el móvil. Estas zonas se abrirán para los responsables del club cuando se active su acceso.
      </Text>
    </PushedScreen>
  );
}
