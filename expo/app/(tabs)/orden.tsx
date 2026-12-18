import { useState } from "react";
import { View } from "react-native";

import { Group, OpenButton, Pending, RuleRow, SectionTitle, Source, TabScreen } from "@/components/blocks";
import { SegmentedControl, useNow } from "@/components/native";
import { isPublished, links, longDate, ORDERS_DATE } from "@/lib/interclubs";

type Kind = "general" | "promocion";

export default function OrdenScreen() {
  const [kind, setKind] = useState<Kind>("general");
  const now = useNow("hour");
  const published = isPublished(ORDERS_DATE, now);

  return (
    <TabScreen title="Orden de fuerza">
      <View className="mt-inset">
        <SegmentedControl
          options={[
            { label: "Club", value: "general" },
            { label: "Promoción (escolar)", value: "promocion" },
          ]}
          value={kind}
          onChange={setKind}
        />
      </View>

      {published ? (
        <Pending
          title="Ya están publicados en la FACV"
          body="El orden de fuerza del club todavía no está cargado en la app. Mientras tanto se puede consultar en la página oficial."
        />
      ) : (
        <Pending
          title={`Se publican el ${longDate(ORDERS_DATE)}`}
          body="Los clubes tienen hasta el 4 de enero para presentar sus órdenes de fuerza a la FACV."
        />
      )}
      <OpenButton label="Orden de fuerzas en la FACV" url={links.ordenFuerzas} />

      <SectionTitle>{kind === "general" ? "Cómo se ordena" : "Orden de Promoción"}</SectionTitle>
      {kind === "general" ? (
        <Group>
          <RuleRow title="ELO que cuenta" body="El ELO FIDE del 1 de enero de 2027." />
          <RuleRow title="Reglamento" body="Los órdenes de fuerza se confeccionan según el Reglamento General de Competiciones de la FACV." />
          <RuleRow
            title="Jugar con dos equipos"
            body="Un jugador no puede ser alineado en dos encuentros de la misma ronda."
          />
        </Group>
      ) : (
        <Group>
          <RuleRow
            title="Orden propio"
            body="Promoción tiene su propio orden de fuerza y sus propias bases, independientes del resto de equipos del club."
          />
          <RuleRow title="Licencia escolar" body="Los jugadores con licencia escolar sólo pueden jugar en Promoción." />
          <RuleRow
            title="Licencia competitiva"
            body="Juveniles, sénior y veteranos pueden estar a la vez en el orden del club y en el de Promoción, pero no jugar dos encuentros en la misma ronda."
          />
          <RuleRow title="Alineación" body="Cuatro jugadores sub-16, o tres sub-16 y uno mayor de 16 años. No cuenta para el ELO FIDE." />
        </Group>
      )}
      <Source>Circular 36/2026 de la FACV.</Source>
    </TabScreen>
  );
}
