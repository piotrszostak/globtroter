import { describe, expect, it } from "vitest";
import { dolinaKlodzka } from "../dane/dolina-klodzka";
import type { Atrakcja, Bilet, Fakt } from "./region";
import { tekstRokuDanych } from "./rok-danych";

function fakt<T>(wartosc: T | null, sprawdzono: string): Fakt<T> {
  return { wartosc, zrodlo: "https://example.org", sprawdzono };
}

function atrakcja(sprawdzonoGodziny: string, sprawdzonoCeny: string): Atrakcja {
  return {
    id: "testowa",
    nazwa: "Testowa",
    miejscowosc: "Kłodzko",
    godziny: fakt([], sprawdzonoGodziny),
    zamkniecia: fakt([], sprawdzonoGodziny),
    ceny: fakt([], sprawdzonoCeny),
    bilet: fakt<Bilet>(null, sprawdzonoGodziny),
    limit: fakt<string>(null, sprawdzonoGodziny),
    parking: fakt<string>(null, sprawdzonoGodziny),
    zasady: [],
  };
}

describe("rok sprawdzenia danych atrakcji", () => {
  it("dzień w roku sprawdzenia: bez chipa", () => {
    expect(tekstRokuDanych(atrakcja("2026-12-01", "2026-12-01"), "2026-12-30")).toBeNull();
  });

  it("dzień w późniejszym roku: najstarszy rok sprawdzenia", () => {
    expect(tekstRokuDanych(atrakcja("2026-12-01", "2025-10-01"), "2027-07-10")).toBe("Dane z 2025");
  });

  it("własny punkt bez atrakcji: bez chipa", () => {
    expect(tekstRokuDanych(undefined, "2027-07-10")).toBeNull();
  });

  it("atrakcje Doliny Kłodzkiej w planie na 2027 dostają chip", () => {
    for (const atrakcjaRegionu of dolinaKlodzka.atrakcje) {
      expect(tekstRokuDanych(atrakcjaRegionu, "2027-07-10")).toMatch(/^Dane z 20\d\d$/);
    }
  });
});
