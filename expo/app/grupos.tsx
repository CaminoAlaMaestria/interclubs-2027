import { View } from "react-native";

import { Group, LinkRow, PushedScreen, SectionTitle, Source } from "@/components/blocks";
import { Text } from "@/components/ui/Text";
import { space } from "@/lib/theme";
import { TeamRow } from "@/components/crest";
import { categoryTeams } from "@/lib/clubs";
import { categories, links, teams } from "@/lib/interclubs";

const ownTeams = new Set(teams.map((t) => t.name));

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

      <SectionTitle>Nuestros grupos</SectionTitle>
      {teams.map((t) => (
        <View key={t.name}>
          <SectionTitle>{`${t.category} · ${t.group}`}</SectionTitle>
          <Group inset={space.inset + 36 + space.item}>
            <TeamRow team={t.name} own />
            {t.rivals.map((rival) => (
              <TeamRow key={rival} team={rival} own={ownTeams.has(rival)} />
            ))}
          </Group>
        </View>
      ))}

      {categoryTeams.map((cat) => (
        <View key={cat.category}>
          <SectionTitle>{`Equipos de ${cat.category}`}</SectionTitle>
          <Group inset={space.inset + 36 + space.item}>
            {cat.teams.map((team) => (
              <TeamRow key={team} team={team} own={ownTeams.has(team)} />
            ))}
          </Group>
        </View>
      ))}

      <SectionTitle>En la FACV</SectionTitle>
      <Group>
        <LinkRow title="Grupos provisionales" detail="FACV, 29 de diciembre: 313 equipos en 33 grupos, pendientes de confirmación" url={links.grupos} />
        <LinkRow title="Equipos por categoría" detail="Actualización del 26 de diciembre: renuncias y repescas" url={links.actualizacionEquipos} />
        <LinkRow title="Estructura, ascensos y descensos" detail="Anexo de las bases, PDF" url={links.estructura} />
      </Group>
      <Source>
        Grupos provisionales, pendientes de confirmación FACV: nuestros grupos y rivales son los publicados por la FACV el 29 de diciembre de 2026, aún provisionales. Las listas por categoría de División de Honor a Primera Provincial son de la distribución actualizada el 26 de diciembre. Cada escudo es el de la web de su club; los que faltan se muestran con iniciales.
      </Source>
    </PushedScreen>
  );
}
