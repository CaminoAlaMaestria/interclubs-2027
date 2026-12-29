// Everything here comes from the FACV's published information for the Interclubs 2027
// (Circulares 34/2026 and 36/2026, the team update of 26-12-2026 and the force orders). Nothing is invented:
// what the federation has not published yet is shown as pending, with the date it is due.

export const SEASON = 2027;
export const CLUB = "Club Ajedrez La Primitiva Xàtiva";

export const links = {
  facvInfo: "https://www.facv.org/toda-la-informacion-del-interclubs-2027",
  bases: "https://www.facv.org/circular-36-2025-bases-del-campeonato-interclubs-2027",
  ordenFuerzas: "https://www.facv.org/appwebfacv/public/staff/clubes/orden_fuerzas.php",
  categorias: "https://www.facv.org/wp-content/uploads/2026/11/2027-interclubs-categorias.pdf",
  actualizacionEquipos: "https://www.facv.org/interclubs-2027-actualizacion-de-equipos-por-categoria-renuncias-y-repescas",
  estructura: "https://www.facv.org/wp-content/uploads/2020/12/2026-estructura-ascensos-descensos.pdf",
  sedesAdaptadas: "https://www.facv.org/solicitud-de-sedes-adaptadas",
  dispositivos: "https://www.facv.org/2018/2018-circular-22.pdf",
  noticias: "https://www.ajedrezvalenciano.com/search/label/interclubs2027",
  fide: "https://ratings.fide.com/",
  rankingFacv: "https://www.facv.org/ranking-facv",
  chessStalker: "https://chessstalker.com/",
  facvPrivacidad: "https://www.facv.org/privacidad",
} as const;

/** Local calendar date at noon, so a time zone never moves it to another day. */
function day(y: number, m: number, d: number): Date {
  return new Date(y, m - 1, d, 12);
}

export type Round = { number: number; date: Date };

/** Circular 36/2026: starts 9 January, all matches at 17:00. */
export const START_TIME = "17:00";
export const rounds: Round[] = [
  day(2027, 1, 9),
  day(2027, 1, 16),
  day(2027, 1, 23),
  day(2027, 1, 30),
  day(2027, 2, 6),
  day(2027, 2, 13),
  day(2027, 2, 20),
  day(2027, 2, 27),
  day(2027, 3, 13),
  day(2027, 3, 20),
  day(2027, 4, 3),
].map((date, i) => ({ number: i + 1, date }));

export type KeyDate = { date: Date; label: string };

/** Circular 34/2026, calendar of deadlines. */
export const keyDates: KeyDate[] = [
  { date: day(2026, 12, 26), label: "Fin de inscripción de equipos y pago de fianzas" },
  { date: day(2026, 12, 28), label: "Publicación de los grupos" },
  { date: day(2027, 1, 4), label: "Calendario de competición. Límite para órdenes de fuerza y direcciones de sedes" },
  { date: day(2027, 1, 5), label: "Publicación de los órdenes de fuerza" },
  { date: day(2027, 1, 9), label: "Ronda 1" },
  { date: day(2027, 1, 30), label: "Límite de pago de licencias de deportistas" },
  { date: day(2027, 4, 3), label: "Última ronda" },
  { date: day(2027, 4, 24), label: "Promoción de ascenso de Primera Autonómica" },
];

export const GROUPS_DATE = day(2026, 12, 28);
export const CALENDAR_DATE = day(2027, 1, 4);
export const ORDERS_DATE = day(2027, 1, 5);

export type Article = { date: string; title: string; url: string; source: "FACV" | "Ajedrez Valenciano" };

/** The FACV's competition diary and ajedrezvalenciano.com's interclubs2027 label, as of 29-12-2026. */
export const articles: Article[] = [
  {
    date: "2026-12-26",
    title: "Interclubs 2027: actualización de equipos por categoría, renuncias y repescas",
    url: links.actualizacionEquipos,
    source: "FACV",
  },
  {
    date: "2026-12-18",
    title: "El Interclubs 2027 arranca el 9 de enero y prepara su gran reforma para 2028",
    url: "https://www.ajedrezvalenciano.com/2026/12/el-interclubs-2027-arranca-el-9-de.html",
    source: "Ajedrez Valenciano",
  },
  { date: "2026-12-17", title: "Circular 36/2026: bases del Campeonato Interclubs 2027", url: links.bases, source: "FACV" },
  {
    date: "2026-12-08",
    title: "Sorteo público del calendario de División de Honor",
    url: "https://www.facv.org/interclubs-2027-sorteo-publico-del-calendario-de-division-de-honor",
    source: "FACV",
  },
  {
    date: "2026-11-21",
    title: "La FACV pone en marcha los preparativos del Interclubs 2027",
    url: "https://www.ajedrezvalenciano.com/2026/11/la-facv-pone-en-marcha-los-preparativos.html",
    source: "Ajedrez Valenciano",
  },
  {
    date: "2026-11-20",
    title: "Distribución provisional de equipos por categoría",
    url: "https://www.facv.org/interclubs-2027-distribucion-provisional-de-equipos-por-categoria",
    source: "FACV",
  },
  {
    date: "2026-11-20",
    title: "Circular 34/2026: inicio del Interclubs, inscripciones y fianzas",
    url: "https://www.facv.org/circular-34-2026-inicio-interclubs-inscripciones-y-fianzas",
    source: "FACV",
  },
  {
    date: "2026-11-20",
    title: "Circular 33/2026: licencias de deportistas y clubes 2027",
    url: "https://www.facv.org/circular-33-2026-licencias-de-deportistas-y-clubes-2027-2",
    source: "FACV",
  },
];

export type Team = { name: string; category?: string };

/**
 * The club's seven teams this season, A to G. A-D carry the names in the FACV's force orders
 * (the B is Solscabell this year). Categories: A in Segunda Autonómica and B in Primera
 * Provincial, as in the FACV's distribution of 26-12-2026; C in Segunda Provincial, confirmed
 * by Rafa on 29-12-2026 (Segunda Provincial is not in that distribution). D-G have no published
 * category yet, and it is still to confirm which of the seven play Promoción, so they show as
 * pending. The FACV had not published the group composition or each team's rivals by
 * 29-12-2026, although groups were due on 28-12 and the calendar is due on 4-01-2027.
 */
export const teams: Team[] = [
  { name: "Recreativos Saetabis - Primitiva Xàtiva A", category: "Segunda Autonómica" },
  { name: "Solscabell - Primitiva Xàtiva B", category: "Primera Provincial" },
  { name: "Nacherfix - Primitiva Xàtiva C", category: "Segunda Provincial" },
  { name: "Primitiva Xàtiva D" },
  { name: "Primitiva Xàtiva E" },
  { name: "Primitiva Xàtiva F" },
  { name: "Primitiva Xàtiva G" },
];

export type Category = { name: string; groups: string[]; boards: string; up: string; down: string };

/** Structure from the FACV's Interclubs 2027 page and Circular 36/2026. */
export const categories: Category[] = [
  {
    name: "División de Honor",
    groups: ["Grupo único"],
    boards: "8 tableros",
    up: "Máxima categoría",
    down: "Descienden los tres últimos",
  },
  {
    name: "Primera Autonómica",
    groups: ["Norte", "Sur"],
    boards: "8 tableros",
    up: "Asciende el primero de cada grupo. Los segundos juegan la promoción el 24 de abril",
    down: "Descienden los tres últimos de cada grupo",
  },
  {
    name: "Segunda Autonómica",
    groups: ["Norte", "Centro", "Sur"],
    boards: "8 tableros",
    up: "Ascienden los dos primeros de cada grupo",
    down: "Descienden los tres últimos de cada grupo",
  },
  {
    name: "Primera Provincial",
    groups: ["Val-Cas", "Norte", "Centro", "Sur", "Alicante"],
    boards: "8 tableros",
    up: "Asciende el primero de cada grupo y los dos mejores segundos. En Alicante, los tres primeros",
    down: "Descienden los tres últimos de cada grupo",
  },
  {
    name: "Segunda Provincial",
    groups: ["Sur 1", "Sur 2", "Centro 1", "Centro 2", "Alicante 1", "Alicante 2", "Norte", "Castellón"],
    boards: "8 tableros, y grupos de 4 tableros",
    up: "Se publicará al cerrarse los grupos",
    down: "Se publicará al cerrarse los grupos",
  },
  {
    name: "Promoción",
    groups: [],
    boards: "4 jugadores: cuatro sub-16, o tres sub-16 y un mayor de 16",
    up: "Orden de fuerza y bases propias. No cuenta para el ELO FIDE",
    down: "Sin descensos",
  },
];

export type Scoring = { points: string; label: string };

export const scoring8: Scoring[] = [
  { points: "2", label: "Encuentro ganado" },
  { points: "1", label: "Encuentro empatado" },
  { points: "0", label: "Encuentro perdido" },
  { points: "−1", label: "Incomparecencia del equipo" },
];
export const tiebreaks8 = [
  "Puntos de tablero",
  "Resultado particular por puntos de encuentro",
  "FIDE Sonneborn-Berger",
  "Sorteo",
];
export const tiebreaks4 = [
  "Puntos de encuentro (2, 1, 0)",
  "Resultado particular por puntos de encuentro",
  "FIDE Sonneborn-Berger",
  "Sorteo",
];

export type Rule = { title: string; body: string };

/**
 * Árbitro principal del Interclubs 2027: a 29-12-2026 la FACV aún no ha publicado
 * la designación (ni en la página del Interclubs 2027, ni en las Circulares
 * 33, 34 y 36/2026, ni en la página de arbitraje). No se pone el de 2026.
 */
export const mainArbiter: { name: string | null; note: string } = {
  name: null,
  note: "Pendiente de confirmar: la FACV aún no ha publicado quién es el árbitro principal de 2027. En cuanto lo designe, saldrá aquí.",
};

/** Circular 36/2026, the points an arbiter or captain needs on match day. */
export const matchRules: Rule[] = [
  { title: "Hora de inicio", body: "17:00 en todas las categorías." },
  {
    title: "Retraso a las 17:30",
    body: "Sólo si esa mañana hay competición por edades o interuniversitaria con jugadores afectados. Hay que avisar al rival y a la FACV con 48 horas, y la FACV debe autorizarlo.",
  },
  { title: "Ritmo de juego", body: "90 minutos más 30 segundos por jugada." },
  { title: "Tolerancia", body: "30 minutos." },
  {
    title: "Planillas y acta",
    body: "Es obligatorio anotar las jugadas, firmar la planilla con el resultado, y rellenar y firmar el acta del encuentro.",
  },
];

export const resultRules: Rule[] = [
  {
    title: "Quién comunica",
    body: "El equipo local envía al grupo de WhatsApp del árbitro principal una foto del acta antes de empezar y otra del acta definitiva, firmada por los dos capitanes.",
  },
  {
    title: "Plazo",
    body: "Antes de las 22:00. Si queda alguna partida en juego, justo al terminar y siempre dentro del mismo día.",
  },
  {
    title: "Si no se comunica",
    body: "Sin justificación, el equipo infractor pierde un punto en la clasificación general.",
  },
];

export const phoneRules: Rule[] = [
  {
    title: "Capitanes",
    body: "Pueden tener un móvil en silencio para hablar con jugadores que aún no han llegado. Si suena durante la partida, el capitán pierde la suya.",
  },
  {
    title: "Jugadores",
    body: "Por profesión o fuerza mayor pueden pedir a los capitanes tenerlo encendido. La petición y la autorización se anotan en el acta antes de empezar.",
  },
  { title: "Sala de juego", body: "No se puede comer, ni tener bebidas sin tapón." },
];

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const SHORT = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const WEEKDAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export function longDate(d: Date): string {
  return `${d.getDate()} de ${MONTHS[d.getMonth()]}`;
}
export function shortDate(d: Date): string {
  return `${d.getDate()} ${SHORT[d.getMonth()]}`;
}
export function weekdayDate(d: Date): string {
  return `${WEEKDAYS[d.getDay()]} ${longDate(d)}`;
}
/** "2026-12-17" → "17 dic 2026". */
export function isoToShort(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${SHORT[(m ?? 1) - 1]} ${y}`;
}

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** Whole days from `now` to `date`; 0 on the day itself, negative once it has passed. */
export function daysUntil(date: Date, now: Date): number {
  return Math.round((startOfDay(date) - startOfDay(now)) / 86_400_000);
}

/** The round being played today or the next one to come; undefined once the season is over. */
export function nextRound(now: Date): Round | undefined {
  return rounds.find((r) => daysUntil(r.date, now) >= 0);
}

export function countdownLabel(days: number): string {
  if (days === 0) return "Se juega hoy";
  if (days === 1) return "Se juega mañana";
  return `Faltan ${days} días`;
}

export function isPublished(date: Date, now: Date): boolean {
  return daysUntil(date, now) <= 0;
}
