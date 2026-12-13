import { describe, expect, it } from "vitest";
import {
  cenyZFormularza,
  dzienRokuDoFormularza,
  dzienRokuZFormularza,
  godzinyDoFormularza,
  godzinyZFormularza,
  tekstyZFormularza,
  zrodloZFormularza,
  type ZamkniecieFormularza,
} from "./formularz-poprawki";
import { ZRODLO_NA_MIEJSCU } from "./poprawki";

describe("formularz poprawki", () => {
  it("ceny: pomija puste wiersze, przyjmuje przecinek, odrzuca złe kwoty", () => {
    expect(
      cenyZFormularza([
        { nazwa: " Normalny ", zl: "18,50" },
        { nazwa: "", zl: "" },
        { nazwa: "Ulgowy", zl: "9" },
      ]),
    ).toEqual([
      { nazwa: "Normalny", zl: 18.5 },
      { nazwa: "Ulgowy", zl: 9 },
    ]);
    expect(() => cenyZFormularza([{ nazwa: "Normalny", zl: "" }])).toThrow(
      "Podaj kwotę biletu „Normalny”",
    );
    expect(() => cenyZFormularza([{ nazwa: "", zl: "5" }])).toThrow("Podaj nazwę biletu za 5 zł");
    expect(() => cenyZFormularza([{ nazwa: "Normalny", zl: "-2" }])).toThrow(
      "Kwota biletu „Normalny” musi być liczbą od 0 zł",
    );
  });

  it("teksty (zasady): bez pustych wierszy i spacji na brzegach", () => {
    expect(tekstyZFormularza([" Psy na smyczy ", "", "  ", "Bez dronów"])).toEqual([
      "Psy na smyczy",
      "Bez dronów",
    ]);
  });

  it("źródło: na miejscu albo link http(s)", () => {
    expect(zrodloZFormularza("na-miejscu", "")).toBe(ZRODLO_NA_MIEJSCU);
    expect(zrodloZFormularza("link", " https://pngs.gov.pl/bilety ")).toBe(
      "https://pngs.gov.pl/bilety",
    );
    expect(() => zrodloZFormularza("link", "pngs.gov.pl")).toThrow(
      "Link musi zaczynać się od https:// albo http://",
    );
    expect(() => zrodloZFormularza("link", "")).toThrow("Wklej link do strony");
  });
});

describe("formularz godzin", () => {
  const pusteZamkniecie: ZamkniecieFormularza = {
    rodzaj: "dzien-tygodnia",
    dzienTygodnia: "1",
    dzienRoku: "",
    od: "",
    do: "",
    powod: "",
  };

  it("dzień roku: „15.06” ↔ „06-15”, także bez zer; zły dzień odrzucony", () => {
    expect(dzienRokuZFormularza("15.06", "Okres od")).toBe("06-15");
    expect(dzienRokuZFormularza(" 1.7 ", "Okres od")).toBe("07-01");
    expect(dzienRokuZFormularza("29.02", "Okres od")).toBe("02-29");
    expect(() => dzienRokuZFormularza("31.06", "Okres od")).toThrow(
      "Okres od: wpisz dzień i miesiąc, np. 15.06",
    );
    expect(dzienRokuDoFormularza("07-01")).toBe("01.07");
  });

  it("okresy, zamknięcia i poza sezonem → poprawka godzin", () => {
    expect(
      godzinyZFormularza({
        okna: [
          { od: "15.06", do: "31.07", otwarcie: "08:00", zamkniecie: "20:00", ostatnieWejscie: "" },
          {
            od: "1.08",
            do: "31.08",
            otwarcie: "08:00",
            zamkniecie: "19:00",
            ostatnieWejscie: "18:00",
          },
        ],
        zamkniecia: [
          { ...pusteZamkniecie, od: "1.11", do: "31.03" },
          {
            ...pusteZamkniecie,
            rodzaj: "daty",
            od: "2027-05-01",
            do: "2027-05-03",
            powod: " Remont ",
          },
          { ...pusteZamkniecie, rodzaj: "dzien-roku", dzienRoku: "24.12" },
        ],
        pozaSezonem: { wlaczony: true, od: "12.11", do: "30.04", dojazdZamkniety: true },
      }),
    ).toEqual({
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
        { rodzaj: "daty", od: "2027-05-01", do: "2027-05-03", powod: "Remont" },
        { rodzaj: "dzien-roku", dzien: "12-24" },
      ],
      pozaSezonem: { od: "11-12", do: "04-30", dojazdZamkniety: true },
    });
  });

  it("dzień tygodnia bez okresu obowiązuje cały rok; wyłączony okres poza sezonem to null", () => {
    expect(
      godzinyZFormularza({
        okna: [],
        zamkniecia: [{ ...pusteZamkniecie, dzienTygodnia: "7" }],
        pozaSezonem: { wlaczony: false, od: "", do: "", dojazdZamkniety: false },
      }),
    ).toEqual({
      okna: [],
      zamkniecia: [{ rodzaj: "dzien-tygodnia", dzien: 7 }],
      pozaSezonem: null,
    });
  });

  it("odrzuca godziny, których nie da się użyć", () => {
    const okno = {
      od: "1.05",
      do: "30.09",
      otwarcie: "10:00",
      zamkniecie: "09:00",
      ostatnieWejscie: "",
    };
    const brakPozaSezonem = { wlaczony: false, od: "", do: "", dojazdZamkniety: false };
    expect(() =>
      godzinyZFormularza({ okna: [okno], zamkniecia: [], pozaSezonem: brakPozaSezonem }),
    ).toThrow("Okres 01.05–30.09: zamknięcie musi być po otwarciu");
    expect(() =>
      godzinyZFormularza({
        okna: [{ ...okno, zamkniecie: "18:00", ostatnieWejscie: "19:00" }],
        zamkniecia: [],
        pozaSezonem: brakPozaSezonem,
      }),
    ).toThrow("Okres 01.05–30.09: ostatnie wejście musi być między otwarciem a zamknięciem");
    expect(() =>
      godzinyZFormularza({
        okna: [],
        zamkniecia: [{ ...pusteZamkniecie, rodzaj: "daty", od: "2027-05-03", do: "2027-05-01" }],
        pozaSezonem: brakPozaSezonem,
      }),
    ).toThrow("Zamknięcie: koniec nie może być przed początkiem");
  });

  it("dane atrakcji → pola formularza (z powrotem daje to samo)", () => {
    const godziny = {
      okna: [{ od: "06-15", do: "07-31", otwarcie: "08:00", zamkniecie: "20:00" }],
      zamkniecia: [{ rodzaj: "dzien-tygodnia" as const, dzien: 1 as const }],
      pozaSezonem: { od: "11-12", do: "04-30", dojazdZamkniety: false },
    };
    expect(godzinyZFormularza(godzinyDoFormularza(godziny))).toEqual(godziny);
  });
});
