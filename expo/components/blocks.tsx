import { SymbolView } from "expo-symbols";
import type { SFSymbol, AndroidSymbol } from "expo-symbols";
import { Children, type ReactNode } from "react";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { openLink } from "@/lib/open";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** A tab's root: its title on the ground, then its content; the scroll view owns both edges. */
export function TabScreen({ title, children }: { title: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        ...readable,
        paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + space.inset,
        paddingBottom: clearance + space.group,
        paddingHorizontal: space.margin,
      }}
    >
      <Text accessibilityRole="header" className="text-[34px] font-extrabold leading-[41px] tracking-tight">
        {title}
      </Text>
      {children}
    </ScrollView>
  );
}

/** A screen pushed from Más, under the native header. */
export function PushedScreen({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        ...readable,
        paddingTop: space.inset,
        paddingBottom: insets.bottom + space.group,
        paddingHorizontal: space.margin,
      }}
    >
      {children}
    </ScrollView>
  );
}

export function SectionTitle({ children, first }: { children: string; first?: boolean }) {
  return (
    <Text accessibilityRole="header" className={cn("mb-item text-[22px] font-bold leading-[28px]", first ? "mt-inset" : "mt-group")}>
      {children}
    </Text>
  );
}

/** Rows of one list on one surface, a hairline between touching rows from the text edge. */
export function Group({ children, inset = space.inset }: { children: ReactNode; inset?: number }) {
  const rows = Children.toArray(children);
  return (
    <View className="overflow-hidden rounded-card bg-card">
      {rows.map((row, i) => (
        <View key={i}>
          {i > 0 ? <View className="h-hairline bg-border" style={{ marginLeft: inset }} /> : null}
          {row}
        </View>
      ))}
    </View>
  );
}

export function Icon({ sf, android, color, size = 22 }: { sf: SFSymbol; android?: AndroidSymbol; color: string; size?: number }) {
  return <SymbolView {...symbolProps(sf, android ? { android } : {})} size={size} tintColor={color} />;
}

/** A row that opens a page of the FACV or a news article. */
export function LinkRow({ title, detail, url }: { title: string; detail?: string; url: string }) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={detail ? `${title}, ${detail}` : title}
      onPress={() => openLink(url)}
      className="min-h-[52px] flex-row items-center gap-item px-inset py-item active:bg-secondary"
    >
      <View className="flex-1 gap-inline">
        <Text className="text-[17px] leading-[22px]">{title}</Text>
        {detail ? <Text className="text-[13px] leading-[18px] text-muted-foreground">{detail}</Text> : null}
      </View>
      <Icon sf="arrow.up.right" android="open_in_new" color={c.mutedForeground} size={18} />
    </Pressable>
  );
}

/** A title with the rule or fact beneath it. */
export function RuleRow({ title, body }: { title: string; body: string }) {
  return (
    <View className="gap-inline px-inset py-item">
      <Text className="text-[17px] font-semibold leading-[22px]">{title}</Text>
      <Text className="text-[15px] leading-[21px] text-muted-foreground">{body}</Text>
    </View>
  );
}

/** What the federation has not published yet, and the day it is due. */
export function Pending({ title, body }: { title: string; body: string }) {
  const c = useThemeColors();
  return (
    <View className="mt-inset flex-row gap-item rounded-card bg-card p-inset">
      <Icon sf="hourglass" color={c.accent} size={24} />
      <View className="flex-1 gap-inline">
        <Text className="text-[17px] font-semibold leading-[22px]">{title}</Text>
        <Text className="text-[15px] leading-[21px] text-muted-foreground">{body}</Text>
      </View>
    </View>
  );
}

/** The screen's main action: opens the official page. */
export function OpenButton({ label, url }: { label: string; url: string }) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => openLink(url)}
      className="mt-inset min-h-[52px] flex-row items-center justify-center gap-stack rounded-control bg-primary px-inset active:opacity-80"
    >
      <Text className="text-[17px] font-semibold text-primary-foreground">{label}</Text>
      <Icon sf="arrow.up.right" android="open_in_new" color={c.primaryForeground} size={18} />
    </Pressable>
  );
}

export function Source({ children }: { children: string }) {
  return <Text className="mt-inset text-[13px] leading-[18px] text-muted-foreground">{children}</Text>;
}
