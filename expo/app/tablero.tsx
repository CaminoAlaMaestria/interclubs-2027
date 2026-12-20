import AsyncStorage from "@react-native-async-storage/async-storage";
import { Chess, type Move, type Square } from "chess.js";
import { createElement, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, Share, TextInput, useWindowDimensions, View } from "react-native";
import Svg, { Defs, Line, Marker, Polygon, SvgXml } from "react-native-svg";

import { PushedScreen, SectionTitle, Source } from "@/components/blocks";
import { Text } from "@/components/ui/Text";
import { PIECE_SETS } from "@/lib/pieces";
import { type EngineLine, Stockfish } from "@/lib/stockfish";
import { StockfishHost } from "@/lib/stockfish-host";
import { useThemeColors } from "@/lib/theme";

/* Tablero de análisis: piezas y colores a elegir, selección de casillas,
   flechas, Stockfish con 1-3 variantes, reloj opcional, guardado local,
   PGN (copiar/compartir/descargar/importar) y análisis centipeones,
   táctico y posicional. Motor Stockfish WASM en web y empaquetado en la
   app Android (WebView oculta, ver lib/stockfish-host.tsx). Visor con
   avance/retroceso de jugadas y envío a PGN Scribe. */

const PIECE_STYLES = [
  { id: "cburnett", label: "Cburnett" },
  { id: "merida", label: "Mérida" },
  { id: "alpha", label: "Alpha" },
  { id: "pirouetti", label: "Pirouetti" },
] as const;
/** Color de piezas: tiñe el relleno principal de blancas y negras. */
const PIECE_COLORS = [
  { id: "original", label: "Original", white: "", black: "" },
  { id: "azul-rojo", label: "Azul / Rojo", white: "#7db3f0", black: "#d64545" },
  { id: "verde-dorado", label: "Verde / Dorado", white: "#a8d8a8", black: "#c9a227" },
  { id: "morado-naranja", label: "Morado / Naranja", white: "#c3a6e8", black: "#e07b2a" },
  { id: "crema-gris", label: "Crema / Gris oscuro", white: "#f5eeda", black: "#444444" },
] as const;
function tintPiece(svg: string, color: "w" | "b", white: string, black: string): string {
  if (color === "w") return white ? svg.replace(/#fff(fff)?\b/gi, white).replace(/#ececec\b/gi, white) : svg;
  return black ? svg.replace(/#000(000)?\b/gi, black) : svg;
}
/** Paleta de muestras para elegir color (nativo; en web además selector del sistema). */
const SWATCHES = ["#ffffff","#f5eeda","#e8e8e8","#f0d9b5","#ffffdd","#dee3f6","#a8d8a8","#7db3f0","#c3a6e8","#f6c453","#e07b2a","#d64545","#c9a227","#86a666","#5b6fb8","#946f51","#b58863","#8a8a8a","#444444","#000000"];
/** Colores de marcas PGN estándar: R rojo, G verde, B azul, Y amarillo. */
const MARK_COLORS = [
  { id: "G", label: "Verde", hex: "#15781b" },
  { id: "R", label: "Rojo", hex: "#882020" },
  { id: "B", label: "Azul", hex: "#003088" },
  { id: "Y", label: "Amarillo", hex: "#e68f00" },
] as const;
const markHex = (id: string) => MARK_COLORS.find((m) => m.id === id)?.hex ?? "#15781b";

const BOARD_THEMES = [
  { id: "gris", label: "Gris", light: "#e8e8e8", dark: "#8a8a8a" },
  { id: "madera", label: "Madera", light: "#f0d9b5", dark: "#b58863" },
  { id: "azul", label: "Azul club", light: "#dee3f6", dark: "#5b6fb8" },
  { id: "verde", label: "Verde", light: "#ffffdd", dark: "#86a666" },
  { id: "marron", label: "Torneo", light: "#ece0d1", dark: "#946f51" },
] as const;
type SavedGame = { id: string; name: string; date: string; pgn: string };
type Arrow = { from: string; to: string; color: string };
type SquareMark = { sq: string; color: string };
/** Anotaciones por jugada (índice ply, 1..n; 0 = antes de la primera). */
type Annotation = { arrows: Arrow[]; squares: SquareMark[]; clk?: string; emt?: string };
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
const PREFS_KEY = "tablero-preferencias-v2";
const FILES = "abcdefgh";

function squareName(file: number, rank: number): string {
  return `${FILES[file]}${rank + 1}`;
}
function squareXY(sq: string): { x: number; y: number } {
  return { x: FILES.indexOf(sq[0]), y: 8 - parseInt(sq[1], 10) };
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

/** Selector de color: en web, paleta nativa del navegador; en nativo, muestras + hex. */
function ColorPicker({ label, value, onChange }: { label: string; value: string; onChange: (hex: string) => void }) {
  const c = useThemeColors();
  return (
    <View className="gap-inline">
      <View className="flex-row items-center gap-item">
        <View style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: value, borderWidth: 1, borderColor: c.border }} />
        <Text className="flex-1 text-[14px] font-semibold">{label}</Text>
        {Platform.OS === "web"
          ? createElement("input", {
              type: "color",
              value,
              "aria-label": label,
              onChange: (e: { target: { value: string } }) => onChange(e.target.value),
              style: { width: 52, height: 36, border: "none", padding: 0, background: "transparent", cursor: "pointer" },
            })
          : null}
        <TextInput
          value={value}
          onChangeText={(t) => { if (/^#[0-9a-fA-F]{6}$/.test(t.trim())) onChange(t.trim().toLowerCase()); }}
          accessibilityLabel={`${label} en hexadecimal`}
          autoCapitalize="none"
          className="min-h-[36px] min-w-[92px] rounded-control bg-secondary px-item text-[13px]"
          style={{ color: c.foreground }}
        />
      </View>
      <View className="flex-row flex-wrap gap-inline">
        {SWATCHES.map((hex) => (
          <Pressable
            key={hex}
            accessibilityRole="button"
            accessibilityLabel={`${label}: ${hex}`}
            onPress={() => onChange(hex)}
            style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: hex, borderWidth: value === hex ? 3 : 1, borderColor: value === hex ? c.primary : c.border }}
          />
        ))}
      </View>
    </View>
  );
}

/** Lee [%cal]/[%csl]/[%clk]/[%emt] de un PGN y los asigna a cada jugada. */
function parseAnnotations(pgn: string): Record<number, Annotation> {
  const out: Record<number, Annotation> = {};
  const body = pgn.replace(/^\[[^\]]*\]\s*$/gm, " ");
  const tokens = body.match(/\{[^}]*\}|\S+/g) ?? [];
  let plyCount = 0;
  for (const tok of tokens) {
    if (tok.startsWith("{")) {
      const ann: Annotation = out[plyCount] ?? { arrows: [], squares: [] };
      const cal = tok.match(/\[%cal ([^\]]+)\]/);
      if (cal) ann.arrows = cal[1].split(",").map((x) => ({ color: x[0], from: x.slice(1, 3), to: x.slice(3, 5) })).filter((x) => x.from.length === 2 && x.to.length === 2);
      const csl = tok.match(/\[%csl ([^\]]+)\]/);
      if (csl) ann.squares = csl[1].split(",").map((x) => ({ color: x[0], sq: x.slice(1, 3) })).filter((x) => x.sq.length === 2);
      const clk = tok.match(/\[%clk ([^\]]+)\]/); if (clk) ann.clk = clk[1].trim();
      const emt = tok.match(/\[%emt ([^\]]+)\]/); if (emt) ann.emt = emt[1].trim();
      out[plyCount] = ann;
    } else if (!/^\d+\.(\.\.)?$/.test(tok) && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(tok)) {
      plyCount++;
    }
  }
  return out;
}
function fmtTimeInput(v: string): string | undefined {
  const t = v.trim(); if (!t) return undefined;
  const parts = t.split(":").map((x) => parseInt(x, 10));
  if (parts.some((n) => Number.isNaN(n))) return undefined;
  const sec = parts.length === 3 ? parts[0]*3600+parts[1]*60+parts[2] : parts.length === 2 ? parts[0]*60+parts[1] : parts[0];
  const h = Math.floor(sec/3600), m = Math.floor((sec%3600)/60), ss = sec%60;
  return `${h}:${String(m).padStart(2,"0")}:${String(ss).padStart(2,"0")}`;
}

export default function TableroScreen() {
  const c = useThemeColors();
  const { width } = useWindowDimensions();
  const boardSize = Math.min(width - 76, 520); // deja sitio a la barra vertical
  const sq = boardSize / 8;

  const gameRef = useRef(new Chess());
  const engineRef = useRef(new Stockfish());
  const [fen, setFen] = useState(gameRef.current.fen());
  const [history, setHistory] = useState<Move[]>([]);
  const movesRef = useRef<string[]>([]); // SAN de la partida completa
  const [ply, setPly] = useState(0); // jugada que se está viendo (0 = inicio)
  const [selected, setSelected] = useState<string | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [pieceStyle, setPieceStyle] = useState<string>("cburnett");
  const [boardTheme, setBoardTheme] = useState<string>("gris");
  const [markMode, setMarkMode] = useState<"mover" | "flechas" | "casillas">("mover");
  const [arrowFrom, setArrowFrom] = useState<string | null>(null);
  const [markColor, setMarkColor] = useState<string>("G");
  const [annotations, setAnnotations] = useState<Record<number, Annotation>>({});
  const annotationsRef = useRef<Record<number, Annotation>>({});
  annotationsRef.current = annotations;
  const [pieceColors, setPieceColors] = useState<string>("original");
  const [customWhite, setCustomWhite] = useState("#ffffff");
  const [customBlack, setCustomBlack] = useState("#000000");
  const [customLight, setCustomLight] = useState("#e8e8e8");
  const [customDark, setCustomDark] = useState("#8a8a8a");
  const [engineOn, setEngineOn] = useState(true);
  const [showBestArrow, setShowBestArrow] = useState(false);
  const [totalTime, setTotalTime] = useState("");
  const [clkInput, setClkInput] = useState("");
  const [emtInput, setEmtInput] = useState("");
  const stopRef = useRef(false);

  const [mode, setMode] = useState<Mode>("centipeones");
  const [notation, setNotation] = useState<Notation>("figuritas");
  const [multipv, setMultipv] = useState(3);
  const [autoAnalyze, setAutoAnalyze] = useState(true);
  /** Generación del análisis en curso: descarta resultados de posiciones anteriores. */
  const analyzeGenRef = useRef(0);
  const [lines, setLines] = useState<EngineLine[]>([]);
  const [engineStatus, setEngineStatus] = useState(
    "Motor Stockfish: cargando…",
  );
  const [analyzing, setAnalyzing] = useState(false);
  const [gameReport, setGameReport] = useState<string[]>([]);


  const [saved, setSaved] = useState<SavedGame[]>([]);
  const [pgnText, setPgnText] = useState("");
  const [notice, setNotice] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const totalTimeRef = useRef("");
  totalTimeRef.current = totalTime;
  const notationRef = useRef<Notation>("figuritas");
  notationRef.current = notation;
  const fullPgn = useCallback(() => {
    const ann = annotationsRef.current;
    const comment = (a?: Annotation) => {
      if (!a) return "";
      const parts: string[] = [];
      if (a.arrows.length) parts.push(`[%cal ${a.arrows.map((x) => `${x.color}${x.from}${x.to}`).join(",")}]`);
      if (a.squares.length) parts.push(`[%csl ${a.squares.map((x) => `${x.color}${x.sq}`).join(",")}]`);
      if (a.clk) parts.push(`[%clk ${a.clk}]`);
      if (a.emt) parts.push(`[%emt ${a.emt}]`);
      return parts.length ? ` {${parts.join("")}}` : "";
    };
    const out: string[] = [];
    if (totalTimeRef.current) out.push(`[TimeControl "${totalTimeRef.current}"]`, "");
    const pre = comment(ann[0]);
    if (pre) out.push(pre.trim());
    movesRef.current.forEach((san, i) => {
      out.push(i % 2 === 0 ? `${i / 2 + 1}. ${san}${comment(ann[i + 1])}` : `${san}${comment(ann[i + 1])}`);
    });
    return out.join(" ");
  }, []);
  const displayPgn = useCallback(() => convertPgn(fullPgn(), notationRef.current), [fullPgn]);
  const game = gameRef.current;
  const theme = boardTheme === "personalizado"
    ? { id: "personalizado", label: "Personalizado", light: customLight, dark: customDark }
    : BOARD_THEMES.find((t) => t.id === boardTheme) ?? BOARD_THEMES[0];
  const piecePalette = pieceColors === "personalizado"
    ? { white: customWhite, black: customBlack }
    : PIECE_COLORS.find((x) => x.id === pieceColors) ?? PIECE_COLORS[0];
  const pieceSet = PIECE_SETS[pieceStyle] ?? PIECE_SETS.cburnett;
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
    setPgnText(convertPgn(fullPgn(), notationRef.current));
  }, [fullPgn]);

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
        if (typeof p.pieceStyle === "string" && PIECE_SETS[p.pieceStyle]) setPieceStyle(p.pieceStyle);
        if (typeof p.boardTheme === "string") setBoardTheme(p.boardTheme);
        if (typeof p.pieceColors === "string") setPieceColors(p.pieceColors);
        if (typeof p.customWhite === "string") setCustomWhite(p.customWhite);
        if (typeof p.customBlack === "string") setCustomBlack(p.customBlack);
        if (typeof p.customLight === "string") setCustomLight(p.customLight);
        if (typeof p.customDark === "string") setCustomDark(p.customDark);
        if (typeof p.showBestArrow === "boolean") setShowBestArrow(p.showBestArrow);
        if (typeof p.markColor === "string") setMarkColor(p.markColor);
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
    AsyncStorage.setItem(PREFS_KEY, JSON.stringify({ pieceStyle, boardTheme, multipv, notation, pieceColors, customWhite, customBlack, customLight, customDark, showBestArrow, markColor })).catch(() => {});
  }, [pieceStyle, boardTheme, multipv, notation, pieceColors, customWhite, customBlack, customLight, customDark, showBestArrow, markColor]);

  useEffect(() => { setPgnText(displayPgn()); }, [notation, displayPgn, annotations, totalTime]);

  /**
   * El módulo piensa sin límite (go infinite) en la posición actual hasta
   * que se haga el siguiente movimiento —entonces pasa a pensar en la nueva
   * posición— o se pulse «Parar módulo». Sin selector de tiempo.
   */
  const analyze = useCallback(async () => {
    if (!Stockfish.available) return;
    const gen = ++analyzeGenRef.current;
    setAnalyzing(true);
    const result = await engineRef.current.analyze(
      gameRef.current.fen(),
      { multipv: mode === "tactico" ? 3 : multipv, infinite: true },
      (updated) => {
        if (analyzeGenRef.current !== gen) return;
        setLines(updated);
        const info = engineRef.current.info;
        setEngineStatus(
          `Stockfish ${info.version}${info.source === "actualizado" ? " (actualizado solo desde el CDN)" : ""} · pensando sin límite · ${updated[0]?.depth ?? 0} semijugadas de profundidad`,
        );
      },
    );
    if (analyzeGenRef.current !== gen) return; // ya piensa en otra posición
    setLines(result);
    setAnalyzing(false);
    const info = engineRef.current.info;
    setEngineStatus(
      `Stockfish ${info.version}${info.source === "actualizado" ? " (actualizado solo desde el CDN)" : ""} · parado en ${result[0]?.depth ?? 0} semijugadas de profundidad`,
    );
  }, [mode, multipv]);

  useEffect(() => {
    if (autoAnalyze && engineOn && Stockfish.available) {
      const id = setTimeout(() => void analyze(), 350);
      return () => clearTimeout(id);
    }
  }, [fen, autoAnalyze, engineOn, analyze]);

  /** Botón ON/OFF del módulo: en marcha muestra OFF (pulsar para parar);
   *  parado muestra ON (pulsar para arrancar). */
  function toggleEngine() {
    if (engineOn) {
      setEngineOn(false);
      stopRef.current = true;
      analyzeGenRef.current++;
      engineRef.current.stop();
      setAnalyzing(false);
      setNotice("Módulo parado.");
    } else {
      setEngineOn(true);
      stopRef.current = false;
      setAutoAnalyze(true);
      setNotice("Módulo en marcha.");
      void analyze();
    }
  }

  function onSquare(name: string) {
    if (markMode === "casillas") {
      setAnnotations((prev) => {
        const cur = prev[ply] ?? { arrows: [], squares: [] };
        const existing = cur.squares.find((x) => x.sq === name);
        const squares = existing && existing.color === markColor
          ? cur.squares.filter((x) => x.sq !== name)
          : [...cur.squares.filter((x) => x.sq !== name), { sq: name, color: markColor }];
        return { ...prev, [ply]: { ...cur, squares } };
      });
      return;
    }
    if (markMode === "flechas") {
      if (!arrowFrom) setArrowFrom(name);
      else if (arrowFrom !== name) {
        const from = arrowFrom;
        setAnnotations((prev) => {
          const cur = prev[ply] ?? { arrows: [], squares: [] };
          const existing = cur.arrows.find((x) => x.from === from && x.to === name);
          const arrows = existing && existing.color === markColor
            ? cur.arrows.filter((x) => !(x.from === from && x.to === name))
            : [...cur.arrows.filter((x) => !(x.from === from && x.to === name)), { from, to: name, color: markColor }];
          return { ...prev, [ply]: { ...cur, arrows } };
        });
        setArrowFrom(null);
      } else setArrowFrom(null);
      return;
    }
    if (selected && legalTargets.has(name)) {
      const before = game.turn();
      try {
        const move = game.move({ from: selected, to: name, promotion: "q" });
        if (move) {
          // Si se mueve desde una posición anterior, la nueva jugada sustituye el futuro.
          void before;
          movesRef.current = [...movesRef.current.slice(0, ply), move.san];
          setAnnotations((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => Number(k) <= ply)));
          setPly(movesRef.current.length);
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
    setAnnotations({});
    setLines([]);
    setGameReport([]);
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
    stopRef.current = false;
    setEngineOn(true);
    analyzeGenRef.current++; // el análisis infinito anterior ya no manda
    setAnalyzing(true);
    setGameReport(["Analizando partida jugada a jugada…"]);
    const replay = new Chess();
    const report: string[] = [];
    let prevCp = 0;
    for (let i = 0; i < moves.length; i++) {
      if (stopRef.current) { report.push("Análisis parado por el usuario."); break; }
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
    // Al terminar, vuelve a pensar sin límite en la posición actual,
    // salvo que se haya pulsado «Parar módulo».
    if (!stopRef.current) void analyze();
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
      setAnnotations(parseAnnotations(pgnText));
      const tc = pgnText.match(/\[TimeControl "([^"]+)"\]/);
      if (tc) setTotalTime(tc[1]);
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
  const curAnn = annotations[ply];
  const drawnArrows: { from: string; to: string; hex: string }[] = [
    ...(curAnn?.arrows ?? []).map((a) => ({ from: a.from, to: a.to, hex: markHex(a.color) })),
    ...(showBestArrow && bestUci ? [{ from: bestUci.slice(0, 2), to: bestUci.slice(2, 4), hex: "#1a7f37" }] : []),
  ];
  const evalCp = lines[0] ? (lines[0].mate !== undefined ? Math.sign(lines[0].mate) * 1000 : (lines[0].cp ?? 0)) * (game.turn() === "w" ? 1 : -1) : 0;
  const whiteShare = 50 + 50 * (2 / (1 + Math.exp(-evalCp / 300)) - 1);

  const rows = Array.from({ length: 8 }, (_, r) => (flipped ? r : 7 - r));
  const cols = Array.from({ length: 8 }, (_, f) => (flipped ? 7 - f : f));

  const navBtn = (label: string, onPress: () => void) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="min-h-[36px] items-center justify-center rounded-control px-item active:opacity-80"
      style={{ backgroundColor: c.secondary, minWidth: 44 }}
    >
      <Text className="text-[14px] font-semibold" style={{ color: c.secondaryForeground }}>{label}</Text>
    </Pressable>
  );

  return (
    <PushedScreen>
      <StockfishHost />
      {/* Botón ☰ arriba: todo lo demás vive en este desplegable */}
      <View className="flex-row items-center justify-between">
        <Text className="flex-1 text-[13px] text-muted-foreground">{engineStatus}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={menuOpen ? "Cerrar menú" : "Abrir menú"}
          onPress={() => setMenuOpen((v) => !v)}
          className="min-h-[40px] min-w-[48px] items-center justify-center rounded-control active:opacity-80"
          style={{ backgroundColor: menuOpen ? c.primary : c.secondary }}
        >
          <Text className="text-[20px] font-bold" style={{ color: menuOpen ? c.primaryForeground : c.secondaryForeground }}>☰</Text>
        </Pressable>
      </View>
      {notice ? <Text className="mt-item text-[15px] font-semibold">{notice}</Text> : null}

      {menuOpen ? (
        <View className="mt-item gap-item rounded-card bg-card p-inset">
          <View className="flex-row gap-item">
            <ActionButton label="Nueva partida" onPress={() => { newGame(); setMenuOpen(false); }} />
            <ActionButton label={markMode === "flechas" ? "Flechas ✓" : "Flechas"} onPress={() => setMarkMode(markMode === "flechas" ? "mover" : "flechas")} />
            <ActionButton label={markMode === "casillas" ? "Pintar ✓" : "Pintar casillas"} onPress={() => setMarkMode(markMode === "casillas" ? "mover" : "casillas")} />
          </View>
          {markMode !== "mover" ? (
            <>
              <View className="flex-row flex-wrap items-center gap-item">
                <Text className="text-[14px] font-semibold">Color de marca:</Text>
                {MARK_COLORS.map((m) => (
                  <Chip key={m.id} label={m.label} active={markColor === m.id} onPress={() => setMarkColor(m.id)} />
                ))}
              </View>
              <Text className="text-[14px] text-muted-foreground">
                {markMode === "flechas"
                  ? "Toca origen y destino para dibujar la flecha en la jugada que estás viendo; repetirla la borra. Queda en el PGN como [%cal]."
                  : "Toca casillas para pintarlas en la jugada que estás viendo; repetirlas las borra. Quedan en el PGN como [%csl]."}
              </Text>
            </>
          ) : null}
          {curAnn && (curAnn.arrows.length > 0 || curAnn.squares.length > 0) ? (
            <View className="flex-row">
              <ActionButton label="Borrar marcas de esta jugada" onPress={() => setAnnotations((prev) => ({ ...prev, [ply]: { ...prev[ply], arrows: [], squares: [] } }))} />
            </View>
          ) : null}
          <Text className="text-[14px] font-semibold">Análisis Stockfish</Text>
          <View className="flex-row flex-wrap gap-item">
            <Chip label="Centipeones" active={mode === "centipeones"} onPress={() => setMode("centipeones")} />
            <Chip label="Táctico" active={mode === "tactico"} onPress={() => setMode("tactico")} />
            <Chip label="Posicional" active={mode === "posicional"} onPress={() => setMode("posicional")} />
          </View>
          <View className="flex-row flex-wrap items-center gap-item">
            <Text className="text-[14px] font-semibold">Variantes:</Text>
            {[1, 2, 3].map((n) => (
              <Chip key={n} label={String(n)} active={multipv === n} onPress={() => setMultipv(n)} />
            ))}
            <Chip label={autoAnalyze ? "Automático ✓" : "Automático"} active={autoAnalyze} onPress={() => setAutoAnalyze((v) => !v)} />
            <Chip label={showBestArrow ? "Flecha mejor jugada ✓" : "Flecha mejor jugada"} active={showBestArrow} onPress={() => setShowBestArrow((v) => !v)} />
          </View>
          <View className="flex-row gap-item">
            <ActionButton label={analyzing ? "Pensando…" : "Analizar posición"} primary onPress={() => { setEngineOn(true); stopRef.current = false; void analyze(); }} />
            <ActionButton label="Analizar partida" onPress={() => void analyzeGame()} />
            <ActionButton label={engineOn ? "OFF" : "ON"} onPress={toggleEngine} />
          </View>
          <View className="flex-row flex-wrap items-center gap-item">
            <Text className="text-[14px] font-semibold">Notación:</Text>
            {NOTATIONS.map((n) => (
              <Chip key={n.id} label={n.label} active={notation === n.id} onPress={() => setNotation(n.id)} />
            ))}
          </View>
          <View className="flex-row flex-wrap items-center gap-item">
            <Text className="text-[14px] font-semibold">Piezas:</Text>
            {PIECE_STYLES.map((s) => (
              <Chip key={s.id} label={s.label} active={pieceStyle === s.id} onPress={() => setPieceStyle(s.id)} />
            ))}
          </View>
          <View className="flex-row flex-wrap items-center gap-item">
            <Text className="text-[14px] font-semibold">Tablero:</Text>
            {BOARD_THEMES.map((t) => (
              <Chip key={t.id} label={t.label} active={boardTheme === t.id} onPress={() => setBoardTheme(t.id)} />
            ))}
            <Chip label="Personalizado" active={boardTheme === "personalizado"} onPress={() => setBoardTheme("personalizado")} />
          </View>
          <View className="flex-row flex-wrap items-center gap-item">
            <Text className="text-[14px] font-semibold">Color piezas:</Text>
            {PIECE_COLORS.map((pc) => (
              <Chip key={pc.id} label={pc.label} active={pieceColors === pc.id} onPress={() => setPieceColors(pc.id)} />
            ))}
            <Chip label="Personalizado" active={pieceColors === "personalizado"} onPress={() => setPieceColors("personalizado")} />
          </View>
          <Text className="text-[14px] font-semibold">Paleta de colores</Text>
          <ColorPicker label="Piezas blancas" value={customWhite} onChange={(hex) => { setCustomWhite(hex); setPieceColors("personalizado"); }} />
          <ColorPicker label="Piezas negras" value={customBlack} onChange={(hex) => { setCustomBlack(hex); setPieceColors("personalizado"); }} />
          <ColorPicker label="Casillas claras" value={customLight} onChange={(hex) => { setCustomLight(hex); setBoardTheme("personalizado"); }} />
          <ColorPicker label="Casillas oscuras" value={customDark} onChange={(hex) => { setCustomDark(hex); setBoardTheme("personalizado"); }} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <Text className="text-[12px] text-muted-foreground">FEN: {fen}</Text>
          </ScrollView>
          <Source>
            Motor Stockfish (GPL-3.0) en WebAssembly: analiza en tu dispositivo, sin enviar la partida a ningún servidor. Se comprueba si hay versión nueva y se
            actualiza solo; sin conexión usa la última guardada. Reglas con chess.js (BSD). Piezas cburnett (Colin M.L. Burnett, GFDL/BSD/GPL), Mérida (Armando Hernandez Marroquin, GFDL), Alpha y Pirouetti, vía lichess.
          </Source>
        </View>
      ) : null}

      {/* Variantes del módulo, encima del tablero */}
      <View className="mt-item gap-item rounded-card bg-card p-inset">
        <View className="flex-row items-center justify-between">
          <Text className="text-[15px] font-bold">{evalText(lines[0], game.turn())}</Text>
          <Text className="text-[13px] text-muted-foreground">{game.turn() === "w" ? "Mueven blancas" : "Mueven negras"}</Text>
        </View>
        {lines.length === 0 ? (
          <Text className="text-[15px] text-muted-foreground">{"Sin análisis todavía: abre el menú ☰ y pulsa «Analizar posición»."}</Text>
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
              <Text key={note} className="text-[15px] leading-[21px]">· {note}</Text>
            ))
          : null}
      </View>

      {gameReport.length > 0 ? (
        <>
          <SectionTitle>Informe de la partida</SectionTitle>
          <View className="gap-inline rounded-card bg-card p-inset">
            {gameReport.map((row, i) => (
              <Text key={i} className="text-[14px] leading-[20px]">{row}</Text>
            ))}
          </View>
        </>
      ) : null}

      {/* Tablero con barra de evaluación vertical al lado */}
      <View className="mt-item flex-row items-start justify-center gap-item">
        <View
          accessibilityLabel={`Evaluación ${evalText(lines[0], game.turn())}`}
          style={{
            width: 18,
            height: boardSize,
            borderRadius: 9,
            overflow: "hidden",
            backgroundColor: "#222222",
            justifyContent: flipped ? "flex-start" : "flex-end",
          }}
        >
          <View style={{ width: "100%", height: `${whiteShare}%`, backgroundColor: "#f5f5f5" }} />
        </View>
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
                const sqMark = curAnn?.squares.find((x) => x.sq === name);
                return (
                  <Pressable
                    key={name}
                    accessibilityLabel={`Casilla ${name}${cell ? `, ${cell.color === "w" ? "blanca" : "negra"} ${cell.type}` : ""}`}
                    onPress={() => onSquare(name)}
                    style={{
                      width: sq,
                      height: sq,
                      backgroundColor: isSelected ? "#f6c453" : sqMark ? markHex(sqMark.color) : isLast ? (isLight ? "#f7ec8b" : "#dcc94e") : isLight ? theme.light : theme.dark,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {file === cols[0] ? (
                      <Text style={{ position: "absolute", top: 2, left: 3, fontSize: 10, fontWeight: "700", color: isLight ? theme.dark : theme.light }}>{rank + 1}</Text>
                    ) : null}
                    {rank === rows[7] ? (
                      <Text style={{ position: "absolute", bottom: 1, right: 3, fontSize: 10, fontWeight: "700", color: isLight ? theme.dark : theme.light }}>{FILES[file]}</Text>
                    ) : null}
                    {isTarget && !cell ? (
                      <View style={{ width: sq * 0.28, height: sq * 0.28, borderRadius: sq, backgroundColor: "rgba(20,60,20,0.35)" }} />
                    ) : null}
                    {cell ? (
                      <SvgXml xml={tintPiece(pieceSet[`${cell.color}${cell.type.toUpperCase()}`] ?? "", cell.color, piecePalette.white, piecePalette.black)} width={sq * 0.92} height={sq * 0.92} />
                    ) : null}
                    {isTarget && cell ? (
                      <View style={{ position: "absolute", width: sq * 0.92, height: sq * 0.92, borderRadius: sq, borderWidth: 3, borderColor: "rgba(20,60,20,0.45)" }} />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          ))}
          <View pointerEvents="none" style={{ position: "absolute", inset: 0 }}>
            <Svg width={boardSize} height={boardSize}>
              <Defs>
                {[...MARK_COLORS.map((m) => m.hex), "#1a7f37"].map((color) => (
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
                  <Line key={i} x1={fx} y1={fy} x2={tx - (dx / len) * shrink} y2={ty - (dy / len) * shrink} stroke={a.hex} strokeWidth={sq * 0.14} strokeLinecap="round" opacity={0.75} markerEnd={`url(#ah-${a.hex.slice(1)})`} />
                );
              })}
            </Svg>
          </View>
        </View>
      </View>

      {/* Navegación pequeña justo debajo del tablero, con Girar y Deshacer */}
      <View className="mt-item flex-row flex-wrap items-center justify-center gap-inline">
        {navBtn("⏮", () => gotoPly(0))}
        {navBtn("◀", () => gotoPly(ply - 1))}
        <Text className="text-[14px] font-semibold">{ply}/{history.length}</Text>
        {navBtn("▶", () => gotoPly(ply + 1))}
        {navBtn("⏭", () => gotoPly(history.length))}
        {navBtn("Girar", () => setFlipped((f) => !f))}
        {navBtn("Deshacer", () => {
          movesRef.current = movesRef.current.slice(0, -1);
          gotoPly(movesRef.current.length);
        })}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={engineOn ? "Parar módulo (OFF)" : "Arrancar módulo (ON)"}
          onPress={toggleEngine}
          className="min-h-[36px] items-center justify-center rounded-control px-item active:opacity-80"
          style={{ backgroundColor: engineOn ? "#b3261e" : "#1a7f37", minWidth: 52 }}
        >
          <Text className="text-[14px] font-bold" style={{ color: "#ffffff" }}>{engineOn ? "OFF" : "ON"}</Text>
        </Pressable>
      </View>
      {ply < history.length ? (
        <Text className="mt-item text-center text-[13px] text-muted-foreground">
          Viendo una posición anterior: si mueves una pieza, la partida sigue desde ahí y se sustituye el resto.
        </Text>
      ) : null}

      {/* Tiempos debajo de la navegación */}
      <View className="mt-inset gap-item rounded-card bg-card p-inset">
        <View className="flex-row flex-wrap items-center gap-item">
          <Text className="text-[14px] font-semibold">Tiempo total:</Text>
          <TextInput value={totalTime} onChangeText={setTotalTime} placeholder="90+30" placeholderTextColor={c.mutedForeground} accessibilityLabel="Tiempo total de la partida" className="min-h-[40px] min-w-[110px] rounded-control bg-secondary px-item text-[14px]" style={{ color: c.foreground }} />
        </View>
        <View className="flex-row flex-wrap items-center gap-item">
          <Text className="text-[14px] font-semibold">Jugada {ply} · le quedaba:</Text>
          <TextInput value={clkInput} onChangeText={setClkInput} placeholder="1:25:30" placeholderTextColor={c.mutedForeground} accessibilityLabel="Tiempo restante en esta jugada" className="min-h-[40px] min-w-[100px] rounded-control bg-secondary px-item text-[14px]" style={{ color: c.foreground }} />
          <Text className="text-[14px] font-semibold">tardó:</Text>
          <TextInput value={emtInput} onChangeText={setEmtInput} placeholder="2:15" placeholderTextColor={c.mutedForeground} accessibilityLabel="Tiempo empleado en esta jugada" className="min-h-[40px] min-w-[90px] rounded-control bg-secondary px-item text-[14px]" style={{ color: c.foreground }} />
          <Chip
            label="Anotar tiempo"
            onPress={() => {
              if (ply === 0) { setNotice("Avanza a una jugada para anotar su tiempo."); return; }
              setAnnotations((prev) => ({ ...prev, [ply]: { ...prev[ply], arrows: prev[ply]?.arrows ?? [], squares: prev[ply]?.squares ?? [], clk: fmtTimeInput(clkInput), emt: fmtTimeInput(emtInput) } }));
              setNotice(`Tiempo anotado en la jugada ${ply}.`);
            }}
          />
        </View>
        {curAnn?.clk || curAnn?.emt ? (
          <Text className="text-[14px] text-muted-foreground">
            En esta jugada: {curAnn.clk ? `le quedaba ${curAnn.clk}` : ""}{curAnn.clk && curAnn.emt ? " · " : ""}{curAnn.emt ? `tardó ${curAnn.emt}` : ""}
          </Text>
        ) : null}
      </View>

      {/* Jugadas y PGN, debajo de todo */}
      <SectionTitle>Partida y PGN</SectionTitle>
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
                {i % 2 === 0 ? `${i / 2 + 1}. ` : ""}{convertSan(m.san, notation)}{annotations[i + 1]?.clk ? ` ⏱${annotations[i + 1].clk}` : ""}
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
                      setAnnotations(parseAnnotations(entry.pgn));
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
    </PushedScreen>
  );
}
