import { Image } from "expo-image";
import { useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SectionTitle, Source } from "@/components/blocks";
import { MatchCard } from "@/components/crest";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { useNow } from "@/components/native";
import { DisplayText } from "@/components/ui/DisplayText";
import { Text } from "@/components/ui/Text";
import {
  CALENDAR_DATE,
  countdownLabel,
  daysUntil,
  GROUPS_DATE,
  isPublished,
  longDate,
  nextRound,
  rounds,
  shortDate,
  START_TIME,
  teams,
  weekdayDate,
} from "@/lib/interclubs";
import { READABLE_WIDTH } from "@/lib/layout";
import { heroAmber, heroNavy, space } from "@/lib/theme";

export default function InterclubsScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const { width } = useWindowDimensions();
  const focused = useIsFocused();
  const now = useNow("hour");

  const next = nextRound(now);
  const pictureHeight = Math.min(width, READABLE_WIDTH) * 0.75;
  const column = { width: "100%", maxWidth: READABLE_WIDTH, alignSelf: "center" } as const;

  return (
    <View className="flex-1 bg-background">
      {focused ? <StatusBar style="light" /> : null}
      {/* The navy runs on above the hero when the screen is pulled down. */}
      <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, height: "50%", backgroundColor: heroNavy }} />
      <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={{ paddingBottom: clearance + space.group }}>
        <View style={{ backgroundColor: heroNavy }}>
          <View style={[column, { height: pictureHeight, position: "absolute", top: 0 }]}>
            <Image
              source={require("../../assets/piezas.jpg")}
              contentFit="cover"
              style={{ flex: 1 }}
              accessibilityLabel="El rey de cristal y el caballo ámbar del escudo del club sobre un tablero"
            />
          </View>
          <View
            style={[
              column,
              { paddingTop: Math.max(insets.top + space.pause, pictureHeight * 0.66), paddingBottom: space.group, paddingHorizontal: space.margin },
            ]}
          >
            {next ? (
              <>
                <Text className="text-[17px] font-semibold" style={{ color: heroAmber }}>
                  {countdownLabel(daysUntil(next.date, now))}
                </Text>
                <DisplayText size={40} weight="800" fit letterSpacing={-0.8} style={{ color: "#ffffff", lineHeight: 48 }}>
                  {weekdayDate(next.date)}
                </DisplayText>
                <Text className="text-[17px] leading-[22px]" style={{ color: "#c9d1f7" }}>
                  Ronda {next.number} de {rounds.length}, a las {START_TIME}
                </Text>
                {isPublished(CALENDAR_DATE, now) ? null : (
                  <Text className="mt-item text-[15px] leading-[21px]" style={{ color: "#c9d1f7" }}>
                    El rival y la sede se sabrán el {longDate(CALENDAR_DATE)}, cuando la FACV publique el calendario.
                  </Text>
                )}
              </>
            ) : (
              <>
                <DisplayText size={40} weight="800" fit letterSpacing={-0.8} style={{ color: "#ffffff", lineHeight: 48 }}>
                  Temporada terminada
                </DisplayText>
                <Text className="text-[17px] leading-[22px]" style={{ color: "#c9d1f7" }}>
                  Las {rounds.length} rondas del Interclubs 2027 ya se han jugado.
                </Text>
              </>
            )}
          </View>
        </View>

        <View className="bg-background" style={[column, { paddingHorizontal: space.margin }]}>
          <SectionTitle>{next ? "Próxima jornada" : "Equipos del club"}</SectionTitle>
          <View className="gap-item">
            {teams.map((t) => (
              <MatchCard
                key={t.name}
                home={t.name}
                own="home"
                caption={next ? `Ronda ${next.number} · ${shortDate(next.date)} · ${START_TIME}` : "Temporada terminada"}
                detail={t.category ?? "Categoría por confirmar"}
              />
            ))}
          </View>
          <Source>
            {isPublished(GROUPS_DATE, now)
              ? "La FACV aún no ha publicado la composición de los grupos, prevista para el 28 de diciembre; los rivales se sabrán con el calendario. Categorías del A y el B de la distribución de la FACV del 26 de diciembre; la del C, confirmada por el club. D-G, por confirmar."
              : `Los rivales se sabrán el ${longDate(CALENDAR_DATE)}, con el calendario. Categorías de la distribución de la FACV actualizada el 26 de diciembre. Segunda Provincial y Promoción se inscriben de nuevo cada temporada; la lista definitiva sale el ${longDate(GROUPS_DATE)}.`}
          </Source>
        </View>
      </ScrollView>
    </View>
  );
}
