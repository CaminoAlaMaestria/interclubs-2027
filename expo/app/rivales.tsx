import { View } from "react-native";

import { Group, LinkRow, PushedScreen, RuleRow, SectionTitle, Source } from "@/components/blocks";
import { TeamRow } from "@/components/crest";
import { space } from "@/lib/theme";
import { CALENDAR_DATE, groupsDefinitive, groupsStatus, links, longDate, ORDERS_DATE, teams } from "@/lib/interclubs";

const ownTeams = new Set(teams.map((t) => t.name));

export default function RivalesScreen() {
  return (
    <PushedScreen>
      {teams.map((t, i) => (
        <View key={t.name}>
          <SectionTitle first={i === 0}>{`${t.name} · ${t.group}`}</SectionTitle>
          <Group inset={space.inset + 36 + space.item}>
            {t.rivals.map((rival) => (
              <TeamRow key={rival} team={rival} own={ownTeams.has(rival)} />
            ))}
          </Group>
        </View>
      ))}

      <SectionTitle>Dónde mirar</SectionTitle>
      <Group>
        <LinkRow title={groupsDefinitive() ? "Grupos definitivos" : "Grupos republicados"} detail="FACV, 30 de diciembre de 2026, 315 equipos, definitivos desde las 16:00" url={links.grupos} />
        <LinkRow title="Chess Stalker" detail="Aperturas y estadísticas de un jugador de Chess.com, Lichess o FIDE" url={links.chessStalker} />
        <LinkRow title="Orden de fuerzas de cualquier club" detail="FACV" url={links.ordenFuerzas} />
        <LinkRow title="ELO y partidas de un jugador" detail="Buscador de la FIDE" url={links.fide} />
        <LinkRow title="Equipos por categoría" detail="Distribución provisional, PDF de la FACV" url={links.categorias} />
      </Group>

      <SectionTitle>Qué tener en cuenta</SectionTitle>
      <Group>
        <RuleRow title="ELO que cuenta" body="El ELO FIDE del 1 de enero de 2027 ordena a los jugadores de cada equipo." />
        <RuleRow title="Ritmo" body="90 minutos más 30 segundos por jugada. La competición es válida para ELO FIDE." />
        <RuleRow
          title="Calendario y órdenes"
          body={`El calendario de cada ronda sale el ${longDate(CALENDAR_DATE)} y los órdenes de fuerza definitivos el ${longDate(ORDERS_DATE)}.`}
        />
      </Group>
      <Source>{`${groupsStatus()}; Circulares 34/2026 y 36/2026.`}</Source>
    </PushedScreen>
  );
}
