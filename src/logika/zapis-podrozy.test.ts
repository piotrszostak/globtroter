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
});
