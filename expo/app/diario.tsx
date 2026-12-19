import { useEffect, useState } from "react";
import { Platform, View } from "react-native";

import { Group, LinkRow, PushedScreen, Source } from "@/components/blocks";
import { type Article, articles, isoToShort, links } from "@/lib/interclubs";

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

export default function DiarioScreen() {
  const news = useArticles();

  return (
    <PushedScreen>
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
      <Source>Diario de la FACV y etiqueta interclubs2027 de ajedrezvalenciano.com.</Source>
    </PushedScreen>
  );
}
