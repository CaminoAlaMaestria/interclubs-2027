import { Group, LinkRow, PushedScreen, RuleRow, SectionTitle, Source } from "@/components/blocks";
import { links, mainArbiter, matchRules, phoneRules, resultRules } from "@/lib/interclubs";

export default function ArbitroScreen() {
  return (
    <PushedScreen>
      <SectionTitle first>Árbitro principal 2027</SectionTitle>
      <Group>
        <RuleRow title={mainArbiter.name ?? "Por confirmar"} body={mainArbiter.note} />
      </Group>

      <SectionTitle>El encuentro</SectionTitle>
      <Group>
        {matchRules.map((r) => (
          <RuleRow key={r.title} title={r.title} body={r.body} />
        ))}
      </Group>

      <SectionTitle>Comunicar el resultado</SectionTitle>
      <Group>
        {resultRules.map((r) => (
          <RuleRow key={r.title} title={r.title} body={r.body} />
        ))}
      </Group>

      <SectionTitle>Móviles y sala</SectionTitle>
      <Group>
        {phoneRules.map((r) => (
          <RuleRow key={r.title} title={r.title} body={r.body} />
        ))}
      </Group>

      <SectionTitle>Documentos oficiales</SectionTitle>
      <Group>
        <LinkRow title="Bases del Interclubs 2027" detail="Circular 36/2026" url={links.bases} />
        <LinkRow title="Dispositivos electrónicos" detail="Circular 22/2018" url={links.dispositivos} />
        <LinkRow title="Resoluciones y reglamento" detail="Página del Interclubs 2027" url={links.facvInfo} />
      </Group>
      <Source>Resumen de la Circular 36/2026 de la FACV. En caso de duda manda el texto oficial.</Source>
    </PushedScreen>
  );
}
