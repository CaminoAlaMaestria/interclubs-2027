import { Group, LinkRow, Pending, PushedScreen, RuleRow, SectionTitle, Source } from "@/components/blocks";
import { useNow } from "@/components/native";
import { CALENDAR_DATE, GROUPS_DATE, isPublished, links, longDate, ORDERS_DATE } from "@/lib/interclubs";

export default function RivalesScreen() {
  const now = useNow("hour");
  return (
    <PushedScreen>
      {isPublished(CALENDAR_DATE, now) ? (
        <Pending
          title="Los rivales ya se conocen"
          body="Los rivales del club todavía no están cargados en la app. El calendario y los órdenes de fuerza de cada club están en la FACV."
        />
      ) : (
        <Pending
          title="Los rivales aún no se conocen"
          body={`La composición de los grupos estaba prevista para el ${longDate(GROUPS_DATE)} y la FACV aún no la ha publicado; el calendario sale el ${longDate(CALENDAR_DATE)} y los órdenes de fuerza el ${longDate(ORDERS_DATE)}. En cuanto consten los rivales de cada equipo, saldrán aquí.`}
        />
      )}

      <SectionTitle>Dónde mirar</SectionTitle>
      <Group>
        <LinkRow title="Chess Stalker" detail="Aperturas y estadísticas de un jugador de Chess.com, Lichess o FIDE" url={links.chessStalker} />
        <LinkRow title="Orden de fuerzas de cualquier club" detail="FACV" url={links.ordenFuerzas} />
        <LinkRow title="ELO y partidas de un jugador" detail="Buscador de la FIDE" url={links.fide} />
        <LinkRow title="Equipos por categoría" detail="Distribución provisional, PDF de la FACV" url={links.categorias} />
      </Group>

      <SectionTitle>Qué tener en cuenta</SectionTitle>
      <Group>
        <RuleRow title="ELO que cuenta" body="El ELO FIDE del 1 de enero de 2027 ordena a los jugadores de cada equipo." />
        <RuleRow title="Ritmo" body="90 minutos más 30 segundos por jugada. La competición es válida para ELO FIDE." />
      </Group>
      <Source>Circulares 34/2026 y 36/2026 de la FACV.</Source>
    </PushedScreen>
  );
}
