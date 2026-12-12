import { describe, expect, it } from "vitest";
import type { Podroz } from "./podroz";
import { dodajPunkt, usunPunkt, utworzPodroz, zmienGodzinePunktu } from "./plan";

function podrozNaWeekend(): Podroz {
  return utworzPodroz({
    nazwa: "Kłodzko",
    regionId: "klodzko",
    dataOd: "2026-12-31",
    dataDo: "2027-01-02",
  });
}

describe("tworzenie podróży", () => {
  it("tworzy po jednym pustym dniu na każdą datę, włącznie z końcem, także przez Nowy Rok", () => {
    const podroz = podrozNaWeekend();
    expect(podroz.nazwa).toBe("Kłodzko");
    expect(podroz.regionId).toBe("klodzko");
    expect(podroz.id).not.toBe("");
    expect(podroz.dni).toEqual([
      { data: "2026-12-31", punkty: [] },
      { data: "2027-01-01", punkty: [] },
      { data: "2027-01-02", punkty: [] },
    ]);
  });

  it("przyjmuje podróż jednodniową i przestępny luty", () => {
    expect(
      utworzPodroz({ nazwa: "A", regionId: "r", dataOd: "2028-02-29", dataDo: "2028-02-29" }).dni,
    ).toEqual([{ data: "2028-02-29", punkty: [] }]);
  });

  it("odrzuca datę w złym formacie albo nieistniejącą", () => {
    expect(() =>
      utworzPodroz({ nazwa: "A", regionId: "r", dataOd: "2026-1-05", dataDo: "2026-01-06" }),
    ).toThrow();
    expect(() =>
      utworzPodroz({ nazwa: "A", regionId: "r", dataOd: "2026-02-29", dataDo: "2026-03-01" }),
    ).toThrow();
  });

  it("odrzuca koniec przed początkiem", () => {
    expect(() =>
      utworzPodroz({ nazwa: "A", regionId: "r", dataOd: "2026-07-10", dataDo: "2026-07-09" }),
    ).toThrow();
  });

  it("pozwala na 30 dni, ale nie na 31", () => {
    expect(
      utworzPodroz({ nazwa: "A", regionId: "r", dataOd: "2026-07-01", dataDo: "2026-07-30" }).dni,
    ).toHaveLength(30);
    expect(() =>
      utworzPodroz({ nazwa: "A", regionId: "r", dataOd: "2026-07-01", dataDo: "2026-07-31" }),
    ).toThrow();
  });
});

describe("punkty dnia", () => {
  it("dodaje punkt z nowym id, nie zmieniając starej podróży, i trzyma punkty w kolejności godzin", () => {
    const pusta = podrozNaWeekend();
    const zObiadem = dodajPunkt(pusta, "2027-01-01", {
      nazwa: "Obiad",
      godzina: "13:00",
      czasMinut: 60,
    });
    const zDwoma = dodajPunkt(zObiadem, "2027-01-01", {
      atrakcjaId: "blednie-skaly",
      nazwa: "Błędne Skały",
      godzina: "09:00",
      czasMinut: 120,
    });

    expect(pusta.dni[1]?.punkty).toEqual([]);
    expect(zObiadem.dni[1]?.punkty).toHaveLength(1);
    const punkty = zDwoma.dni[1]?.punkty ?? [];
    expect(punkty.map((punkt) => punkt.nazwa)).toEqual(["Błędne Skały", "Obiad"]);
    expect(punkty[0]?.id).not.toBe(punkty[1]?.id);
    expect(punkty[0]?.id).toMatch(/.+/);
  });

  it("zmiana godziny przestawia punkt na właściwe miejsce", () => {
    let podroz = dodajPunkt(podrozNaWeekend(), "2027-01-01", {
      nazwa: "A",
      godzina: "09:00",
      czasMinut: 30,
    });
    podroz = dodajPunkt(podroz, "2027-01-01", { nazwa: "B", godzina: "12:00", czasMinut: 30 });
    const idA = podroz.dni[1]?.punkty[0]?.id ?? "";

    const przesunieta = zmienGodzinePunktu(podroz, "2027-01-01", idA, "15:30");

    expect(przesunieta.dni[1]?.punkty.map((punkt) => [punkt.nazwa, punkt.godzina])).toEqual([
      ["B", "12:00"],
      ["A", "15:30"],
    ]);
    expect(podroz.dni[1]?.punkty[0]?.godzina).toBe("09:00");
  });

  it("usuwa punkt", () => {
    const podroz = dodajPunkt(podrozNaWeekend(), "2027-01-02", {
      nazwa: "A",
      godzina: "09:00",
      czasMinut: 30,
    });
    const id = podroz.dni[2]?.punkty[0]?.id ?? "";
    expect(usunPunkt(podroz, "2027-01-02", id).dni[2]?.punkty).toEqual([]);
    expect(podroz.dni[2]?.punkty).toHaveLength(1);
  });

  it("odrzuca nieznaną datę, nieznany punkt i złą godzinę", () => {
    const podroz = podrozNaWeekend();
    expect(() =>
      dodajPunkt(podroz, "2027-01-05", { nazwa: "A", godzina: "09:00", czasMinut: 30 }),
    ).toThrow();
    expect(() =>
      dodajPunkt(podroz, "2027-01-01", { nazwa: "A", godzina: "9:00", czasMinut: 30 }),
    ).toThrow();
    expect(() => zmienGodzinePunktu(podroz, "2027-01-01", "brak", "10:00")).toThrow();
    expect(() => usunPunkt(podroz, "2027-01-01", "brak")).toThrow();
  });
});
