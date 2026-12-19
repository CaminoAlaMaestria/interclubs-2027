import { Group, LinkRow, PushedScreen, RuleRow, SectionTitle } from "@/components/blocks";
import { CLUB, links } from "@/lib/interclubs";

export default function PrivacidadScreen() {
  return (
    <PushedScreen>
      <Group>
        <RuleRow title="Sin registro" body="La app no pide cuenta, nombre, correo ni teléfono, y no recoge datos personales." />
        <RuleRow title="Qué se guarda en tu móvil" body="Sólo si has elegido el modo claro o el oscuro, y una copia de las noticias del Diario para poder verlas sin conexión." />
        <RuleRow
          title="Conexiones"
          body="Para mostrar las últimas noticias, la app consulta ajedrezvalenciano.com. Al abrir un enlace de la FACV, de la FIDE, de Chess Stalker o de esa web, se aplican sus propias políticas."
        />
        <RuleRow title="Permisos" body="No usa la ubicación, la cámara, los contactos ni las notificaciones." />
        <RuleRow title="Responsable" body={CLUB} />
      </Group>

      <SectionTitle>Otras políticas</SectionTitle>
      <Group>
        <LinkRow title="Política de privacidad de la FACV" url={links.facvPrivacidad} />
      </Group>
    </PushedScreen>
  );
}
