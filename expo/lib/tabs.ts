import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export type AppTab = {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: AndroidSymbol;
};

// The one list both tab layouts map over.
export const tabs: AppTab[] = [
  { name: "index", title: "Interclubs", sf: { default: "calendar", selected: "calendar" }, md: "calendar_today", web: "calendar_today" },
  { name: "orden", title: "Orden", sf: { default: "list.number", selected: "list.number" }, md: "format_list_numbered", web: "format_list_numbered" },
  { name: "sedes", title: "Sedes", sf: { default: "mappin.circle", selected: "mappin.circle.fill" }, md: "location_on", web: "location_on" },
  { name: "ranking", title: "Ranking", sf: { default: "trophy", selected: "trophy.fill" }, md: "emoji_events", web: "emoji_events" },
  { name: "mas", title: "Más", sf: { default: "ellipsis.circle", selected: "ellipsis.circle.fill" }, md: "more_horiz", web: "more_horiz" },
];
