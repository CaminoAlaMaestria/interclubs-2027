import { View } from "react-native";

import { Group, LinkRow, PushedScreen, SectionTitle, Source } from "@/components/blocks";
import { Text } from "@/components/ui/Text";
import { cambiosReglamento2027 } from "@/lib/cambios-reglamento";
import { links } from "@/lib/interclubs";

/**
 * Los cambios del Reglamento General 2027 tal cual vienen resaltados en rojo
 * en el PDF oficial de la FACV, sin resumir, a petición de Rafa.
 */
export default function NovedadesFacvScreen() {
  return (
    <PushedScreen>
      <Text className="text-[17px] leading-[23px]">
        Cambios del Reglamento General de Competiciones 2027, tal cual los resalta en rojo la FACV en su PDF oficial.
      </Text>

      {cambiosReglamento2027.map((cambio) => (
        <View key={cambio.articulo}>
          <SectionTitle>{`Artículo ${cambio.articulo}`}</SectionTitle>
          <Group>
            {cambio.parrafos.map((parrafo, i) => (
              <View key={i} className="px-inset py-item">
                <Text className="text-[16px] leading-[23px]">
                  {parrafo.map((segmento, j) => (
                    <Text
                      key={j}
                      className="text-[16px] leading-[23px]"
                      style={segmento.rojo ? { color: "#d92d20", fontWeight: "600" } : undefined}
                    >
                      {segmento.texto}
                    </Text>
                  ))}
                </Text>
              </View>
            ))}
          </Group>
        </View>
      ))}

      <SectionTitle>Fuente oficial</SectionTitle>
      <Group>
        <LinkRow
          title="Circular 1/2027"
          detail="Ascensos y descensos de Segunda Provincial"
          url={links.ascensosSegunda}
        />
        <LinkRow
          title="Reglamento General de Competiciones 2027"
          detail="Publicación oficial de la FACV con el PDF completo"
          url={links.reglamento2027}
        />
      </Group>
      <Source>
        El texto en rojo es el cambio resaltado por la FACV; el resto es el contexto del mismo párrafo, sin resumir.
      </Source>
    </PushedScreen>
  );
}
