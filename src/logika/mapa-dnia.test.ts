import { describe, expect, it } from "vitest";
import { adresInnejAplikacji, obszarPinezek, pinezkiDnia } from "./mapa-dnia";
import type { Dzien } from "./podroz";
import type { Atrakcja } from "./region";

const fakt = <T>(wartosc: T | null) => ({
  wartosc,
  zrodlo: "https://www.openstreetmap.org/node/1",
  sprawdzono: "2026-12-13",
});

function atrakcja(
  id: string,
  nazwa: string,
  polozenie?: { lat: number; lon: number } | null,
): Atrakcja {
  return {
    id,
    nazwa,
    miejscowosc: "",
    ...(polozenie !== undefined ? { polozenie: fakt(polozenie) } : {}),
    godziny: fakt(null),
    zamkniecia: fakt(null),
    ceny: fakt(null),
    bilet: fakt(null),
    limit: fakt(null),
    parking: fakt(null),
    zasady: [],
  };
}

const atrakcje = [
  atrakcja("szczeliniec", "Szczeliniec Wielki", { lat: 50.48, lon: 16.34 }),
  atrakcja("bledne", "Błędne Skały", { lat: 50.48, lon: 16.29 }),
  atrakcja("jaskinia", "Jaskinia Niedźwiedzia", null),
  atrakcja("twierdza", "Twierdza Kłodzko"),
];

const dzien: Dzien = {
  data: "2027-05-01",
  punkty: [
    { id: "p1", atrakcjaId: "bledne", nazwa: "Błędne Skały", godzina: "09:00", czasMinut: 90 },
    { id: "p2", nazwa: "Obiad", godzina: "12:00", czasMinut: 60 },
    {
      id: "p3",
      atrakcjaId: "szczeliniec",
      nazwa: "Szczeliniec Wielki",
      godzina: "14:00",
      czasMinut: 120,
    },
    {
      id: "p4",
      atrakcjaId: "jaskinia",
      nazwa: "Jaskinia Niedźwiedzia",
      godzina: "17:00",
      czasMinut: 60,
    },
    {
      id: "p5",
      atrakcjaId: "twierdza",
      nazwa: "Twierdza Kłodzko",
      godzina: "19:00",
      czasMinut: 60,
    },
  ],
};

describe("pinezki dnia na mapie", () => {
  it("numeruje jak lista planu i pomija punkty bez położenia", () => {
    const { pinezki } = pinezkiDnia(dzien, atrakcje);
    expect(pinezki).toEqual([
      {
        numer: 1,
        punktId: "p1",
        nazwa: "Błędne Skały",
        godzina: "09:00",
        polozenie: { lat: 50.48, lon: 16.29 },
      },
      {
        numer: 3,
        punktId: "p3",
        nazwa: "Szczeliniec Wielki",
        godzina: "14:00",
        polozenie: { lat: 50.48, lon: 16.34 },
      },
    ]);
  });

  it("wylicza atrakcje dnia bez położenia (własne punkty jak „Obiad” nie są atrakcjami)", () => {
    expect(pinezkiDnia(dzien, atrakcje).bezPolozenia).toEqual([
      "Jaskinia Niedźwiedzia",
      "Twierdza Kłodzko",
    ]);
  });

  it("pusty dzień nie ma pinezek", () => {
    expect(pinezkiDnia({ data: "2027-05-02", punkty: [] }, atrakcje)).toEqual({
      pinezki: [],
      bezPolozenia: [],
    });
  });
});

describe("obszar mapy dla pinezek", () => {
  it("obejmuje wszystkie pinezki: [zachód, południe], [wschód, północ]", () => {
    const { pinezki } = pinezkiDnia(dzien, atrakcje);
    expect(obszarPinezek(pinezki)).toEqual([
      [16.29, 50.48],
      [16.34, 50.48],
    ]);
  });

  it("bez pinezek nie ma obszaru (mapa pokaże cały region)", () => {
    expect(obszarPinezek([])).toBeUndefined();
  });
});

describe("otwarcie punktu w innej aplikacji", () => {
  it("tworzy adres geo: z nazwą, który Android otwiera w aplikacji map", () => {
    expect(adresInnejAplikacji({ lat: 50.48, lon: 16.34 }, "Szczeliniec Wielki")).toBe(
      "geo:50.48,16.34?q=50.48,16.34(Szczeliniec%20Wielki)",
    );
  });

  it("nawiasy w nazwie nie psują adresu", () => {
    expect(adresInnejAplikacji({ lat: 1, lon: 2 }, "Kopalnia (trasa)")).toBe(
      "geo:1,2?q=1,2(Kopalnia%20trasa)",
    );
  });
});
