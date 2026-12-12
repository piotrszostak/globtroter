import { describe, expect, it } from "vitest";
import { ZRODLO_NA_MIEJSCU, type Poprawka, type WlasnaAtrakcja } from "./poprawki";
import {
  dokumentZPoprawki,
  dokumentZWlasnej,
  poprawkaZDokumentu,
  wlasnaZDokumentu,
} from "./zapis-poprawek";

const baza = {
  regionId: "dolina",
  atrakcjaId: "szczeliniec",
  zrodlo: ZRODLO_NA_MIEJSCU,
  sprawdzono: "2027-03-01",
};

const przyklady: Poprawka[] = [
  {
    ...baza,
    pole: "godziny",
    wartosc: {
      okna: [
        { od: "06-15", do: "07-31", otwarcie: "08:00", zamkniecie: "20:00" },
        {
          od: "08-01",
          do: "08-31",
          otwarcie: "08:00",
          zamkniecie: "19:00",
          ostatnieWejscie: "18:00",
        },
      ],
      zamkniecia: [
        { rodzaj: "dzien-tygodnia", dzien: 1, od: "11-01", do: "03-31" },
        { rodzaj: "daty", od: "2027-05-01", do: "2027-05-03", powod: "Majówka – remont" },
        { rodzaj: "dzien-roku", dzien: "12-24" },
      ],
      pozaSezonem: { od: "11-12", do: "04-30", dojazdZamkniety: true },
    },
  },
  { ...baza, pole: "ceny", wartosc: [{ nazwa: "Normalny", zl: 18.5 }] },
  {
    ...baza,
    pole: "wejscie",
    wartosc: { bilet: { rodzaj: "godzinowy", rezerwacja: "wymagana" }, limit: null },
  },
  { ...baza, pole: "parking", wartosc: "Parking P2", zrodlo: "https://park.example/parking" },
  { ...baza, pole: "zasady", wartosc: ["Psy na smyczy"] },
];

describe("zapis poprawek", () => {
  it("każdy rodzaj poprawki przechodzi zapis i odczyt, także przez JSON", () => {
    for (const poprawka of przyklady) {
      const dokument = JSON.parse(JSON.stringify(dokumentZPoprawki(poprawka))) as unknown;
      expect(poprawkaZDokumentu(dokument)).toEqual(poprawka);
    }
  });

  it("odrzuca uszkodzone poprawki", () => {
    const zle: unknown[] = [
      null,
      { wersjaFormatu: 2, poprawka: przyklady[1] },
      { wersjaFormatu: 1, poprawka: { ...przyklady[1], pole: "kolor" } },
      { wersjaFormatu: 1, poprawka: { ...przyklady[1], sprawdzono: "2027-02-30" } },
      { wersjaFormatu: 1, poprawka: { ...przyklady[1], zrodlo: "" } },
      { wersjaFormatu: 1, poprawka: { ...przyklady[1], wartosc: [{ nazwa: "Normalny", zl: -1 }] } },
      {
        wersjaFormatu: 1,
        poprawka: {
          ...przyklady[0],
          wartosc: {
            okna: [{ od: "13-01", do: "12-31", otwarcie: "08:00", zamkniecie: "20:00" }],
            zamkniecia: [],
            pozaSezonem: null,
          },
        },
      },
      {
        wersjaFormatu: 1,
        poprawka: {
          ...przyklady[0],
          wartosc: {
            okna: [],
            zamkniecia: [{ rodzaj: "dzien-tygodnia", dzien: 8 }],
            pozaSezonem: null,
          },
        },
      },
      {
        wersjaFormatu: 1,
        poprawka: {
          ...przyklady[2],
          wartosc: { bilet: { rodzaj: "vip", rezerwacja: "brak" }, limit: null },
        },
      },
      { wersjaFormatu: 1, poprawka: { ...przyklady[4], wartosc: ["", "Psy"] } },
    ];
    for (const dokument of zle) expect(() => poprawkaZDokumentu(dokument)).toThrow();
  });

  it("własna atrakcja przechodzi zapis i odczyt; bez nazwy jest uszkodzona", () => {
    const zamek: WlasnaAtrakcja = {
      id: "wlasna-1",
      regionId: "dolina",
      nazwa: "Zamek",
      miejscowosc: "Wałbrzych",
      utworzono: "2027-02-01",
    };
    expect(wlasnaZDokumentu(JSON.parse(JSON.stringify(dokumentZWlasnej(zamek))))).toEqual(zamek);
    expect(() =>
      wlasnaZDokumentu({ wersjaFormatu: 1, atrakcja: { ...zamek, nazwa: "" } }),
    ).toThrow();
  });
});
