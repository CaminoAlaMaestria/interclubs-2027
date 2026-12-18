import { describe, expect, test } from "bun:test";

import { countdownLabel, daysUntil, nextRound, rounds } from "./interclubs";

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
