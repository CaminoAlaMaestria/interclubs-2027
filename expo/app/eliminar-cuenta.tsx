import { Group, LinkRow, PushedScreen, RuleRow, SectionTitle } from "@/components/blocks";

export default function EliminarCuentaScreen() {
  return (
    <PushedScreen>
      <Group>
        <RuleRow
          title="Interclubs Xàtiva 2027"
          body="Página de eliminación de cuenta de la aplicación Interclubs Xàtiva 2027, de Shadow Codes Estudio."
        />
      </Group>

      <SectionTitle>Cómo solicitar la eliminación</SectionTitle>
      <Group>
        <RuleRow
          title="1. Envía un correo"
          body="Escribe a shadow.codes.estudio@gmail.com desde el correo de tu cuenta, con el asunto «Eliminar mi cuenta de Interclubs Xàtiva 2027»."
        />
        <RuleRow
          title="2. Confirma tu cuenta"
          body="Indica el correo con el que te registraste. Si escribes desde otro correo, te pediremos una comprobación para evitar que otra persona elimine tu cuenta."
        />
        <RuleRow
          title="3. Confirmación"
          body="Te responderemos cuando la eliminación esté hecha. El plazo máximo es de 30 días desde que recibamos la solicitud completa."
        />
      </Group>

      <SectionTitle>Qué se elimina</SectionTitle>
      <Group>
        <RuleRow
          title="Datos eliminados"
          body="Tu cuenta y su correo, las crónicas que hayas enviado y las fotos asociadas que sigan en la aplicación, tanto si están en espera de moderación como si ya fueron aceptadas."
        />
        <RuleRow
          title="Copias de seguridad"
          body="Las copias técnicas de seguridad, si las hubiera, se sobrescriben en un máximo de 90 días."
        />
      </Group>

      <SectionTitle>Qué puede conservarse</SectionTitle>
      <Group>
        <RuleRow
          title="Crónicas ya publicadas en la web"
          body="Si una crónica tuya ya se publicó en ajedrezxativa.es, seguirá en la web hasta que pidas también su retirada; indícalo en el mismo correo y la retiraremos."
        />
        <RuleRow
          title="Correo de la solicitud"
          body="Conservamos el correo de tu solicitud solo para poder demostrar que la atendimos, durante un máximo de 12 meses, y después se elimina."
        />
      </Group>

      <SectionTitle>Contacto</SectionTitle>
      <Group>
        <LinkRow
          title="Solicitar eliminación por correo"
          detail="shadow.codes.estudio@gmail.com"
          url="mailto:shadow.codes.estudio@gmail.com?subject=Eliminar%20mi%20cuenta%20de%20Interclubs%20X%C3%A0tiva%202027"
        />
      </Group>
    </PushedScreen>
  );
}
