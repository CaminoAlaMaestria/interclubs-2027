import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Platform, View } from "react-native";

import { Group, LinkRow, Pending, PushedScreen, Source } from "@/components/blocks";
import { type Article, articles, isoToShort, links } from "@/lib/interclubs";

const FEED = "https://www.ajedrezvalenciano.com/feeds/posts/default/-/interclubs2027?alt=json&max-results=10";
const CACHE_KEY = "diario-articulos-v1";

type FeedEntry = { title?: { $t?: string }; published?: { $t?: string }; link?: { rel?: string; href?: string }[] };
type FeedJson = { feed?: { entry?: FeedEntry[] } };

function merge(fresh: Article[]): Article[] {
  const byUrl = new Map<string, Article>();
  for (const a of [...fresh, ...articles]) if (!byUrl.has(a.url)) byUrl.set(a.url, a);
  return [...byUrl.values()].sort((a, b) => b.date.localeCompare(a.date));
}

function parseFeed(json: FeedJson | undefined): Article[] {
  const fresh: Article[] = [];
  for (const e of json?.feed?.entry ?? []) {
    const url = e.link?.find((l) => l.rel === "alternate")?.href;
    const title = e.title?.$t;
    const date = e.published?.$t?.slice(0, 10);
    if (url && title && date) fresh.push({ url, title, date, source: "Ajedrez Valenciano" });
  }
  return fresh;
}

/**
 * The Blogger feed has no CORS headers, so a browser cannot fetch() it.
 * Its JSONP form (alt=json-in-script) loads as a script instead.
 */
function fetchFeedWeb(): Promise<FeedJson | undefined> {
  return new Promise((resolve) => {
    const w = globalThis as unknown as {
      document?: {
        createElement: (tag: string) => { src: string; onerror: (() => void) | null; remove: () => void };
        head: { appendChild: (el: unknown) => void };
      };
      [key: string]: unknown;
    };
    if (!w.document) return resolve(undefined);
    const callback = `__diarioFeed${Date.now()}`;
    const script = w.document.createElement("script");
    const done = (value: FeedJson | undefined) => {
      delete w[callback];
      script.remove();
      resolve(value);
    };
    w[callback] = (json: FeedJson) => done(json);
    script.onerror = () => done(undefined);
    script.src = `${FEED.replace("alt=json", "alt=json-in-script")}&callback=${callback}`;
    w.document.head.appendChild(script);
    setTimeout(() => done(undefined), 10000);
  });
}

/**
 * Bundled articles first, then the last copy saved on the device, then a fresh
 * fetch when there is coverage. Offline (a trip with no signal) the saved copy
 * is what shows, so the diary never comes up empty.
 */
function useArticles(): { list: Article[]; offlineCopy: boolean } {
  const [list, setList] = useState(articles);
  const [offlineCopy, setOfflineCopy] = useState(false);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const cached = await AsyncStorage.getItem(CACHE_KEY);
        if (alive && cached) {
          const saved = JSON.parse(cached) as Article[];
          if (Array.isArray(saved) && saved.length > 0) setList(merge(saved));
        }
      } catch {
        // No saved copy: the bundled articles still show.
      }
      try {
        const json =
          Platform.OS === "web"
            ? await fetchFeedWeb()
            : await fetch(FEED).then((r) => (r.ok ? (r.json() as Promise<FeedJson>) : undefined));
        const fresh = parseFeed(json);
        if (!alive) return;
        if (fresh.length > 0) {
          const merged = merge(fresh);
          setList(merged);
          setOfflineCopy(false);
          AsyncStorage.setItem(CACHE_KEY, JSON.stringify(merged)).catch(() => {});
        } else {
          setOfflineCopy(true);
        }
      } catch {
        if (alive) setOfflineCopy(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);
  return { list, offlineCopy };
}

export default function DiarioScreen() {
  const { list: news, offlineCopy } = useArticles();

  return (
    <PushedScreen>
      {offlineCopy ? (
        <Pending
          title="Sin conexión"
          body="Estás viendo la última copia guardada en este dispositivo. Con cobertura se actualizará sola."
        />
      ) : null}
      <View className={offlineCopy ? "mt-inset" : undefined}>
        <Group>
          {news.map((a) => (
            <LinkRow key={a.url} title={a.title} detail={`${isoToShort(a.date)}, ${a.source}`} url={a.url} />
          ))}
        </Group>
      </View>
      <View className="mt-item">
        <Group>
          <LinkRow title="Toda la información del Interclubs 2027" detail="Página oficial de la FACV" url={links.facvInfo} />
        </Group>
      </View>
      <Source>Diario de la FACV y etiqueta interclubs2027 de ajedrezvalenciano.com.</Source>
    </PushedScreen>
  );
}
