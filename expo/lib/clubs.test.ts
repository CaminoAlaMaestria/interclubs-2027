import { describe, expect, test } from "bun:test";

import { categoryTeams, crestOf, initials, OWN_CREST } from "./clubs";

describe("escudos de los clubes", () => {
  test("los equipos del club llevan el escudo de La Primitiva, se llamen como se llamen", () => {
    expect(crestOf("Recreativos Saetabis - Primitiva Xàtiva A")).toBe(OWN_CREST);
    expect(crestOf("Solscabell - Primitiva Xàtiva B")).toBe(OWN_CREST);
    expect(crestOf("Nacherfix - Primitiva Xàtiva C")).toBe(OWN_CREST);
    expect(crestOf("Primitiva Xàtiva D")).toBe(OWN_CREST);
    expect(crestOf("Primitiva Xàtiva G")).toBe(OWN_CREST);
    expect(crestOf("Lacolada Crespins - Primitiva Xàtiva G")).toBe(OWN_CREST);
  });

  test("el otro club de Xàtiva lleva su propio escudo", () => {
    expect(crestOf("Escacs Xàtiva: la Ruta dels Borja")).toBe("escacs-xativa");
  });

  test("los filiales llevan el escudo de su club", () => {
    expect(crestOf("Quart C")).toBe("quart");
    expect(crestOf("CHE Gambito Benimaclet D")).toBe("gambito-benimaclet");
    expect(crestOf("Camp Morvedre D")).toBe("camp-morvedre");
    expect(crestOf("Sueca B")).toBe("sueca");
  });

  test("los escudos del antiguo blog del club llegan a sus equipos de 2027", () => {
    expect(crestOf("Alberic")).toBe("alberic");
    expect(crestOf("Motilla Alzira C")).toBe("alzira");
    expect(crestOf("Xeraco Inplasva B")).toBe("xeraco");
    expect(crestOf("Silla Integrants Col·lectius")).toBe("silla");
    expect(crestOf("Jaque Mate Torrent")).toBe("jaque-mate-torrent");
    expect(crestOf('Manuel "Eduardo Pérez"')).toBe("manuel");
    expect(crestOf("Aldaia Educart")).toBe("aldaia");
    expect(crestOf("Drac Negre")).toBe("drac-negre");
    expect(crestOf("Basilio C")).toBe("basilio");
    expect(crestOf("Torrefiel")).toBe("torrefiel");
  });

  test("un club sin escudo no toma el de otro", () => {
    expect(crestOf("Rafa Bayarri de Alboraya A")).toBe("rafa-bayarri");
    expect(crestOf("Rafa Bayarri de Alboraya B")).toBe("rafa-bayarri");
    expect(crestOf("Enroc Castelló de Rugat A")).toBe("enroc");
    // Capablanca Cullera no es Capablanca Torrevieja: cada uno lleva el suyo.
    expect(crestOf("Capablanca Cullera A")).toBe("capablanca-cullera");
    expect(crestOf("Capablanca Torrevieja B")).toBe("capablanca-torrevieja");
    expect(crestOf("La Canal A")).toBe("la-canal");
    expect(crestOf("La Canal Promoción B")).toBe("la-canal");
    expect(crestOf("Ayora A")).toBe("ayora");
    expect(crestOf("Tabiya Alcoy")).toBe("tabiya-alcoy");
  });

  test("los escudos buscados el 29-12-2026 llegan a sus equipos y filiales", () => {
    expect(crestOf("Andreu Paterna C")).toBe("andreu-paterna");
    expect(crestOf("EVA Manises B")).toBe("eva-manises");
    expect(crestOf("Vila-real B")).toBe("vila-real");
    expect(crestOf("Alcoy")).toBe("alcoy");
    expect(crestOf("ASSSA Enric Valor C")).toBe("enric-valor");
    expect(crestOf("Dama Roja C")).toBe("dama-roja");
    expect(crestOf("Escola Castelló B")).toBe("escola-castello");
    expect(crestOf("Mutxamel C")).toBe("mutxamel");
    expect(crestOf("Utiel B")).toBe("utiel");
    // Escudo aportado por Rafa el 2026-12-29.
    expect(crestOf("Fomento de Gandía")).toBe("fomento-gandia");
    expect(crestOf("Fomento de Gandía B")).toBe("fomento-gandia");
    expect(crestOf("Els Voltors")).toBe("els-voltors");
    // Escudos recortados de carteles FACV / Ajedrez Valenciano el 29-12-2026.
    expect(crestOf("La Vila Marcelux")).toBe("la-vila");
    expect(crestOf("La Vila B")).toBe("la-vila");
    expect(crestOf("Alfaz del Pi B")).toBe("alfaz-del-pi");
    expect(crestOf("Calp")).toBe("calp");
    expect(crestOf("Castell de Riba-roja de Túria")).toBe("castell-riba-roja");
    expect(crestOf("Castillo de Marines")).toBe("castillo-marines");
    expect(crestOf("Marines B")).toBe("castillo-marines");
    expect(crestOf("Benifaió")).toBe("benifaio");
    expect(crestOf("L'Olleria")).toBe("l-olleria");
    expect(crestOf("Ruy López")).toBe("ruy-lopez");
    // Escudo aportado por Rafa el 2026-12-29.
    expect(crestOf("Zugzwang")).toBe("zugzwang");
    // Escudo de la foto de perfil de Instagram del club (29-12-2026).
    expect(crestOf("Camp de Túria")).toBe("camp-de-turia");
    expect(crestOf("Camp de Túria B")).toBe("camp-de-turia");
  });

  test("sin escudo se muestran las iniciales del club, sin la letra del filial", () => {
    expect(initials("Fomento de Gandía B")).toBe("FG");
    expect(initials("Alcoy")).toBe("AL");
    expect(initials("Dama Roja C")).toBe("DR");
  });

  test("categorías de la distribución actualizada el 26-12-2026: 12, 24, 36 y 60 equipos", () => {
    expect(categoryTeams.map((c) => c.teams.length)).toEqual([12, 24, 36, 60]);
  });
});
