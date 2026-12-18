import { useState } from "react";
import { View } from "react-native";

import { Group, LinkRow, Pending, SectionTitle, Source, TabScreen } from "@/components/blocks";
import { SegmentedControl, useNow } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { GROUPS_DATE, isPublished, links, longDate, rounds, scoring8, tiebreaks4, tiebreaks8 } from "@/lib/interclubs";

type Boards = "8" | "4";

export default function RankingScreen() {
  const [boards, setBoards] = useState<Boards>("8");
  const now = useNow("hour");
  const started = isPublished(rounds[0]!.date, now);
  const tiebreaks = boards === "8" ? tiebreaks8 : tiebreaks4;

  return (
    <TabScreen title="Ranking">
      {started ? (
        <Pending
          title="La clasificación está en la FACV"
          body="La clasificación del club todavía no está cargada en la app. Los resultados de cada ronda se publican en la página oficial."
        />
      ) : (
        <Pending
          title="Aún no hay clasificación"
          body={
            isPublished(GROUPS_DATE, now)
              ? `La primera ronda se juega el ${longDate(rounds[0]!.date)}.`
              : `Los grupos se publican el ${longDate(GROUPS_DATE)} y la primera ronda se juega el ${longDate(rounds[0]!.date)}.`
          }
        />
      )}

      <SectionTitle>Cómo se puntúa</SectionTitle>
      <SegmentedControl
        options={[
          { label: "8 tableros", value: "8" },
          { label: "4 tableros", value: "4" },
        ]}
        value={boards}
        onChange={setBoards}
      />
      <View className="mt-item">
        {boards === "8" ? (
          <Group inset={16 + 44 + 12}>
            {scoring8.map((s) => (
              <View key={s.label} className="min-h-[52px] flex-row items-center gap-item px-inset">
                <Text className="w-[44px] text-[22px] font-extrabold text-primary" style={{ fontVariant: ["tabular-nums"] }}>
                  {s.points}
                </Text>
                <Text className="flex-1 text-[17px] leading-[22px]">{s.label}</Text>
              </View>
            ))}
          </Group>
        ) : (
          <Group>
            <View className="gap-inline px-inset py-item">
              <Text className="text-[17px] leading-[22px]">Se suman los puntos de todos los tableros.</Text>
              <Text className="text-[15px] leading-[21px] text-muted-foreground">
                Una incomparecencia resta 2 puntos de tablero.
              </Text>
            </View>
          </Group>
        )}
      </View>

      <SectionTitle>Desempates</SectionTitle>
      <Group inset={16 + 28 + 12}>
        {tiebreaks.map((t, i) => (
          <View key={t} className="min-h-[52px] flex-row items-center gap-item px-inset py-item">
            <Text className="w-[28px] text-[17px] font-semibold text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
              {i + 1}
            </Text>
            <Text className="flex-1 text-[17px] leading-[22px]">{t}</Text>
          </View>
        ))}
      </Group>

      <SectionTitle>Rankings de jugadores</SectionTitle>
      <Group>
        <LinkRow title="Ranking FACV" detail="Se puede filtrar por club: Primitiva Xàtiva" url={links.rankingFacv} />
        <LinkRow title="Ranking FIDE" detail="Buscador de jugadores de la FIDE" url={links.fide} />
      </Group>

      <SectionTitle>En la FACV</SectionTitle>
      <Group>
        <LinkRow title="Resultados y clasificaciones" detail="Página del Interclubs 2027" url={links.facvInfo} />
      </Group>
      <Source>Circular 36/2026 de la FACV.</Source>
    </TabScreen>
  );
}
