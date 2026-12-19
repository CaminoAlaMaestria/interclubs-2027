import { View } from "react-native";

import { Group, PushedScreen, Source } from "@/components/blocks";
import { useNow } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { daysUntil, longDate, nextRound, rounds } from "@/lib/interclubs";
import { space } from "@/lib/theme";
import { cn } from "@/lib/utils";

export default function CalendarioScreen() {
  const now = useNow("hour");
  const next = nextRound(now);

  return (
    <PushedScreen>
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
      <Source>Fechas y horarios de las circulares 34/2026 y 36/2026 de la FACV.</Source>
    </PushedScreen>
  );
}
