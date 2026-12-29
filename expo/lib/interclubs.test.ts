import { describe, expect, test } from "bun:test";

import { categories, countdownLabel, daysUntil, nextRound, rounds, teams } from "./interclubs";

describe("calendario Interclubs 2027", () => {
  test("son 11 rondas, del 9 de enero al 3 de abril", () => {
    expect(rounds).toHaveLength(11);
    expect(rounds[0]!.date.getMonth()).toBe(0);
    expect(rounds[0]!.date.getDate()).toBe(9);
    expect(rounds[10]!.date.getMonth()).toBe(3);
    expect(rounds[10]!.date.getDate()).toBe(3);
  });

  test("todas las rondas caen en sábado", () => {
    for (const r of rounds) expect(r.date.getDay()).toBe(6);
  });

  test("antes de empezar, la próxima es la ronda 1 y cuenta los días", () => {
    const now = new Date(2026, 11, 18, 23, 15);
    expect(nextRound(now)?.number).toBe(1);
    expect(daysUntil(rounds[0]!.date, now)).toBe(22);
  });

  test("el día de la ronda sigue siendo la próxima; al día siguiente pasa a la otra", () => {
    expect(nextRound(new Date(2027, 0, 9, 20))?.number).toBe(1);
    expect(nextRound(new Date(2027, 0, 10, 8))?.number).toBe(2);
  });

  test("tras el 3 de abril no queda ninguna ronda", () => {
    expect(nextRound(new Date(2027, 3, 4))).toBeUndefined();
  });

  test("textos de la cuenta atrás", () => {
    expect(countdownLabel(0)).toBe("Se juega hoy");
    expect(countdownLabel(1)).toBe("Se juega mañana");
    expect(countdownLabel(22)).toBe("Faltan 22 días");
  });
});

describe("equipos del club", () => {
  test("son los siete equipos de esta temporada, de la A a la G", () => {
    expect(teams.map((t) => t.name)).toEqual([
      "Recreativos Saetabis - Primitiva Xàtiva A",
      "Solscabell - Primitiva Xàtiva B",
      "Nacherfix - Primitiva Xàtiva C",
      "Primitiva Xàtiva D",
      "Primitiva Xàtiva E",
      "Primitiva Xàtiva F",
      "Lacolada Crespins - Primitiva Xàtiva G",
    ]);
  });

  test("categorías y grupos provisionales de la FACV del 29-12-2026", () => {
    expect(teams.map((t) => t.category)).toEqual([
      "Segunda Autonómica",
      "Primera Provincial",
      "Segunda Provincial",
      "Segunda Provincial",
      "Promoción",
      "Promoción",
      "Promoción",
    ]);
    expect(teams.map((t) => t.group)).toEqual([
      "Segunda Autonómica Centro",
      "Primera Provincial Val. Sur",
      "Segunda Provincial 8T Valencia Sur 2",
      "Segunda Provincial 4T Valencia Sur",
      "Promoción Valencia Sur",
      "Promoción Valencia Sur",
      "Promoción Valencia Sur",
    ]);
    for (const t of teams) expect(categories.some((c) => c.name === t.category)).toBe(true);
  });

  test("rivales de cada grupo: 11, 11, 8, 8 y 9 en Promoción", () => {
    expect(teams.map((t) => t.rivals.length)).toEqual([11, 11, 8, 8, 9, 9, 9]);
    expect(teams[0]!.rivals).toContain("Fomento de Gandía A");
    expect(teams[1]!.rivals).toContain("Enroc Castelló de Rugat A");
    expect(teams[2]!.rivals).toContain("Capablanca Cullera A");
    expect(teams[3]!.rivals).toContain("La Canal A");
    // E, F y G comparten grupo y juegan entre ellos.
    expect(teams[4]!.rivals).toContain("Lacolada Crespins - Primitiva Xàtiva G");
    expect(teams[6]!.rivals).toContain("Primitiva Xàtiva E");
    for (const t of teams) expect(t.rivals).not.toContain(t.name);
  });

  test("los nombres van originales, sin traducir (Els Voltors, no Volantes)", () => {
    const rivals = teams.flatMap((t) => t.rivals);
    expect(rivals).toContain("Els Voltors A");
    expect(rivals).toContain("Els Voltors B");
    expect(rivals).toContain("L'Olleria A");
    expect(rivals).toContain("Ribera Baixa - L'Agricultura B");
    expect(rivals).toContain("Escacs Xàtiva: la Ruta dels Borja B");
    for (const name of rivals) expect(name).not.toMatch(/volantes/i);
  });
});
