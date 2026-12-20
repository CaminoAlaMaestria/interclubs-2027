import AsyncStorage from "@react-native-async-storage/async-storage";
import { Chess, type Move, type Square } from "chess.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, Share, TextInput, useWindowDimensions, View } from "react-native";
import Svg, { Defs, Line, Marker, Polygon } from "react-native-svg";

import { PushedScreen, SectionTitle, Source } from "@/components/blocks";
import { Text } from "@/components/ui/Text";
import { type EngineLine, Stockfish } from "@/lib/stockfish";
import { StockfishHost } from "@/lib/stockfish-host";
import { useThemeColors } from "@/lib/theme";

/* Tablero de análisis: piezas y colores a elegir, selección de casillas,
   flechas, Stockfish con 1-3 variantes, reloj opcional, guardado local,
   PGN (copiar/compartir/descargar/importar) y análisis centipeones,
   táctico y posicional. Motor Stockfish WASM en web y empaquetado en la
   app Android (WebView oculta, ver lib/stockfish-host.tsx). Visor con
   avance/retroceso de jugadas y envío a PGN Scribe. */

const GLYPHS: Record<string, Record<string, string>> = {
  clasico: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" },
  contorno: { k: "♔", q: "♕", r: "♖", b: "♗", n: "♘", p: "♙" },
  letras: { k: "R", q: "D", r: "T", b: "A", n: "C", p: "P" },
};
const PIECE_STYLES = [
  { id: "clasico", label: "Clásico" },
  { id: "contorno", label: "Contorno" },
  { id: "letras", label: "Letras" },
] as const;

const BOARD_THEMES = [
  { id: "madera", label: "Madera", light: "#f0d9b5", dark: "#b58863" },
  { id: "azul", label: "Azul club", light: "#dee3f6", dark: "#5b6fb8" },
  { id: "verde", label: "Verde", light: "#ffffdd", dark: "#86a666" },
  { id: "gris", label: "Gris", light: "#e8e8e8", dark: "#8a8a8a" },
  { id: "marron", label: "Torneo", light: "#ece0d1", dark: "#946f51" },
] as const;

const CLOCKS = [
  { id: "sin", label: "Sin reloj", base: 0, inc: 0 },
  { id: "3+2", label: "3+2", base: 180, inc: 2 },
  { id: "5+3", label: "5+3", base: 300, inc: 3 },
  { id: "10+5", label: "10+5", base: 600, inc: 5 },
  { id: "15+10", label: "15+10", base: 900, inc: 10 },
] as const;

type SavedGame = { id: string; name: string; date: string; pgn: string };
type Arrow = { from: string; to: string };
type Mode = "centipeones" | "tactico" | "posicional";
type Notation = "figuritas" | "espanol" | "ingles";
const NOTATIONS: { id: Notation; label: string }[] = [
  { id: "figuritas", label: "♔ Figuritas" },
  { id: "espanol", label: "Español R D T A C" },
  { id: "ingles", label: "Inglés K Q R B N" },
];
const PIECE_LETTERS: Record<Notation, Record<string, string>> = {
  figuritas: { K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘" },
  espanol: { K: "R", Q: "D", R: "T", B: "A", N: "C" },
  ingles: { K: "K", Q: "Q", R: "R", B: "B", N: "N" },
};
/** SAN inglés -> notación elegida (pieza inicial y coronación =Q). */
function convertSan(san: string, notation: Notation): string {
  if (notation === "ingles") return san;
  const map = PIECE_LETTERS[notation];
  return san.replace(/^([KQRBN])/, (m) => map[m] ?? m).replace(/=([KQRBN])/, (_, m: string) => `=${map[m] ?? m}`);
}
/** PGN completo en la notación elegida (cabeceras intactas). */
function convertPgn(pgn: string, notation: Notation): string {
  if (notation === "ingles") return pgn;
  return pgn.split("\n").map((line) => line.startsWith("[") ? line : line.replace(/\b([KQRBN])(?=[a-h1-8x])/g, (m) => PIECE_LETTERS[notation][m] ?? m).replace(/=([KQRBN])/g, (_, m: string) => `=${PIECE_LETTERS[notation][m] ?? m}`)).join("\n");
}
/** Acepta PGN pegado en figuritas o español y lo pasa a inglés para chess.js. */
function normalizePgn(pgn: string): string {
  const back: Record<string, string> = { "♔":"K","♕":"Q","♖":"R","♗":"B","♘":"N","♚":"K","♛":"Q","♜":"R","♝":"B","♞":"N" };
  let out = pgn.replace(/[♔♕♖♗♘♚♛♜♝♞]/g, (m) => back[m] ?? m);
  // Español: solo en contexto de jugada (letra + casilla/captura), sin tocar cabeceras.
  out = out.split("\n").map((line) => line.startsWith("[") ? line :
    line.replace(/\bR(?=[a-h1-8x])/g, "K").replace(/\bD(?=[a-h1-8x])/g, "Q")
        .replace(/\bT(?=[a-h1-8x])/g, "R").replace(/\bA(?=[a-h1-8x])/g, "B")
        .replace(/\bC(?=[a-h1-8x])/g, "N").replace(/=([DTAC])/g, (_, m: string) => "=" + ({D:"Q",T:"R",A:"B",C:"N"} as Record<string,string>)[m])
  ).join("\n");
  return out;
}

const SAVED_KEY = "tablero-partidas-v1";
const PREFS_KEY = "tablero-preferencias-v1";
const FILES = "abcdefgh";

function squareName(file: number, rank: number): string {
  return `${FILES[file]}${rank + 1}`;
}
function squareXY(sq: string): { x: number; y: number } {
  return { x: FILES.indexOf(sq[0]), y: 8 - parseInt(sq[1], 10) };
}
function fmtClock(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
/** Evaluación en texto, siempre desde el punto de vista de las blancas. */
function evalText(line: EngineLine | undefined, turn: "w" | "b"): string {
  if (!line) return "—";
  const sign = turn === "w" ? 1 : -1;
  if (line.mate !== undefined) {
    const m = line.mate * sign;
    return m > 0 ? `Mate en ${m}` : `Mate en ${Math.abs(m)} contra`;
  }
  const cp = ((line.cp ?? 0) * sign) / 100;
  return `${cp >= 0 ? "+" : ""}${cp.toFixed(2)}`;
}
function pvToSan(fen: string, pv: string[]): string {
  const g = new Chess(fen);
  const san: string[] = [];
  for (const uci of pv.slice(0, 12)) {
    try {
      const m = g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
      if (!m) break;
      san.push(m.san);
    } catch {
      break;
    }
  }
  return san.join(" ");
}

/** Rasgos posicionales sencillos calculados sobre la posición. */
function positionalNotes(game: Chess): string[] {
  const board = game.board().flat().filter(Boolean);
  const values: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  let material = 0;
  const pawns: Record<string, number[]> = { w: [], b: [] };
  let bishops = { w: 0, b: 0 };
  for (const cell of board) {
    if (!cell) continue;
    material += (cell.color === "w" ? 1 : -1) * values[cell.type];
    if (cell.type === "p") pawns[cell.color].push(FILES.indexOf(cell.square[0]));
    if (cell.type === "b") bishops[cell.color]++;
  }
  const notes: string[] = [];
  notes.push(
    material === 0
      ? "Material igualado."
      : `Ventaja material de ${Math.abs(material)} peón(es) para las ${material > 0 ? "blancas" : "negras"}.`,
  );
  if (bishops.w === 2 && bishops.b < 2) notes.push("Pareja de alfiles para las blancas.");
  if (bishops.b === 2 && bishops.w < 2) notes.push("Pareja de alfiles para las negras.");
  for (const color of ["w", "b"] as const) {
    const files = pawns[color];
    const doubled = files.filter((f, i) => files.indexOf(f) !== i).length;
    const isolated = files.filter((f) => !files.includes(f - 1) && !files.includes(f + 1)).length;
    const who = color === "w" ? "Blancas" : "Negras";
    if (doubled) notes.push(`${who}: ${doubled} peón(es) doblado(s).`);
    if (isolated) notes.push(`${who}: ${isolated} peón(es) aislado(s).`);
  }
  const mobility = game.moves().length;
  notes.push(`Movilidad del bando que mueve (${game.turn() === "w" ? "blancas" : "negras"}): ${mobility} jugadas legales.`);
  if (game.isCheck()) notes.push("El rey del bando que mueve está en jaque.");
  return notes;
}

function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="min-h-[36px] justify-center rounded-full px-item active:opacity-70"
      style={{ backgroundColor: active ? c.primary : c.secondary }}
    >
      <Text className="text-[14px] font-semibold" style={{ color: active ? c.primaryForeground : c.secondaryForeground }}>
        {label}
      </Text>
    </Pressable>
  );
}

function ActionButton({ label, onPress, primary }: { label: string; onPress: () => void; primary?: boolean }) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="min-h-[44px] flex-1 items-center justify-center rounded-control px-item active:opacity-80"
      style={{ backgroundColor: primary ? c.primary : c.secondary }}
    >
      <Text className="text-center text-[15px] font-semibold" style={{ color: primary ? c.primaryForeground : c.secondaryForeground }}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function TableroScreen() {
  const c = useThemeColors();
  const { width } = useWindowDimensions();
  const boardSize = Math.min(width - 40, 520);
  const sq = boardSize / 8;

  const gameRef = useRef(new Chess());
  const engineRef = useRef(new Stockfish());
  const [fen, setFen] = useState(gameRef.current.fen());
  const [history, setHistory] = useState<Move[]>([]);
  const movesRef = useRef<string[]>([]); // SAN de la partida completa
  const [ply, setPly] = useState(0); // jugada que se está viendo (0 = inicio)
  const [selected, setSelected] = useState<string | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [pieceStyle, setPieceStyle] = useState<string>("clasico");
  const [boardTheme, setBoardTheme] = useState<string>("azul");
  const [arrowMode, setArrowMode] = useState(false);
  const [arrowFrom, setArrowFrom] = useState<string | null>(null);
  const [arrows, setArrows] = useState<Arrow[]>([]);
  const [showBestArrow, setShowBestArrow] = useState(true);

  const [mode, setMode] = useState<Mode>("centipeones");
  const [notation, setNotation] = useState<Notation>("figuritas");
  const [multipv, setMultipv] = useState(3);
  const [thinkMs, setThinkMs] = useState(2000);
  const [autoAnalyze, setAutoAnalyze] = useState(true);
  const [lines, setLines] = useState<EngineLine[]>([]);
  const [engineStatus, setEngineStatus] = useState(
    "Motor Stockfish: cargando…",
  );
  const [analyzing, setAnalyzing] = useState(false);
  const [gameReport, setGameReport] = useState<string[]>([]);

  const [clockId, setClockId] = useState<string>("sin");
  const [times, setTimes] = useState<{ w: number; b: number }>({ w: 0, b: 0 });
  const [clockRunning, setClockRunning] = useState(false);

  const [saved, setSaved] = useState<SavedGame[]>([]);
  const [pgnText, setPgnText] = useState("");
  const [notice, setNotice] = useState("");

  const notationRef = useRef<Notation>("figuritas");
  notationRef.current = notation;
  const fullPgn = useCallback(() => {
    const g = new Chess();
    movesRef.current.forEach((san) => { try { g.move(san); } catch { /* */ } });
    return g.pgn();
  }, []);
  const displayPgn = useCallback(() => convertPgn(fullPgn(), notationRef.current), [fullPgn]);
  const game = gameRef.current;
  const theme = BOARD_THEMES.find((t) => t.id === boardTheme) ?? BOARD_THEMES[0];
  const glyphs = GLYPHS[pieceStyle] ?? GLYPHS.clasico;
  const legalTargets = useMemo(() => {
    if (!selected) return new Set<string>();
    return new Set(game.moves({ square: selected as Square, verbose: true }).map((m) => m.to));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, fen]);

  const sync = useCallback(() => {
    setFen(gameRef.current.fen());
    const full = new Chess();
    movesRef.current.forEach((san) => { try { full.move(san); } catch { /* */ } });
    setHistory(full.history({ verbose: true }));
    setSelected(null);
    setPgnText(convertPgn(full.pgn(), notationRef.current));
  }, []);

  /** Visor: salta a una jugada sin perder la partida. */
  const gotoPly = useCallback((target: number) => {
    const total = movesRef.current.length;
    const next = Math.max(0, Math.min(total, target));
    const g = new Chess();
    movesRef.current.slice(0, next).forEach((san) => { try { g.move(san); } catch { /* */ } });
    gameRef.current = g;
    setPly(next);
    setLines([]);
    sync();
  }, [sync]);

  const loadGame = useCallback((g: Chess) => {
    movesRef.current = g.history();
    gameRef.current = g;
    setPly(movesRef.current.length);
    sync();
  }, [sync]);

  /* Preferencias y partidas guardadas. */
  useEffect(() => {
    AsyncStorage.getItem(PREFS_KEY)
      .then((raw) => {
        if (!raw) return;
        const p = JSON.parse(raw) as Record<string, unknown>;
        if (typeof p.pieceStyle === "string") setPieceStyle(p.pieceStyle);
        if (typeof p.boardTheme === "string") setBoardTheme(p.boardTheme);
        if (typeof p.multipv === "number") setMultipv(p.multipv);
        if (p.notation === "figuritas" || p.notation === "espanol" || p.notation === "ingles") setNotation(p.notation);
      })
      .catch(() => {});
    AsyncStorage.getItem(SAVED_KEY)
      .then((raw) => raw && setSaved(JSON.parse(raw) as SavedGame[]))
      .catch(() => {});
    sync();
  }, [sync]);

  useEffect(() => {
    AsyncStorage.setItem(PREFS_KEY, JSON.stringify({ pieceStyle, boardTheme, multipv, notation })).catch(() => {});
  }, [pieceStyle, boardTheme, multipv, notation]);

  useEffect(() => { setPgnText(displayPgn()); }, [notation, displayPgn]);

  /* Reloj: descuenta al bando que mueve. */
  useEffect(() => {
    if (!clockRunning) return;
    const id = setInterval(() => {
      setTimes((t) => {
        const turn = gameRef.current.turn();
        const next = { ...t, [turn]: Math.max(0, t[turn] - 0.25) };
        if (next[turn] <= 0) {
          setClockRunning(false);
          setNotice(`Se acabó el tiempo de las ${turn === "w" ? "blancas" : "negras"}.`);
        }
        return next;
      });
    }, 250);
    return () => clearInterval(id);
  }, [clockRunning]);

  const analyze = useCallback(async () => {
    if (!Stockfish.available) return;
    setAnalyzing(true);
    const result = await engineRef.current.analyze(
      gameRef.current.fen(),
      { multipv: mode === "tactico" ? 3 : multipv, movetimeMs: mode === "tactico" ? Math.max(thinkMs, 3000) : thinkMs },
      setLines,
    );
    setLines(result);
    setAnalyzing(false);
    const info = engineRef.current.info;
    setEngineStatus(
      `Stockfish ${info.version}${info.source === "actualizado" ? " (actualizado solo desde el CDN)" : ""} · ${result[0]?.depth ?? 0} semijugadas de profundidad`,
    );
  }, [mode, multipv, thinkMs]);

  useEffect(() => {
    if (autoAnalyze && Stockfish.available) {
      const id = setTimeout(() => void analyze(), 350);
      return () => clearTimeout(id);
    }
  }, [fen, autoAnalyze, analyze]);

  function onSquare(name: string) {
    if (arrowMode) {
      if (!arrowFrom) setArrowFrom(name);
      else {
        setArrows((a) => {
          const exists = a.some((x) => x.from === arrowFrom && x.to === name);
          return exists ? a.filter((x) => !(x.from === arrowFrom && x.to === name)) : [...a, { from: arrowFrom, to: name }];
        });
        setArrowFrom(null);
      }
      return;
    }
    if (selected && legalTargets.has(name)) {
      const before = game.turn();
      try {
        const move = game.move({ from: selected, to: name, promotion: "q" });
        if (move) {
          // Si se mueve desde una posición anterior, la nueva jugada sustituye el futuro.
          movesRef.current = [...movesRef.current.slice(0, ply), move.san];
          setPly(movesRef.current.length);
          const clock = CLOCKS.find((x) => x.id === clockId);
          if (clock && clock.base > 0) {
            setTimes((t) => ({ ...t, [before]: t[before] + clock.inc }));
            setClockRunning(true);
          }
          sync();
          return;
        }
      } catch {
        /* jugada ilegal: se trata como nueva selección */
      }
    }
    const piece = game.get(name as Square);
    setSelected(piece && piece.color === game.turn() ? name : null);
  }

  function newGame() {
    movesRef.current = [];
    setPly(0);
    gameRef.current = new Chess();
    setArrows([]);
    setLines([]);
    setGameReport([]);
    const clock = CLOCKS.find((x) => x.id === clockId);
    setTimes({ w: clock?.base ?? 0, b: clock?.base ?? 0 });
    setClockRunning(false);
    sync();
  }

  async function analyzeGame() {
    if (!Stockfish.available) {
      setNotice("El motor aún no está listo; espera un momento y reintenta.");
      return;
    }
    const fullGame = new Chess();
    movesRef.current.forEach((san) => { try { fullGame.move(san); } catch { /* */ } });
    const moves = fullGame.history({ verbose: true });
    if (moves.length === 0) {
      setNotice("Juega o importa una partida primero.");
      return;
    }
    setAnalyzing(true);
    setGameReport(["Analizando partida jugada a jugada…"]);
    const replay = new Chess();
    const report: string[] = [];
    let prevCp = 0;
    for (let i = 0; i < moves.length; i++) {
      const before = await engineRef.current.analyze(replay.fen(), { multipv: 1, depth: 14 });
      const bestCp = (before[0]?.cp ?? (before[0]?.mate ? Math.sign(before[0].mate) * 10000 : 0)) * (replay.turn() === "w" ? 1 : -1);
      const played = replay.move(moves[i].san);
      const after = await engineRef.current.analyze(replay.fen(), { multipv: 1, depth: 14 });
      const afterCp = (after[0]?.cp ?? (after[0]?.mate ? Math.sign(after[0].mate) * 10000 : 0)) * (replay.turn() === "w" ? 1 : -1);
      const loss = Math.max(0, (played.color === "w" ? bestCp - afterCp : afterCp - bestCp));
      const tag = loss >= 300 ? "error grave" : loss >= 150 ? "error" : loss >= 70 ? "imprecisión" : "buena";
      report.push(
        `${Math.floor(i / 2) + 1}${played.color === "w" ? "." : "…"} ${convertSan(played.san, notationRef.current)} · ${(afterCp / 100).toFixed(2)} · pierde ${(loss / 100).toFixed(2)} (${tag})`,
      );
      prevCp = afterCp;
      setGameReport([...report]);
    }
    void prevCp;
    setAnalyzing(false);
    void analyze();
  }

  async function copyPgn() {
    const pgn = displayPgn();
    if (Platform.OS === "web") {
      const nav = globalThis as { navigator?: { clipboard?: { writeText: (t: string) => Promise<void> } } };
      await nav.navigator?.clipboard?.writeText(pgn).catch(() => {});
      setNotice("PGN copiado.");
    } else {
      await Share.share({ message: pgn });
    }
  }

  function downloadPgn() {
    if (Platform.OS !== "web") return void copyPgn();
    const doc = (globalThis as { document?: { createElement: (t: string) => { href: string; download: string; click: () => void } } }).document;
    if (!doc) return;
    const BlobCtor = Blob as unknown as new (parts: string[], opts: { type: string }) => Blob;
    const url = URL.createObjectURL(new BlobCtor([displayPgn()], { type: "text/plain" }));
    const a = doc.createElement("a");
    a.href = url;
    a.download = "interclubs-2027.pgn";
    a.click();
    URL.revokeObjectURL(url);
  }

  function importPgn() {
    try {
      const g = new Chess();
      g.loadPgn(normalizePgn(pgnText));
      loadGame(g);
      setArrows([]);
      sync();
      setNotice("Partida importada desde el PGN.");
    } catch {
      setNotice("Ese PGN no se ha podido leer; revisa el texto.");
    }
  }

  async function saveGame() {
    const entry: SavedGame = {
      id: String(Date.now()),
      name: `Partida ${new Date().toLocaleString("es-ES")}`,
      date: new Date().toISOString(),
      pgn: fullPgn(), // guardado siempre en inglés estándar
    };
    const next = [entry, ...saved].slice(0, 30);
    setSaved(next);
    await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(next)).catch(() => {});
    setNotice("Partida guardada en este dispositivo.");
  }

  /** Enviar a PGN Scribe: no tiene API ni enlace directo público, así que se
   *  comparte el PGN (en Android elige PGN Scribe en el menú Compartir si
   *  acepta texto; en web se copia para pegarlo en la app). */
  async function sendToPgnScribe() {
    if (movesRef.current.length === 0) {
      setNotice("Juega o importa una partida antes de enviarla a PGN Scribe.");
      return;
    }
    const pgn = fullPgn();
    if (Platform.OS === "web") {
      const nav = globalThis as { navigator?: { clipboard?: { writeText: (t: string) => Promise<void> }; share?: (d: { title: string; text: string }) => Promise<void> } };
      if (nav.navigator?.share) {
        await nav.navigator.share({ title: "Partida Interclubs 2027", text: pgn }).catch(() => {});
        setNotice("Elige PGN Scribe en el menú de compartir; si no aparece, el PGN queda copiado.");
      }
      await nav.navigator?.clipboard?.writeText(pgn).catch(() => {});
      setNotice("PGN copiado: pégalo en PGN Scribe para guardarlo en su base de datos.");
    } else {
      await Share.share({ title: "Partida para PGN Scribe", message: pgn });
      setNotice("Elige PGN Scribe en el menú de compartir para guardarla en su base de datos.");
    }
  }

  const board = game.board();
  const lastMove = ply > 0 ? history[ply - 1] : undefined;
  const bestUci = lines[0]?.pv[0];
  const drawnArrows: (Arrow & { color: string })[] = [
    ...arrows.map((a) => ({ ...a, color: "#e08a00" })),
    ...(showBestArrow && bestUci ? [{ from: bestUci.slice(0, 2), to: bestUci.slice(2, 4), color: "#1a7f37" }] : []),
  ];
  const evalCp = lines[0] ? (lines[0].mate !== undefined ? Math.sign(lines[0].mate) * 1000 : (lines[0].cp ?? 0)) * (game.turn() === "w" ? 1 : -1) : 0;
  const whiteShare = 50 + 50 * (2 / (1 + Math.exp(-evalCp / 300)) - 1);

  const rows = Array.from({ length: 8 }, (_, r) => (flipped ? r : 7 - r));
  const cols = Array.from({ length: 8 }, (_, f) => (flipped ? 7 - f : f));

  return (
    <PushedScreen>
      <StockfishHost />
      <Text className="text-[15px] leading-[21px] text-muted-foreground">
        Mueve tocando una pieza y su casilla destino. {engineStatus}
      </Text>
      {notice ? <Text className="mt-item text-[15px] font-semibold">{notice}</Text> : null}

      {/* Relojes */}
      {clockId !== "sin" ? (
        <View className="mt-inset flex-row gap-item">
          {(["b", "w"] as const).map((color) => (
            <View
              key={color}
              className="flex-1 items-center rounded-control py-item"
              style={{ backgroundColor: game.turn() === color ? c.primary : c.secondary }}
            >
              <Text className="text-[13px] font-semibold" style={{ color: game.turn() === color ? c.primaryForeground : c.mutedForeground }}>
                {color === "w" ? "Blancas" : "Negras"}
              </Text>
              <Text className="text-[26px] font-extrabold" style={{ color: game.turn() === color ? c.primaryForeground : c.foreground }}>
                {fmtClock(times[color])}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Tablero */}
      <View className="mt-inset items-center">
        <View style={{ width: boardSize, height: boardSize, borderRadius: 10, overflow: "hidden" }}>
          {rows.map((rank) => (
            <View key={rank} className="flex-row">
              {cols.map((file) => {
                const name = squareName(file, rank);
                const cell = board[7 - rank][file];
                const isLight = (file + rank) % 2 === 1;
                const isSelected = selected === name || arrowFrom === name;
                const isLast = lastMove && (lastMove.from === name || lastMove.to === name);
                const isTarget = legalTargets.has(name);
                return (
                  <Pressable
                    key={name}
                    accessibilityLabel={`Casilla ${name}${cell ? `, ${cell.color === "w" ? "blanca" : "negra"} ${cell.type}` : ""}`}
                    onPress={() => onSquare(name)}
                    style={{
                      width: sq,
                      height: sq,
                      backgroundColor: isSelected ? "#f6c453" : isLast ? (isLight ? "#f7ec8b" : "#dcc94e") : isLight ? theme.light : theme.dark,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {file === cols[0] ? (
                      <Text style={{ position: "absolute", top: 2, left: 3, fontSize: 10, fontWeight: "700", color: isLight ? theme.dark : theme.light }}>
                        {rank + 1}
                      </Text>
                    ) : null}
                    {rank === rows[7] ? (
                      <Text style={{ position: "absolute", bottom: 1, right: 3, fontSize: 10, fontWeight: "700", color: isLight ? theme.dark : theme.light }}>
                        {FILES[file]}
                      </Text>
                    ) : null}
                    {isTarget && !cell ? (
                      <View style={{ width: sq * 0.28, height: sq * 0.28, borderRadius: sq, backgroundColor: "rgba(20,60,20,0.35)" }} />
                    ) : null}
                    {cell ? (
                      <Text
                        style={{
                          fontSize: pieceStyle === "letras" ? sq * 0.52 : sq * 0.78,
                          lineHeight: sq,
                          fontWeight: pieceStyle === "letras" ? "800" : "400",
                          color: cell.color === "w" ? "#ffffff" : "#111111",
                          textShadowColor: cell.color === "w" ? "#222222" : "#eeeeee",
                          textShadowOffset: { width: 0, height: 1 },
                          textShadowRadius: 2,
                        }}
                      >
                        {glyphs[cell.type]}
                      </Text>
                    ) : null}
                    {isTarget && cell ? (
                      <View
                        style={{
                          position: "absolute",
                          width: sq * 0.92,
                          height: sq * 0.92,
                          borderRadius: sq,
                          borderWidth: 3,
                          borderColor: "rgba(20,60,20,0.45)",
                        }}
                      />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          ))}
          {/* Flechas */}
          <View pointerEvents="none" style={{ position: "absolute", inset: 0 }}>
            <Svg width={boardSize} height={boardSize}>
              <Defs>
                {["#e08a00", "#1a7f37"].map((color) => (
                  <Marker key={color} id={`ah-${color.slice(1)}`} markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
                    <Polygon points="0,0 4,2 0,4" fill={color} />
                  </Marker>
                ))}
              </Defs>
              {drawnArrows.map((a, i) => {
                const from = squareXY(a.from);
                const to = squareXY(a.to);
                const fx = (flipped ? 7 - from.x : from.x) * sq + sq / 2;
                const fy = (flipped ? 7 - from.y : from.y) * sq + sq / 2;
                const tx = (flipped ? 7 - to.x : to.x) * sq + sq / 2;
                const ty = (flipped ? 7 - to.y : to.y) * sq + sq / 2;
                const dx = tx - fx;
                const dy = ty - fy;
                const len = Math.hypot(dx, dy) || 1;
                const shrink = sq * 0.32;
                return (
                  <Line
                    key={i}
                    x1={fx}
                    y1={fy}
                    x2={tx - (dx / len) * shrink}
                    y2={ty - (dy / len) * shrink}
                    stroke={a.color}
                    strokeWidth={sq * 0.14}
                    strokeLinecap="round"
                    opacity={0.75}
                    markerEnd={`url(#ah-${a.color.slice(1)})`}
                  />
                );
              })}
            </Svg>
          </View>
        </View>

        {/* Barra de evaluación */}
        <View className="mt-item w-full flex-row items-center gap-item" style={{ maxWidth: boardSize }}>
          <Text className="text-[14px] font-bold">{evalText(lines[0], game.turn())}</Text>
          <View className="h-[14px] flex-1 flex-row overflow-hidden rounded-full" style={{ backgroundColor: "#222222" }}>
            <View style={{ width: `${whiteShare}%`, backgroundColor: "#f5f5f5" }} />
          </View>
          <Text className="text-[13px] text-muted-foreground">{game.turn() === "w" ? "Mueven blancas" : "Mueven negras"}</Text>
        </View>
      </View>

      <View className="mt-inset flex-row gap-item">
        <ActionButton label="Nueva" onPress={newGame} />
        <ActionButton
          label="Deshacer"
          onPress={() => {
            movesRef.current = movesRef.current.slice(0, -1);
            gotoPly(movesRef.current.length);
          }}
        />
        <ActionButton label="Girar" onPress={() => setFlipped((f) => !f)} />
        <ActionButton label={arrowMode ? "Flechas ✓" : "Flechas"} onPress={() => setArrowMode((v) => !v)} />
      </View>
      {arrowMode ? (
        <Text className="mt-item text-[14px] text-muted-foreground">
          Modo flechas: toca la casilla de origen y luego la de destino. Repetir la misma flecha la borra.
        </Text>
      ) : null}
      {arrows.length > 0 ? (
        <View className="mt-item flex-row">
          <ActionButton label="Borrar flechas" onPress={() => setArrows([])} />
        </View>
      ) : null}

      <SectionTitle>Análisis Stockfish</SectionTitle>
      <View className="flex-row flex-wrap gap-item">
        <Chip label="Centipeones" active={mode === "centipeones"} onPress={() => setMode("centipeones")} />
        <Chip label="Táctico" active={mode === "tactico"} onPress={() => setMode("tactico")} />
        <Chip label="Posicional" active={mode === "posicional"} onPress={() => setMode("posicional")} />
      </View>
      <View className="mt-item flex-row flex-wrap items-center gap-item">
        <Text className="text-[14px] font-semibold">Variantes:</Text>
        {[1, 2, 3].map((n) => (
          <Chip key={n} label={String(n)} active={multipv === n} onPress={() => setMultipv(n)} />
        ))}
        <Text className="text-[14px] font-semibold">Tiempo:</Text>
        {[
          { ms: 1000, label: "1 s" },
          { ms: 2000, label: "2 s" },
          { ms: 5000, label: "5 s" },
        ].map((t) => (
          <Chip key={t.ms} label={t.label} active={thinkMs === t.ms} onPress={() => setThinkMs(t.ms)} />
        ))}
      </View>
      <View className="mt-item flex-row flex-wrap gap-item">
        <Chip label={autoAnalyze ? "Automático ✓" : "Automático"} active={autoAnalyze} onPress={() => setAutoAnalyze((v) => !v)} />
        <Chip label={showBestArrow ? "Flecha mejor jugada ✓" : "Flecha mejor jugada"} active={showBestArrow} onPress={() => setShowBestArrow((v) => !v)} />
      </View>
      <View className="mt-item flex-row gap-item">
        <ActionButton label={analyzing ? "Analizando…" : "Analizar posición"} primary onPress={() => void analyze()} />
        <ActionButton label="Analizar partida" onPress={() => void analyzeGame()} />
      </View>

      <View className="mt-inset gap-item rounded-card bg-card p-inset">
        {lines.length === 0 ? (
          <Text className="text-[15px] text-muted-foreground">
            {"Sin análisis todavía: pulsa «Analizar posición»."}
          </Text>
        ) : (
          lines.map((line) => (
            <View key={line.multipv} className="gap-inline">
              <Text className="text-[16px] font-bold">
                {line.multipv}. {evalText(line, game.turn())}
                <Text className="text-[13px] font-normal text-muted-foreground"> · profundidad {line.depth}</Text>
              </Text>
              <Text className="text-[15px] leading-[21px]">{pvToSan(fen, line.pv).split(" ").map((san) => convertSan(san, notation)).join(" ")}</Text>
            </View>
          ))
        )}
        {mode === "tactico" && lines[0] ? (
          <Text className="text-[15px] leading-[21px]">
            Idea táctica: {pvToSan(fen, lines[0].pv).split(" ").slice(0, 3).map((san) => convertSan(san, notation)).join(" ")}
            {pvToSan(fen, lines[0].pv).includes("+") ? " — hay jaques en la línea principal." : ""}
            {pvToSan(fen, lines[0].pv).includes("x") ? " — la línea pasa por capturas." : ""}
            {lines[0].mate !== undefined ? " — ¡hay mate forzado!" : ""}
          </Text>
        ) : null}
        {mode === "posicional"
          ? positionalNotes(game).map((note) => (
              <Text key={note} className="text-[15px] leading-[21px]">
                · {note}
              </Text>
            ))
          : null}
      </View>

      {gameReport.length > 0 ? (
        <>
          <SectionTitle>Informe de la partida</SectionTitle>
          <View className="gap-inline rounded-card bg-card p-inset">
            {gameReport.map((row, i) => (
              <Text key={i} className="text-[14px] leading-[20px]">
                {row}
              </Text>
            ))}
          </View>
        </>
      ) : null}

      <SectionTitle>Aspecto y reloj</SectionTitle>
      <View className="flex-row flex-wrap items-center gap-item">
        <Text className="text-[14px] font-semibold">Notación:</Text>
        {NOTATIONS.map((n) => (
          <Chip key={n.id} label={n.label} active={notation === n.id} onPress={() => setNotation(n.id)} />
        ))}
      </View>
      <View className="mt-item flex-row flex-wrap items-center gap-item">
        <Text className="text-[14px] font-semibold">Piezas:</Text>
        {PIECE_STYLES.map((s) => (
          <Chip key={s.id} label={s.label} active={pieceStyle === s.id} onPress={() => setPieceStyle(s.id)} />
        ))}
      </View>
      <View className="mt-item flex-row flex-wrap items-center gap-item">
        <Text className="text-[14px] font-semibold">Tablero:</Text>
        {BOARD_THEMES.map((t) => (
          <Chip key={t.id} label={t.label} active={boardTheme === t.id} onPress={() => setBoardTheme(t.id)} />
        ))}
      </View>
      <View className="mt-item flex-row flex-wrap items-center gap-item">
        <Text className="text-[14px] font-semibold">Reloj:</Text>
        {CLOCKS.map((clock) => (
          <Chip
            key={clock.id}
            label={clock.label}
            active={clockId === clock.id}
            onPress={() => {
              setClockId(clock.id);
              setTimes({ w: clock.base, b: clock.base });
              setClockRunning(false);
            }}
          />
        ))}
        {clockId !== "sin" ? (
          <Chip label={clockRunning ? "Pausar" : "Marcha"} active={clockRunning} onPress={() => setClockRunning((v) => !v)} />
        ) : null}
      </View>

      <SectionTitle>Partida y PGN</SectionTitle>
      <View className="mb-item flex-row items-center gap-item">
        <ActionButton label="⏮" onPress={() => gotoPly(0)} />
        <ActionButton label="◀" onPress={() => gotoPly(ply - 1)} />
        <Text className="text-[14px] font-semibold">{ply}/{history.length}</Text>
        <ActionButton label="▶" onPress={() => gotoPly(ply + 1)} />
        <ActionButton label="⏭" onPress={() => gotoPly(history.length)} />
      </View>
      {ply < history.length ? (
        <Text className="mb-item text-[13px] text-muted-foreground">
          Viendo una posición anterior: si mueves una pieza, la partida sigue desde ahí y se sustituye el resto.
        </Text>
      ) : null}
      <View className="mb-item flex-row flex-wrap gap-inline">
        {history.length === 0 ? (
          <Text className="text-[15px]">Sin jugadas todavía.</Text>
        ) : (
          history.map((m, i) => (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={`Ir a la jugada ${i + 1}`}
              onPress={() => gotoPly(i + 1)}
              className="rounded-full px-item py-inline active:opacity-70"
              style={{ backgroundColor: ply === i + 1 ? c.primary : c.secondary }}
            >
              <Text className="text-[14px] font-semibold" style={{ color: ply === i + 1 ? c.primaryForeground : c.secondaryForeground }}>
                {i % 2 === 0 ? `${i / 2 + 1}. ` : ""}{convertSan(m.san, notation)}
              </Text>
            </Pressable>
          ))
        )}
      </View>
      <TextInput
        value={pgnText}
        onChangeText={setPgnText}
        multiline
        accessibilityLabel="PGN de la partida"
        placeholder="PGN: copia, comparte o pega aquí una partida y pulsa Importar"
        placeholderTextColor={c.mutedForeground}
        className="min-h-[110px] rounded-card bg-card p-inset text-[14px]"
        style={{ color: c.foreground, textAlignVertical: "top" }}
      />
      <View className="mt-item flex-row gap-item">
        <ActionButton label="Copiar PGN" onPress={() => void copyPgn()} />
        <ActionButton label={Platform.OS === "web" ? "Descargar .pgn" : "Compartir"} onPress={downloadPgn} />
        <ActionButton label="Importar" onPress={importPgn} />
      </View>
      <View className="mt-item flex-row gap-item">
        <ActionButton label="Guardar partida" primary onPress={() => void saveGame()} />
        <ActionButton label="Enviar a PGN Scribe" onPress={() => void sendToPgnScribe()} />
      </View>

      {saved.length > 0 ? (
        <>
          <SectionTitle>Partidas guardadas</SectionTitle>
          <View className="gap-item">
            {saved.map((entry) => (
              <View key={entry.id} className="flex-row items-center gap-item rounded-card bg-card px-inset py-item">
                <Text className="flex-1 text-[15px]">{entry.name}</Text>
                <Chip
                  label="Abrir"
                  onPress={() => {
                    try {
                      const g = new Chess();
                      g.loadPgn(entry.pgn);
                      loadGame(g);
                    } catch {
                      setNotice("No se ha podido abrir esa partida.");
                    }
                  }}
                />
                <Chip
                  label="PGN Scribe"
                  onPress={() => {
                    const g = new Chess();
                    try { g.loadPgn(entry.pgn); loadGame(g); } catch { /* */ }
                    void sendToPgnScribe();
                  }}
                />
                <Chip
                  label="Borrar"
                  onPress={() => {
                    const next = saved.filter((s) => s.id !== entry.id);
                    setSaved(next);
                    AsyncStorage.setItem(SAVED_KEY, JSON.stringify(next)).catch(() => {});
                  }}
                />
              </View>
            ))}
          </View>
        </>
      ) : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-inset">
        <Text className="text-[12px] text-muted-foreground">FEN: {fen}</Text>
      </ScrollView>
      <Source>
        Motor Stockfish (GPL-3.0) en WebAssembly: analiza en tu dispositivo, sin enviar la partida a ningún servidor. Se comprueba si hay versión nueva y se
        actualiza solo; sin conexión usa la última guardada. Reglas con chess.js (BSD).
      </Source>
    </PushedScreen>
  );
}
