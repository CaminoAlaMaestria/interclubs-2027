import { Group, LinkRow, Pending, RuleRow, SectionTitle, Source, TabScreen } from "@/components/blocks";
import { useNow } from "@/components/native";
import { CALENDAR_DATE, isPublished, links, longDate, matchRules } from "@/lib/interclubs";

export default function SedesScreen() {
  const now = useNow("hour");
  const published = isPublished(CALENDAR_DATE, now);

  return (
    <TabScreen title="Sedes de juego">
      {published ? (
        <Pending
          title="Las direcciones ya están en la FACV"
          body="Las sedes del club y de sus rivales todavía no están cargadas en la app. Se pueden consultar en la página oficial."
        />
      ) : (
        <Pending
          title={`Las direcciones llegan a partir del ${longDate(CALENDAR_DATE)}`}
          body="Ese día termina el plazo de los clubes para comunicar sus sedes y la FACV publica el calendario."
        />
      )}

      <SectionTitle>El día del encuentro</SectionTitle>
      <Group>
        {matchRules.slice(0, 2).map((r) => (
          <RuleRow key={r.title} title={r.title} body={r.body} />
        ))}
        <RuleRow title="Tolerancia" body="30 minutos desde la hora de inicio." />
      </Group>

      <SectionTitle>En la FACV</SectionTitle>
      <Group>
        <LinkRow title="Direcciones y calendario" detail="Página del Interclubs 2027" url={links.facvInfo} />
        <LinkRow title="Sedes adaptadas" detail="Solicitud e información" url={links.sedesAdaptadas} />
      </Group>
      <Source>Circulares 34/2026 y 36/2026 de la FACV.</Source>
    </TabScreen>
  );
}
