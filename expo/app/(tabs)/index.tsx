import { Image } from "expo-image";
import { router, useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Group, Icon, SectionTitle, Source } from "@/components/blocks";
import { MatchCard } from "@/components/crest";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { useNow } from "@/components/native";
import { DisplayText } from "@/components/ui/DisplayText";
import { Text } from "@/components/ui/Text";
import {
  CALENDAR_DATE,
  countdownLabel,
  daysUntil,
  isPublished,
  longDate,
  nextRound,
  novedadesFacv,
  rounds,
  shortDate,
  START_TIME,
  teams,
  weekdayDate, groupsStatus } from "@/lib/interclubs";
import { READABLE_WIDTH } from "@/lib/layout";
import { openLink } from "@/lib/open";
import { heroAmber, heroNavy, space, useThemeColors } from "@/lib/theme";

export default function InterclubsScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const { width } = useWindowDimensions();
  const focused = useIsFocused();
  const now = useNow("hour");
  const c = useThemeColors();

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
          <SectionTitle first>Novedades FACV</SectionTitle>
          <View style={{ borderLeftWidth: 5, borderLeftColor: heroAmber, borderRadius: 16, overflow: "hidden" }}>
            <Group>
              {novedadesFacv.map((n) => (
                <Pressable
                  key={n.title}
                  accessibilityRole="link"
                  accessibilityLabel={`${n.title}. ${n.detail}`}
                  onPress={() => (n.ruta ? router.push(n.ruta as never) : openLink(n.url, n.title))}
                  className="min-h-[52px] flex-row items-center gap-item px-inset py-item active:bg-secondary"
                >
                  <View className="flex-1 gap-inline">
                    <View className="flex-row items-center gap-item">
                      <Text className="text-[17px] font-bold leading-[22px]">{n.title}</Text>
                      <Text
                        className="text-[11px] font-extrabold leading-[14px]"
                        style={{ color: "#03104a", backgroundColor: heroAmber, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, overflow: "hidden" }}
                      >
                        NUEVO
                      </Text>
                    </View>
                    <Text className="text-[15px] leading-[21px] text-muted-foreground">{n.detail}</Text>
                  </View>
                  <Icon sf="chevron.right" color={c.mutedForeground} size={18} />
                </Pressable>
              ))}
            </Group>
          </View>
          <SectionTitle>{next ? "Próxima jornada" : "Equipos del club"}</SectionTitle>
          <View className="gap-item">
            {teams.map((t) => (
              <MatchCard
                key={t.name}
                home={t.name}
                own="home"
                caption={next ? `Ronda ${next.number} · ${shortDate(next.date)} · ${START_TIME}` : "Temporada terminada"}
                detail={`${t.category} · ${t.group}`}
                onPress={() =>
                  router.push({
                    pathname: "/cronicas",
                    params: { equipo: t.name, jornada: String(next?.number ?? rounds.length) },
                  })
                }
              />
            ))}
          </View>
          <Source>
            {`${groupsStatus()}. E, F y G juegan Promoción en el mismo grupo, Valencia Sur; el G lleva el nombre de Lacolada Crespins. El calendario de cada ronda sale el ${longDate(CALENDAR_DATE)}.`}
          </Source>
        </View>
      </ScrollView>
    </View>
  );
}
