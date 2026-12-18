import { View } from "react-native";

import { Group, LinkRow, PushedScreen, SectionTitle, Source } from "@/components/blocks";
import { Text } from "@/components/ui/Text";
import { categories, divisionHonor, links } from "@/lib/interclubs";

export default function GruposScreen() {
  return (
    <PushedScreen>
      {categories.map((cat, i) => (
        <View key={cat.name}>
          <SectionTitle first={i === 0}>{cat.name}</SectionTitle>
          <View className="gap-item rounded-card bg-card p-inset">
            {cat.groups.length > 0 ? (
              <View className="flex-row flex-wrap gap-stack">
                {cat.groups.map((g) => (
                  <View key={g} className="rounded-[8px] bg-secondary px-item py-inline">
                    <Text className="text-[15px] font-semibold">{g}</Text>
                  </View>
                ))}
              </View>
            ) : null}
            <Text className="text-[15px] leading-[21px] text-muted-foreground">{cat.boards}</Text>
            <Text className="text-[15px] leading-[21px]">{cat.up}.</Text>
            <Text className="text-[15px] leading-[21px]">{cat.down}.</Text>
          </View>
        </View>
      ))}

      <SectionTitle>Equipos de División de Honor</SectionTitle>
      <View className="rounded-card bg-card p-inset">
        {divisionHonor.map((team) => (
          <Text key={team} className="text-[17px] leading-[28px]">
            {team}
          </Text>
        ))}
      </View>

      <SectionTitle>En la FACV</SectionTitle>
      <Group>
        <LinkRow title="Equipos por categoría" detail="Distribución provisional, PDF" url={links.categorias} />
        <LinkRow title="Estructura, ascensos y descensos" detail="Anexo de las bases, PDF" url={links.estructura} />
      </Group>
      <Source>
        Grupos de la página del Interclubs 2027 y Circular 36/2026 de la FACV. La composición definitiva se publica el 28 de diciembre.
      </Source>
    </PushedScreen>
  );
}
