import { Platform } from "react-native";

/**
 * Stockfish (GPL-3.0, paquete npm "stockfish", build lite-single WASM).
 *
 * Web: el motor incluido en la app se sirve desde /stockfish/ y el service
 * worker lo precachea, así que analiza sin conexión tras la primera visita.
 * Al arrancar se comprueba en jsDelivr si hay una versión más nueva del
 * paquete; si la hay, se intenta cargar esa desde el CDN (el service worker
 * la guarda en caché para usarla también sin conexión) y, si algo falla, se
 * usa la incluida. Es decir: se actualiza solo cuando sale versión nueva,
 * sin perder el funcionamiento offline.
 *
 * Nativo (Android/Play Store): el mismo Stockfish WASM va empaquetado en
 * los assets de la app (plugin plugins/with-stockfish-android.js) y corre
 * en una WebView oculta (lib/stockfish-host.tsx) que hace de puente UCI.
 * Sin conexión, porque el motor viaja dentro del .aab.
 */

export const BUNDLED_ENGINE_VERSION = "19.0.2";
const BUNDLED_WORKER = "/stockfish/stockfish-19-lite-single.js";
const CDN = "https://cdn.jsdelivr.net/npm/stockfish";

export type EngineLine = {
  multipv: number;
  depth: number;
  /** Centipeones desde el punto de vista de quien mueve. */
  cp?: number;
  /** Mate en N desde el punto de vista de quien mueve (negativo: le dan mate). */
  mate?: number;
  pv: string[];
};

export type EngineInfo = {
  version: string;
  source: "incluido" | "actualizado";
  name?: string;
};

type WorkerLike = {
  postMessage: (msg: string) => void;
  terminate: () => void;
  onmessage: ((e: { data: unknown }) => void) | null;
  onerror: ((e: unknown) => void) | null;
};

/** Transporte UCI nativo registrado por la WebView oculta (stockfish-host). */
type NativeTransport = {
  post: (cmd: string) => void;
  setHandler: (fn: (line: string) => void) => void;
};
let nativeTransport: NativeTransport | null = null;
const nativeQueue: string[] = [];
export function registerNativeStockfish(transport: NativeTransport) {
  nativeTransport = transport;
  nativeQueue.splice(0).forEach((cmd) => transport.post(cmd));
}

function newer(a: string, b: string): boolean {
  const pa = a.split(".").map((n) => parseInt(n, 10) || 0);
  const pb = b.split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) > (pb[i] ?? 0);
  }
  return false;
}

async function latestVersion(): Promise<string | undefined> {
  try {
    const r = await fetch("https://data.jsdelivr.com/v1/packages/npm/stockfish", {
      signal: AbortSignal.timeout?.(4000),
    });
    if (!r.ok) return undefined;
    const json = (await r.json()) as { tags?: { latest?: string } };
    return json.tags?.latest;
  } catch {
    return undefined;
  }
}

/**
 * Worker desde el CDN: un Worker no puede nacer en otro origen, así que se
 * crea desde un blob que descarga el .wasm (queda en la caché del service
 * worker), lo deja en Module.wasmBinary y luego importa el .js del motor.
 * Los comandos UCI se encolan hasta que el motor está dentro.
 */
function cdnWorker(version: string): WorkerLike {
  const major = version.split(".")[0];
  const js = `${CDN}@${version}/bin/stockfish-${major}-lite-single.js`;
  const wasm = `${CDN}@${version}/bin/stockfish-${major}-lite-single.wasm`;
  const prelude = `
    var queue = [];
    onmessage = function (e) { queue.push(e.data); };
    self.Module = {};
    fetch(${JSON.stringify(wasm)})
      .then(function (r) { if (!r.ok) throw new Error("wasm " + r.status); return r.arrayBuffer(); })
      .then(function (buf) {
        self.Module.wasmBinary = buf;
        importScripts(${JSON.stringify(js)});
        var handler = onmessage;
        queue.forEach(function (m) { handler({ data: m }); });
        queue = [];
      })
      .catch(function (err) { postMessage("engine-error " + err); });
  `;
  const W = (globalThis as { Worker?: new (url: string) => WorkerLike }).Worker;
  const blob = new (Blob as unknown as new (parts: string[], opts: { type: string }) => Blob)([prelude], { type: "text/javascript" });
  return new W!(URL.createObjectURL(blob));
}

function bundledWorker(): WorkerLike {
  const W = (globalThis as { Worker?: new (url: string) => WorkerLike }).Worker;
  return new W!(BUNDLED_WORKER);
}

export class Stockfish {
  info: EngineInfo = { version: BUNDLED_ENGINE_VERSION, source: "incluido" };
  private worker: WorkerLike | null = null;
  private listeners = new Set<(line: string) => void>();
  private ready: Promise<boolean> | null = null;
  /** Búsqueda en curso: al pedir otra hay que pararla y consumir su bestmove. */
  private activeSearch: { cancel: () => Promise<void> } | null = null;
  private stopping: Promise<void> | null = null;
  private searchSeq = 0;

  static get available(): boolean {
    if (Platform.OS === "web") return typeof (globalThis as { Worker?: unknown }).Worker === "function";
    return true; // nativo: WebView oculta con el motor empaquetado
  }

  private spawn(worker: WorkerLike): Promise<boolean> {
    return new Promise((resolve) => {
      let done = false;
      const finish = (ok: boolean) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve(ok);
      };
      const timer = setTimeout(() => finish(false), 20000);
      worker.onmessage = (e) => {
        const line = String(e.data ?? "");
        if (line.startsWith("id name ")) this.info.name = line.slice(8).trim();
        if (line.startsWith("engine-error")) return finish(false);
        if (line === "uciok") finish(true);
        this.listeners.forEach((fn) => fn(line));
      };
      worker.onerror = () => finish(false);
      this.worker = worker;
      worker.postMessage("uci");
    });
  }

  /** Arranca el motor: intenta la última versión del CDN y cae a la incluida. */
  start(): Promise<boolean> {
    if (!Stockfish.available) return Promise.resolve(false);
    if (this.ready) return this.ready;
    this.ready = (async () => {
      if (Platform.OS !== "web") {
        const worker: WorkerLike = {
          postMessage: (cmd) => (nativeTransport ? nativeTransport.post(cmd) : nativeQueue.push(cmd)),
          terminate: () => {},
          onmessage: null,
          onerror: null,
        };
        // El handler se enlaza cuando la WebView se registra; spawn pone onmessage.
        const link = () => nativeTransport?.setHandler((line) => worker.onmessage?.({ data: line }));
        link();
        const iv = setInterval(() => { if (nativeTransport) { link(); clearInterval(iv); } }, 300);
        setTimeout(() => clearInterval(iv), 15000);
        const ok = await this.spawn(worker);
        if (ok) this.send("isready");
        else this.ready = null;
        return ok;
      }
      const latest = await latestVersion();
      if (latest && newer(latest, BUNDLED_ENGINE_VERSION)) {
        try {
          const ok = await this.spawn(cdnWorker(latest));
          if (ok) {
            this.info = { ...this.info, version: latest, source: "actualizado" };
            this.send("isready");
            return true;
          }
          this.worker?.terminate();
        } catch {
          // Sin red o CDN caído: se usa el motor incluido, que va precacheado.
        }
      }
      const ok = await this.spawn(bundledWorker());
      if (ok) this.send("isready");
      return ok;
    })();
    return this.ready;
  }

  send(cmd: string) {
    this.worker?.postMessage(cmd);
  }

  onLine(fn: (line: string) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /**
   * Analiza una posición. Devuelve las líneas MultiPV pedidas, actualizándose
   * con onUpdate mientras profundiza. Con `infinite` piensa sin límite
   * (`go infinite`) hasta que se pulse parar o se pida otra posición (al
   * hacer el siguiente movimiento); la promesa resuelve entonces con las
   * líneas alcanzadas. Sin `infinite`, resuelve al terminar por profundidad
   * o tiempo (análisis de partida jugada a jugada).
   */
  async analyze(
    fen: string,
    opts: { multipv: number; movetimeMs?: number; depth?: number; infinite?: boolean },
    onUpdate?: (lines: EngineLine[]) => void,
  ): Promise<EngineLine[]> {
    if (!(await this.start())) return [];
    const mySeq = ++this.searchSeq;
    // Si había una búsqueda en curso (p. ej. infinita en la posición
    // anterior), se para y se espera su bestmove antes de empezar la nueva,
    // para que no se crucen las líneas de una posición con otra.
    if (this.activeSearch) {
      const prev = this.activeSearch;
      this.activeSearch = null;
      this.stopping = prev.cancel();
    }
    if (this.stopping) {
      const wait = this.stopping;
      try {
        await wait;
      } finally {
        if (this.stopping === wait) this.stopping = null;
      }
    }
    if (mySeq !== this.searchSeq) return []; // sustituida por una petición más nueva
    return new Promise((resolve) => {
      const lines = new Map<number, EngineLine>();
      let done = false;
      const entry = {
        cancel: () =>
          new Promise<void>((res) => {
            const offWait = this.onLine((line) => {
              if (line.startsWith("bestmove")) {
                offWait();
                finish();
                res();
              }
            });
            this.send("stop");
            setTimeout(() => {
              offWait();
              finish();
              res();
            }, 3000);
          }),
      };
      const finish = () => {
        if (done) return;
        done = true;
        off();
        if (this.activeSearch === entry) this.activeSearch = null;
        resolve([...lines.values()].sort((a, b) => a.multipv - b.multipv));
      };
      const off = this.onLine((line) => {
        if (line.startsWith("info ") && line.includes(" pv ")) {
          const get = (key: string) => {
            const m = line.match(new RegExp(`\\b${key} (-?\\d+)`));
            return m ? parseInt(m[1], 10) : undefined;
          };
          const multipv = get("multipv") ?? 1;
          const pv = line.split(" pv ")[1]?.trim().split(/\s+/) ?? [];
          if (pv.length > 0) {
            lines.set(multipv, {
              multipv,
              depth: get("depth") ?? 0,
              cp: line.includes("score cp") ? get("cp") : undefined,
              mate: line.includes("score mate") ? get("mate") : undefined,
              pv,
            });
            onUpdate?.([...lines.values()].sort((a, b) => a.multipv - b.multipv));
          }
        } else if (line.startsWith("bestmove")) {
          finish();
        }
      });
      this.activeSearch = entry;
      this.send(`setoption name MultiPV value ${Math.min(3, Math.max(1, opts.multipv))}`);
      this.send(`position fen ${fen}`);
      this.send(
        opts.infinite
          ? "go infinite"
          : opts.depth
            ? `go depth ${opts.depth}`
            : `go movetime ${opts.movetimeMs ?? 2000}`,
      );
    });
  }

  stop() {
    this.send("stop");
  }
}
