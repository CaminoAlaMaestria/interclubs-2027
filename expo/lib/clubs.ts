// Teams per category from the FACV's distribution updated 26-12-2026 (renuncias y repescas applied)
// for the four categories it covers; the definitive groups of 29-12-2026 are in interclubs.ts,
// and which club each team belongs to, so a team can be shown with its club's crest.

export type CategoryTeams = { category: string; teams: string[] };

export const categoryTeams: CategoryTeams[] = [
  {
    category: "División de Honor",
    teams: [
      "Andreu Paterna",
      "Camp de Morvedre",
      "EVA Manises",
      "CHE Gambito Benimaclet",
      "La Vila Marcelux",
      "Mislata SAB Asesores Inforchess.com",
      "Monteolivete",
      "Ribera Baixa L'Agricultura",
      "Silla Integrants Col·lectius",
      "Sueca",
      "Vila-real",
      "Xeraco",
    ],
  },
  {
    category: "Primera Autonómica",
    teams: [
      "Alaquàs",
      "Alcoy",
      "Alfaz del Pi",
      "Alonis",
      "Andreu Paterna B",
      "ASSSA Enric Valor",
      "Ateneo Elx",
      "Ateneo Marítimo",
      "Basilio",
      "Capablanca Torrevieja",
      "Camp de Morvedre B",
      "Carcaixent",
      "CHE Gambito Benimaclet B",
      "Círculo Mercantil Castellón",
      "Edapa",
      "Escacs Xàtiva: la Ruta dels Borja",
      "La Vila B",
      "Meliana",
      "Mislata SAB Asesores Inforchess.com B",
      "Monteolivete B",
      "Quart",
      "Raspeig",
      "Silla Integrants Col·lectius B",
      "Xàbia",
    ],
  },
  {
    category: "Segunda Autonómica",
    teams: [
      "Albal",
      "Alberic",
      "Ateneo Elx B",
      "Ateneo Marítimo B",
      "Basilio B",
      "ASSSA Enric Valor B",
      "Basilio C",
      "Beniganim",
      "Benimodo",
      "Burjassot",
      "Burjassot B",
      "Calp",
      "Castell de Riba-roja de Túria",
      "Castillo de Marines",
      "Chaturanga - S.C.D. San Blas",
      "CHE Gambito Benimaclet C",
      "Dama Negra",
      "Dama Roja",
      "Drac Negre",
      "Edapa B",
      "Enguerino Bañó Orbezo",
      "Escola Escacs Castelló",
      "Fomento de Gandía",
      "Ibi",
      "Jaque Mate Torrent",
      "Mate de Cox",
      "Motilla Alzira",
      "Mutxamel",
      "Oliva",
      "Rafa Bayarri de Alboraya",
      "Raspeig B",
      "Recreativos Saetabis - Primitiva Xàtiva A",
      "Ribera Baixa - L'Agricultura C",
      "Tabiya Alcoy",
      "Tablero Santapolero",
      "Xeraco Inplasva B",
    ],
  },
  {
    category: "Primera Provincial",
    teams: [
      "Adm. Fincas RG Montserrat",
      "Alborache «El Peón Envenenado»",
      "Alaquàs B",
      "Albal B",
      "Aldaia Educart",
      "Alfaz del Pi B",
      "Alfil Castellonense",
      "Algemesí",
      "Alonis B",
      "Andreu Paterna C",
      "Aspe",
      "ASSSA Enric Valor C",
      "Benetússer",
      "Benifaió",
      "Borriana",
      "Burjassot C",
      "Camp de Morvedre C",
      "Camp de Túria",
      "Camp Morvedre D",
      "Capablanca Torrevieja B",
      "CHE Gambito Benimaclet D",
      "Chessngo",
      "Círculo Mercantil Castellón B",
      "Club de Ajedrez Olivereta",
      "Dama Guardamar Esphouses",
      "Dama Negra B",
      "Dama Roja B",
      "Dama Roja C",
      "Solscabell - Primitiva Xàtiva B",
      "EVA Manises B",
      "Els Voltors",
      "Enroc Castelló de Rugat",
      "Escacs Novelda",
      "Escola Castelló B",
      "Fast Carlet",
      "Fomento de Gandía B",
      "L'Olleria",
      "Manuel \"Eduardo Pérez\"",
      "Marines B",
      "Massanassa",
      "Meliana B",
      "Mislata SAB Asesores Inforchess.com C",
      "Monteolivete C",
      "Motilla Alzira B",
      "Mutxamel C",
      "Quart B",
      "Quart C",
      "Ribera Baixa - L'Agricultura B",
      "Ruy López",
      "Silla Integrants Col·lectius C",
      "Sueca B",
      "Torrefiel",
      "Utiel",
      "Utiel B",
      "Vila-real B",
      "Vila-real C",
      "Villena",
      "Xàbia B",
      "Xeraco C",
      "Zugzwang",
    ],
  },
];

/** The club's own crest, for its seven teams whatever their sponsor's name is. */
export const OWN_CREST = "primitiva-xativa";

/** Crest file name → the words that identify that club in a team's name. Only clubs whose crest we have. */
const CREST_WORDS: [crest: string, words: string[]][] = [
  ["primitiva-xativa", ["recreativos saetabis", "solscabell", "nacherfix", "primitiva"]],
  ["escacs-xativa", ["escacs xativa"]],
  ["alaquas", ["alaquas"]],
  ["albal", ["albal"]],
  ["algemesi", ["algemesi"]],
  ["aspe", ["aspe"]],
  ["ateneo-maritimo", ["ateneo maritimo"]],
  ["benetusser", ["benetusser"]],
  ["camp-morvedre", ["camp de morvedre", "camp morvedre"]],
  ["chessngo", ["chessngo"]],
  ["circulo-mercantil", ["circulo mercantil"]],
  ["gambito-benimaclet", ["gambito benimaclet"]],
  ["massanassa", ["massanassa"]],
  ["mislata", ["mislata"]],
  ["monteolivete", ["monteolivete"]],
  ["novelda", ["novelda"]],
  ["quart", ["quart"]],
  ["ribera-baixa", ["ribera baixa"]],
  ["sueca", ["sueca"]],
  ["tabiya-alcoy", ["tabiya"]],
  ["xabia", ["xabia"]],
  // From the result cards the club posted on its old Overblog (2016–2017).
  ["alberic", ["alberic"]],
  ["aldaia", ["aldaia"]],
  ["alzira", ["alzira"]],
  ["basilio", ["basilio"]],
  ["drac-negre", ["drac negre"]],
  ["jaque-mate-torrent", ["jaque mate"]],
  ["manuel", ["manuel"]],
  ["silla", ["silla"]],
  ["torrefiel", ["torrefiel"]],
  ["xeraco", ["xeraco"]],
  // Found 29-12-2026 on each club's official website or social profile; see escudos-nuevos/fuentes-*.txt.
  ["andreu-paterna", ["andreu paterna"]],
  ["eva-manises", ["eva manises"]],
  ["vila-real", ["vila real"]],
  ["alcoy", ["alcoy"]],
  ["alonis", ["alonis"]],
  ["enric-valor", ["enric valor"]],
  ["ateneo-elx", ["ateneo elx"]],
  ["capablanca-torrevieja", ["capablanca torrevieja"]],
  ["carcaixent", ["carcaixent"]],
  ["edapa", ["edapa"]],
  ["meliana", ["meliana"]],
  ["raspeig", ["raspeig"]],
  ["beniganim", ["beniganim"]],
  ["benimodo", ["benimodo"]],
  ["burjassot", ["burjassot"]],
  ["chaturanga", ["chaturanga"]],
  ["dama-negra", ["dama negra"]],
  ["dama-roja", ["dama roja"]],
  ["enguerino", ["enguerino"]],
  ["escola-castello", ["escola escacs castello", "escola castello"]],
  ["ibi", ["ibi"]],
  ["mate-cox", ["mate de cox"]],
  ["mutxamel", ["mutxamel"]],
  ["oliva", ["oliva"]],
  ["tablero-santapolero", ["tablero santapolero"]],
  ["montserrat", ["montserrat"]],
  ["alborache", ["alborache"]],
  ["alfil-castellonense", ["alfil castellonense"]],
  ["borriana", ["borriana"]],
  ["dama-guardamar", ["dama guardamar"]],
  ["fast-carlet", ["fast carlet"]],
  // Aportado por Rafa el 2026-12-29.
  ["fomento-gandia", ["fomento de gandia", "fomento gandia"]],
  // Recortado del cartel que pasó Rafa el 2026-12-29.
  ["els-voltors", ["els voltors", "voltors"]],
  ["olivereta", ["olivereta"]],
  ["utiel", ["utiel"]],
  ["villena", ["villena"]],
  // Recortados el 29-12-2026 de carteles de torneos en facv.org y ajedrezvalenciano.com; ver facv-revisiones.txt.
  ["la-vila", ["la vila"]],
  ["alfaz-del-pi", ["alfaz del pi", "alfas del pi"]],
  ["calp", ["calp"]],
  ["castell-riba-roja", ["castell de riba roja", "castell riba roja"]],
  ["castillo-marines", ["castillo de marines", "marines"]],
  ["benifaio", ["benifaio"]],
  ["l-olleria", ["l olleria", "olleria"]],
  ["ruy-lopez", ["ruy lopez"]],
  // Aportado por Rafa el 2026-12-29 (foto de perfil de Facebook del club).
  ["zugzwang", ["zugzwang"]],
  // Foto de perfil de Instagram del club, encontrada el 29-12-2026.
  ["camp-de-turia", ["camp de turia"]],
  // Recortado del cartel del II IRT sub-1800 Cullera que pasó Rafa el 2026-12-29.
  ["capablanca-cullera", ["capablanca cullera"]],
  // Recortado del cartel del II Circuito Escolar La Canal que pasó Rafa el 2026-12-29.
  ["la-canal", ["la canal"]],
  // Recortado del cartel FACV del Torneo AFADIVAC que pasó Rafa el 2026-12-29.
  ["ayora", ["ayora"]],
  // Club Enroc Castelló de Rugat: no se encontró escudo del club; Rafa pidió el 2026-12-29
  // usar el escudo del pueblo, Castelló de Rugat, con la descripción «Club Enroc Castelló de Rugat».
  ["enroc", ["enroc"]],
  // Club Rafa Bayarri de Alboraya: no se encontró escudo del club; Rafa pidió el 2026-12-29
  // usar el escudo del pueblo, Alboraya, con la descripción «Club Rafa Bayarri de Alboraya».
  ["rafa-bayarri", ["rafa bayarri"]],
];

/** Lower case, no accents, single spaces: "Xàbia B" → "xabia b". */
export function plain(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** The crest of the club a team plays for, or undefined when we do not have that club's crest. */
export function crestOf(team: string): string | undefined {
  const name = ` ${plain(team)} `;
  return CREST_WORDS.find(([, words]) => words.some((w) => name.includes(` ${w} `)))?.[0];
}

const FILLER = new Set(["de", "del", "la", "el", "els", "l", "d", "club", "ajedrez", "escacs", "che", "adm"]);

/** Up to two letters for a club without a crest: "Fomento de Gandía B" → "FG". */
export function initials(team: string): string {
  const words = plain(team)
    .split(" ")
    .filter((w) => w.length > 0);
  // A trailing single letter is the team (B, C, D), not the club.
  if (words.length > 1 && words[words.length - 1]!.length === 1) words.pop();
  const main = words.filter((w) => !FILLER.has(w));
  const use = main.length > 0 ? main : words;
  if (use.length === 1) return use[0]!.slice(0, 2).toUpperCase();
  return (use[0]![0]! + use[1]![0]!).toUpperCase();
}
