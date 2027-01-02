// Everything here comes from the FACV's published information for the Interclubs 2027
// (Circulares 34/2026, 36/2026, 37/2026 de Promoción and 1/2027 de Segunda Provincial, the team update of 26-12-2026 and the force orders). Nothing is invented:
// what the federation has not published yet is shown as pending, with the date it is due.

export const SEASON = 2027;
export const CLUB = "Club Ajedrez La Primitiva Xàtiva";

export const links = {
  facvInfo: "https://www.facv.org/toda-la-informacion-del-interclubs-2027",
  bases: "https://www.facv.org/circular-36-2025-bases-del-campeonato-interclubs-2027",
  ordenFuerzas: "https://www.facv.org/appwebfacv/public/staff/clubes/orden_fuerzas.php",
  categorias: "https://www.facv.org/wp-content/uploads/2026/11/2027-interclubs-categorias.pdf",
  actualizacionEquipos: "https://www.facv.org/interclubs-2027-actualizacion-de-equipos-por-categoria-renuncias-y-repescas",
  grupos: "https://www.facv.org/appwebfacv/public/staff/interclubs/grupos_web.php?id=2015",
  estructura: "https://www.facv.org/wp-content/uploads/2020/12/2026-estructura-ascensos-descensos.pdf",
  sedesAdaptadas: "https://www.facv.org/solicitud-de-sedes-adaptadas",
  dispositivos: "https://www.facv.org/2018/2018-circular-22.pdf",
  noticias: "https://www.ajedrezvalenciano.com/search/label/interclubs2027",
  fide: "https://ratings.fide.com/",
  rankingFacv: "https://www.facv.org/ranking-facv",
  chessStalker: "https://chessstalker.com/",
  facvPrivacidad: "https://www.facv.org/privacidad",
  reunionCapitanes: "https://www.facv.org/reunion-online-con-capitanes-y-delegados-de-equipos-del-interclubs-2027",
  ofertaArbitraje: "https://www.facv.org/oferta-de-arbitraje-para-el-interclubs-2027",
  basesPromocion: "https://www.facv.org/circular-37-2025-bases-del-campeonato-por-equipos-promocion-2027",
  ascensosSegunda: "https://www.facv.org/circular-1-2027-ascensos-y-descensos-de-segunda-provincial-del-campeonato-interclubs-2027",
  reglamento2027: "https://www.facv.org/publicado-el-nuevo-reglamento-general-de-competiciones-2027",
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
  { date: day(2027, 1, 2), label: "Reunión online con capitanes y delegados, 18:00" },
  { date: day(2027, 1, 4), label: "Calendario de competición. Límite para órdenes de fuerza y direcciones de sedes" },
  { date: day(2027, 1, 5), label: "Publicación de los órdenes de fuerza" },
  { date: day(2027, 1, 9), label: "Ronda 1" },
  { date: day(2027, 1, 30), label: "Límite de pago de licencias de deportistas" },
  { date: day(2027, 4, 3), label: "Última ronda" },
  { date: day(2027, 4, 17), label: "Promociones de Segunda Provincial, 17:00" },
  { date: day(2027, 4, 24), label: "Promociones de Segunda Provincial, 17:00. Promoción de ascenso de Primera Autonómica" },
];

export const GROUPS_DATE = day(2026, 12, 28);
export const CALENDAR_DATE = day(2027, 1, 4);
export const ORDERS_DATE = day(2027, 1, 5);
/** FACV republished the groups 30-12-2026 (315 teams); definitive from 16:00 Europe/Madrid. */
export const GROUPS_DEFINITIVE_FROM = new Date("2026-12-30T16:00:00+01:00");
export function groupsDefinitive(now: Date = new Date()): boolean {
  return now >= GROUPS_DEFINITIVE_FROM;
}
export function groupsStatus(now: Date = new Date()): string {
  return groupsDefinitive(now)
    ? "Grupos definitivos FACV (republicados el 30 de diciembre de 2026, 315 equipos)"
    : "Grupos republicados por la FACV el 30 de diciembre de 2026 (315 equipos), definitivos desde las 16:00";
}

export type NovedadFacv = { title: string; detail: string; url: string };

/**
 * Lo último de la FACV, destacado en la portada a petición de Rafa
 * («los cambios los deberíamos poner más visibles en la app»).
 * Solo hechos publicados: los cambios concretos del Reglamento General 2027
 * vienen extraídos por F de la publicación oficial de la FACV.
 */
export const novedadesFacv: NovedadFacv[] = [
  {
    title: "Circular 1/2027",
    detail: "Ascensos y descensos de Segunda Provincial (equipos C y D). Promociones el 17 y el 24 de abril a las 17:00.",
    url: links.ascensosSegunda,
  },
  {
    title: "Reglamento General 2027: cambios",
    detail:
      "Art. 47: en el orden de fuerza, un equipo con más tableros precede a otro de la misma categoría. " +
      "Arts. 13 y 66: el material debe estar listo a la hora de inicio; si no, se descuenta del reloj del equipo local, y a los 30 minutos se pierden las partidas no empezadas. " +
      "Art. 76: incomparecencia injustificada o dos justificadas: retirada del equipo, pérdida de la fianza y descenso sin repesca. " +
      "Streaming: hay que comunicarlo a la FACV, con autorización de los capitanes y sin análisis directo.",
    url: links.reglamento2027,
  },
];

export type Article = { date: string; title: string; url: string; source: "FACV" | "Ajedrez Valenciano" };

/** The FACV's competition diary and ajedrezvalenciano.com's interclubs2027 label, as of 01-01-2027. */
export const articles: Article[] = [
  {
    date: "2027-01-01",
    title: "Circular 1/2027: ascensos y descensos de Segunda Provincial (C y D; promociones 17 y 24 de abril)",
    url: links.ascensosSegunda,
    source: "FACV",
  },
  {
    date: "2026-12-31",
    title: "Circular 37/2026: bases de Promoción 2027 (E, F y G a las 17:00, ascienden 2 en Valencia Sur)",
    url: links.basesPromocion,
    source: "FACV",
  },
  {
    date: "2026-12-30",
    title: "Interclubs 2027: grupos republicados (315 equipos), definitivos desde las 16:00",
    url: links.grupos,
    source: "FACV",
  },
  {
    date: "2026-12-30",
    title: "Reunión online con capitanes y delegados el 2 de enero a las 18:00",
    url: links.reunionCapitanes,
    source: "FACV",
  },
  {
    date: "2026-12-30",
    title: "Oferta de arbitraje: 2 plazas de árbitro adjunto, candidaturas hasta el 2 de enero",
    url: links.ofertaArbitraje,
    source: "FACV",
  },
  {
    date: "2026-12-29",
    title: "Interclubs 2027: grupos provisionales (313 equipos, 33 grupos)",
    url: links.grupos,
    source: "FACV",
  },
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

export type Team = { name: string; category: string; group: string; rivals: string[] };

/**
 * The club's seven teams this season, A to G, with the FACV's groups published 29-12-2026
 * (republished 30-12-2026 with 315 teams, definitive from 16:00 that day; our A-G groups and rivals unchanged). E, F and G
 * all play Promoción in the same group, so they also play each other; G carries the
 * Lacolada Crespins name. Rivals are the other teams in each group.
 */
export const teams: Team[] = [
  {
    name: "Recreativos Saetabis - Primitiva Xàtiva A",
    category: "Segunda Autonómica",
    group: "Segunda Autonómica Centro",
    rivals: [
      "Albal A",
      "Alberic A",
      "Basilio C",
      "Beniganim A",
      "Benimodo A",
      "Burjassot 80 Aniversario B",
      "Enguerino Bañó Orbezo A",
      "Fomento de Gandía A",
      "Motilla Alzira A",
      "Ribera Baixa - L'Agricultura B",
      "Xeraco Inplasva B",
    ],
  },
  {
    name: "Solscabell - Primitiva Xàtiva B",
    category: "Primera Provincial",
    group: "Primera Provincial Val. Sur",
    rivals: [
      "Alfil Castellonense A",
      "Algemesí A",
      "Els Voltors A",
      "Enroc Castelló de Rugat A",
      "Fomento de Gandía B",
      "L'Olleria A",
      "Manuel \"Eduardo Pérez\" A",
      "Motilla Alzira B",
      "Ribera Baixa - L'Agricultura C",
      "Sueca B",
      "Xeraco C",
    ],
  },
  {
    name: "Nacherfix - Primitiva Xàtiva C",
    category: "Segunda Provincial",
    group: "Segunda Provincial 8T Valencia Sur 2",
    rivals: [
      "Beniganim B",
      "Capablanca Cullera A",
      "Chesschool Carcaixent C",
      "Enguerino Veterinaria El Caroig B",
      "Escacs Xàtiva: la Ruta dels Borja B",
      "Fomento de Gandía C",
      "Manuel \"Eduardo Pérez\" B",
      "Xeraco D",
    ],
  },
  {
    name: "Primitiva Xàtiva D",
    category: "Segunda Provincial",
    group: "Segunda Provincial 4T Valencia Sur",
    rivals: [
      "Algemesí B",
      "Ayora A",
      "Benetússer B",
      "Els Voltors B",
      "La Canal A",
      "Massanassa D",
      "Motilla Alzira C",
      "Oliva B",
    ],
  },
  {
    name: "Primitiva Xàtiva E",
    category: "Promoción",
    group: "Promoción Valencia Sur",
    rivals: [
      "Alfil Castellonense B",
      "Beniganim C",
      "Chesschool Carcaixent D",
      "Chesschool Carcaixent E",
      "La Canal Promoción B",
      "Motilla Alzira D",
      "Oliva C",
      "Primitiva Xàtiva F",
      "Lacolada Crespins - Primitiva Xàtiva G",
    ],
  },
  {
    name: "Primitiva Xàtiva F",
    category: "Promoción",
    group: "Promoción Valencia Sur",
    rivals: [
      "Alfil Castellonense B",
      "Beniganim C",
      "Chesschool Carcaixent D",
      "Chesschool Carcaixent E",
      "La Canal Promoción B",
      "Motilla Alzira D",
      "Oliva C",
      "Primitiva Xàtiva E",
      "Lacolada Crespins - Primitiva Xàtiva G",
    ],
  },
  {
    name: "Lacolada Crespins - Primitiva Xàtiva G",
    category: "Promoción",
    group: "Promoción Valencia Sur",
    rivals: [
      "Alfil Castellonense B",
      "Beniganim C",
      "Chesschool Carcaixent D",
      "Chesschool Carcaixent E",
      "La Canal Promoción B",
      "Motilla Alzira D",
      "Oliva C",
      "Primitiva Xàtiva E",
      "Primitiva Xàtiva F",
    ],
  },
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
    groups: ["8 tableros", "4 tableros"],
    boards: "130 equipos en 15 grupos, de 8 y de 4 tableros. El C juega en Valencia Sur 2 (8T) y el D en Valencia Sur (4T)",
    up: "15 ascensos a Primera Provincial (11 en Valencia). Promociones el 17 y el 24 de abril a las 17:00 (Circular 1/2027)",
    down: "49 descensos a Tercera Provincial (36 en Valencia) (Circular 1/2027)",
  },
  {
    name: "Promoción",
    groups: ["Valencia Sur"],
    boards: "4 tableros, inicio 17:00 (16:30 si el sábado por la mañana hay competición provincial/autonómica), 9 rondas en sistema liga. Cuatro sub-16, o tres sub-16 y un mayor de 16",
    up: "Ascienden 2 a Segunda Provincial en Valencia Sur (Circular 37/2026). Orden de fuerza y bases propias. No cuenta para el ELO FIDE",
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
  note: "Pendiente de confirmar: la FACV aún no ha publicado quién es el árbitro principal de 2027 (1 de enero). Solo ha sacado oferta de 2 plazas de árbitro adjunto, candidaturas hasta el 2 de enero a las 23:59; la Circular de Promoción tampoco nombra a su árbitro. En cuanto lo designe, saldrá aquí.",
};

/** Circular 36/2026, the points an arbiter or captain needs on match day. */
export const matchRules: Rule[] = [
  { title: "Hora de inicio", body: "17:00 en todas las categorías, también Promoción (equipos E, F y G). Excepción: 16:30 si el sábado por la mañana hay competición provincial/autonómica, según la Circular 37/2026." },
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
