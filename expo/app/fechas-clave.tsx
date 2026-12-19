import { View } from "react-native";

import { Group, Icon, PushedScreen, Source } from "@/components/blocks";
import { useNow } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { daysUntil, keyDates, shortDate } from "@/lib/interclubs";
import { space, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

export default function FechasClaveScreen() {
  const c = useThemeColors();
  const now = useNow("hour");

  return (
    <PushedScreen>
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
      <Source>Plazos de la Circular 34/2026 de la FACV.</Source>
    </PushedScreen>
  );
}
