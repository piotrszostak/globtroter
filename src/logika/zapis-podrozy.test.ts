import { describe, expect, it } from "vitest";
import przykladWersja1 from "./przyklady/podroz-wersja-1.json";
import { dokumentZPodrozy, podrozZDokumentu } from "./zapis-podrozy";

describe("zapis podróży", () => {
  it("wczytuje stały przykład zapisu w wersji 1", () => {
    const podroz = podrozZDokumentu(przykladWersja1);
    expect(podroz.nazwa).toBe("Dolina Kłodzka");
    expect(podroz.dni).toHaveLength(2);
    expect(podroz.dni[1]?.punkty[0]).toEqual({
      id: "p1",
      atrakcjaId: "szczeliniec-wielki",
      nazwa: "Szczeliniec Wielki",
      godzina: "09:00",
      czasMinut: 120,
      godzinaBiletu: 9,
    });
  });

  it("zapis i odczyt dają tę samą podróż", () => {
    const podroz = podrozZDokumentu(przykladWersja1);
    const ponownie = podrozZDokumentu(JSON.parse(JSON.stringify(dokumentZPodrozy(podroz))));
    expect(ponownie).toEqual(podroz);
  });

  it("nowy zapis ma numer wersji formatu", () => {
    const podroz = podrozZDokumentu(przykladWersja1);
    expect(dokumentZPodrozy(podroz).wersjaFormatu).toBe(1);
  });

  it("odrzuca nieznaną wersję formatu", () => {
    expect(() => podrozZDokumentu({ ...przykladWersja1, wersjaFormatu: 99 })).toThrow(/wersj/);
  });

  it("odrzuca uszkodzony zapis", () => {
    expect(() => podrozZDokumentu({ wersjaFormatu: 1, podroz: { id: "x" } })).toThrow();
    expect(() => podrozZDokumentu(null)).toThrow();
    const bezGodziny = structuredClone(przykladWersja1);
    const punkt: { godzina?: string } | undefined = bezGodziny.podroz.dni[1]?.punkty[0];
    if (punkt) delete punkt.godzina;
    expect(() => podrozZDokumentu(bezGodziny)).toThrow();
  });

  it("odrzuca czas punktu, który nie jest dodatnią liczbą całkowitą minut", () => {
    for (const czasMinut of [0, -30, 90.5]) {
      expect(() => podrozZDokumentu(zPierwszymPunktem({ czasMinut }))).toThrow(
        /Zapis podróży: .*czasMinut/,
      );
    }
  });

  it("odrzuca godzinę biletu spoza 0–23 albo niecałkowitą", () => {
    for (const godzinaBiletu of [-1, 24, 9.5]) {
      expect(() => podrozZDokumentu(zPierwszymPunktem({ godzinaBiletu }))).toThrow(
        /Zapis podróży: .*godzinaBiletu/,
      );
    }
  });

  it("przyjmuje skrajne godziny biletu 0 i 23", () => {
    for (const godzinaBiletu of [0, 23]) {
      const podroz = podrozZDokumentu(zPierwszymPunktem({ godzinaBiletu }));
      expect(podroz.dni[1]?.punkty[0]?.godzinaBiletu).toBe(godzinaBiletu);
    }
  });

  it("odrzuca dwa dni o tej samej dacie", () => {
    const zapis = structuredClone(przykladWersja1);
    const drugiDzien = zapis.podroz.dni[1];
    if (drugiDzien) drugiDzien.data = "2027-06-12";
    expect(() => podrozZDokumentu(zapis)).toThrow(/Zapis podróży: .*2027-06-12/);
  });
});

function zPierwszymPunktem(zmiana: { czasMinut?: number; godzinaBiletu?: number }) {
  const zapis = structuredClone(przykladWersja1);
  const punkt = zapis.podroz.dni[1]?.punkty[0];
  if (punkt) Object.assign(punkt, zmiana);
  return zapis;
}
