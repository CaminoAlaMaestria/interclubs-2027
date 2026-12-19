import { Image } from "expo-image";
import { useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Platform, ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Group, Icon, LinkRow, SectionTitle, Source } from "@/components/blocks";
import { MatchCard } from "@/components/crest";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { useNow } from "@/components/native";
import { DisplayText } from "@/components/ui/DisplayText";
import { Text } from "@/components/ui/Text";
import {
  type Article,
  articles,
  CALENDAR_DATE,
  countdownLabel,
  daysUntil,
  GROUPS_DATE,
  isoToShort,
  isPublished,
  keyDates,
  links,
  longDate,
  nextRound,
  rounds,
  shortDate,
  START_TIME,
  teams,
  weekdayDate,
} from "@/lib/interclubs";
import { READABLE_WIDTH } from "@/lib/layout";
import { heroAmber, heroNavy, space, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

const FEED = "https://www.ajedrezvalenciano.com/feeds/posts/default/-/interclubs2027?alt=json&max-results=10";

type FeedEntry = { title?: { $t?: string }; published?: { $t?: string }; link?: { rel?: string; href?: string }[] };

/** The bundled articles, plus any newer ones ajedrezvalenciano.com has published under its interclubs2027 label. */
function useArticles(): Article[] {
  const [list, setList] = useState(articles);
  useEffect(() => {
    // Quick view runs in a browser, which that site does not let read its feed; the phones can.
    if (Platform.OS === "web") return;
    let alive = true;
    fetch(FEED)
      .then((r) => (r.ok ? r.json() : undefined))
      .then((json: { feed?: { entry?: FeedEntry[] } } | undefined) => {
        const fresh: Article[] = [];
        for (const e of json?.feed?.entry ?? []) {
          const url = e.link?.find((l) => l.rel === "alternate")?.href;
          const title = e.title?.$t;
          const date = e.published?.$t?.slice(0, 10);
          if (url && title && date && !articles.some((a) => a.url === url)) {
            fresh.push({ url, title, date, source: "Ajedrez Valenciano" });
          }
        }
        if (alive && fresh.length > 0) {
          setList([...fresh, ...articles].sort((a, b) => b.date.localeCompare(a.date)));
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return list;
}

export default function InterclubsScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const { width } = useWindowDimensions();
  const c = useThemeColors();
  const focused = useIsFocused();
  const now = useNow("hour");
  const news = useArticles();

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
              ? "Los rivales de cada equipo todavía no están cargados en la app. Categorías de la distribución provisional de la FACV."
              : `Los rivales se sabrán el ${longDate(CALENDAR_DATE)}, con el calendario. Categorías de la distribución provisional de la FACV. Segunda Provincial y Promoción se inscriben de nuevo cada temporada; la lista definitiva sale el ${longDate(GROUPS_DATE)}.`}
          </Source>

          <SectionTitle>Calendario</SectionTitle>
          <Group inset={space.inset + 36 + space.item}>
            {rounds.map((r) => {
              const left = daysUntil(r.date, now);
              const isNext = next?.number === r.number;
              const played = left < 0;
              // Board squares: odd rounds on a dark square, even ones on a light square.
              const darkSquare = r.number % 2 === 1;
              return (
                <View
                  key={r.number}
                  accessible
                  accessibilityLabel={`Ronda ${r.number}, sábado ${longDate(r.date)}${isNext ? ", próxima" : played ? ", jugada" : ""}`}
                  className="min-h-[56px] flex-row items-center gap-item px-inset"
                >
                  <View
                    className={cn("h-[36px] w-[36px] items-center justify-center rounded-[8px]", darkSquare ? "bg-primary" : "bg-secondary")}
                    style={{ opacity: played ? 0.45 : 1 }}
                  >
                    <Text
                      className={cn("text-[17px] font-bold", darkSquare ? "text-primary-foreground" : "text-foreground")}
                      style={{ fontVariant: ["tabular-nums"] }}
                    >
                      {r.number}
                    </Text>
                  </View>
                  <Text className={cn("flex-1 text-[17px] leading-[22px]", isNext && "font-semibold", played && "text-muted-foreground")}>
                    {longDate(r.date)}
                  </Text>
                  {isNext ? <Text className="text-[15px] font-semibold text-accent">Próxima</Text> : null}
                  {played ? <Text className="text-[15px] text-muted-foreground">Jugada</Text> : null}
                </View>
              );
            })}
          </Group>

          <SectionTitle>Fechas clave</SectionTitle>
          <Group inset={space.inset + 64 + space.item}>
            {keyDates.map((k) => {
              const done = daysUntil(k.date, now) < 0;
              return (
                <View key={k.label} className="min-h-[52px] flex-row items-center gap-item px-inset py-item">
                  <Text
                    className={cn("w-[64px] text-[15px] font-semibold", done ? "text-muted-foreground" : "text-foreground")}
                    style={{ fontVariant: ["tabular-nums"] }}
                  >
                    {shortDate(k.date)}
                  </Text>
                  <Text className={cn("flex-1 text-[15px] leading-[21px]", done && "text-muted-foreground")}>{k.label}</Text>
                  {done ? <Icon sf="checkmark.circle.fill" color={c.mutedForeground} size={20} /> : null}
                </View>
              );
            })}
          </Group>

          <SectionTitle>Diario de la competición</SectionTitle>
          <Group>
            {news.map((a) => (
              <LinkRow key={a.url} title={a.title} detail={`${isoToShort(a.date)}, ${a.source}`} url={a.url} />
            ))}
          </Group>
          <View className="mt-item">
            <Group>
              <LinkRow title="Toda la información del Interclubs 2027" detail="Página oficial de la FACV" url={links.facvInfo} />
            </Group>
          </View>
          <Source>Fechas y horarios de las circulares 34/2026 y 36/2026 de la FACV.</Source>
        </View>
      </ScrollView>
    </View>
  );
}
