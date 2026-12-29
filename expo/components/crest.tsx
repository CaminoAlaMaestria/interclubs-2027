import { Image } from "expo-image";
import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { crestOf, initials, OWN_CREST } from "@/lib/clubs";
import { crests } from "@/lib/crests";

/** A team's club crest on a white tile; the club's initials when we do not have its crest; "?" for a rival not yet known. */
export function Crest({ team, size = 56, own }: { team?: string; size?: number; own?: boolean }) {
  const id = own ? OWN_CREST : team ? crestOf(team) : undefined;
  const source = id ? crests[id] : undefined;
  const radius = Math.round(size * 0.22);
  if (source) {
    return (
      <View
        className="items-center justify-center overflow-hidden border border-border bg-white dark:bg-white"
        style={{ width: size, height: size, borderRadius: radius }}
      >
        <Image source={source} contentFit="contain" style={{ width: size, height: size }} accessibilityLabel={`Escudo de ${team}`} />
      </View>
    );
  }
  return (
    <View
      className="items-center justify-center border border-border bg-secondary"
      style={{ width: size, height: size, borderRadius: radius }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Text className="font-bold text-muted-foreground" style={{ fontSize: Math.round(size * 0.36) }}>
        {team ? initials(team) : "?"}
      </Text>
    </View>
  );
}

function Side({ team, pending, own }: { team?: string; pending: string; own?: boolean }) {
  return (
    <View className="flex-1 items-center gap-stack">
      <Crest team={team} size={64} own={own} />
      <Text numberOfLines={2} className={team ? "text-center text-[15px] font-semibold leading-[20px]" : "text-center text-[15px] leading-[20px] text-muted-foreground"}>
        {team ?? pending}
      </Text>
    </View>
  );
}

/** One match, as on a football fixture list: crest and name on each side, the score or "VS" between them. */
export function MatchCard({
  home,
  away,
  score,
  caption,
  detail,
  own,
  onPress,
}: {
  home?: string;
  away?: string;
  /** Board points, e.g. "5 – 3", once the match is played. */
  score?: string;
  caption: string;
  detail?: string;
  /** Which side is one of the club's own teams, whatever its sponsor's name. */
  own?: "home" | "away";
  /** Al pulsar el encuentro se abre su crónica ya rellenada. */
  onPress?: () => void;
}) {
  const label = `${home ?? "Rival por confirmar"} contra ${away ?? "rival por confirmar"}, ${caption}${detail ? `, ${detail}` : ""}${score ? `, resultado ${score}` : ""}`;
  const contenido = (
    <>

      <Text className="text-center text-[13px] font-semibold leading-[18px] text-muted-foreground">{caption}</Text>
      <View className="flex-row items-start gap-item">
        <Side team={home} pending="Rival por confirmar" own={own === "home"} />
        <View className="min-h-[64px] items-center justify-center">
          <Text className={score ? "text-[24px] font-extrabold" : "text-[17px] font-bold text-muted-foreground"} style={{ fontVariant: ["tabular-nums"] }}>
            {score ?? "VS"}
          </Text>
        </View>
        <Side team={away} pending="Rival por confirmar" own={own === "away"} />
      </View>
      {detail ? <Text className="text-center text-[13px] leading-[18px] text-muted-foreground">{detail}</Text> : null}
      {onPress ? (
        <Text className="text-center text-[14px] font-semibold text-accent">
          Pulsa para enviar la crónica de este encuentro
        </Text>
      ) : null}
    </>
  );
  if (!onPress)
    return (
      <View accessible accessibilityLabel={label} className="gap-item rounded-card bg-card p-inset">
        {contenido}
      </View>
    );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}. Enviar la crónica de este encuentro`}
      onPress={onPress}
      className="gap-item rounded-card bg-card p-inset"
    >
      {contenido}
    </Pressable>
  );
}

/** A team in a list, with its crest. */
export function TeamRow({ team, own }: { team: string; own?: boolean }) {
  return (
    <View className="min-h-[52px] flex-row items-center gap-item px-inset py-stack">
      <Crest team={team} size={36} own={own} />
      <Text className={own ? "flex-1 text-[17px] font-bold leading-[22px]" : "flex-1 text-[17px] leading-[22px]"}>{team}</Text>
      {own ? <Text className="text-[13px] font-semibold text-accent">Nuestro</Text> : null}
    </View>
  );
}
