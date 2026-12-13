import { describe, expect, it } from "vitest";
import { dolinaKlodzka } from "../dane/dolina-klodzka";
import type { Atrakcja, Bilet, Cena, Fakt, OknoOtwarcia, PozaSezonem, Zamkniecie } from "./region";
import { tekstSprawdzenia, wierszeKarty } from "./karta-atrakcji";

function fakt<T>(wartosc: T | null, zmiany: Partial<Fakt<T>> = {}): Fakt<T> {
  return { wartosc, zrodlo: "https://park.example/godziny", sprawdzono: "2026-12-12", ...zmiany };
}

const lato: OknoOtwarcia = { od: "06-15", do: "07-31", otwarcie: "08:00", zamkniecie: "20:00" };

function atrakcja(zmiany: Partial<Atrakcja> = {}): Atrakcja {
  return {
    id: "testowa",
    nazwa: "Testowa",
    miejscowosc: "Karłów",
    godziny: fakt([lato], { uwaga: "Początek sezonu nieogłoszony." }),
    zamkniecia: fakt<Zamkniecie[]>([]),
    ceny: fakt<Cena[]>(
      [
        { nazwa: "Normalny", zl: 16 },
        { nazwa: "Ulgowy", zl: 8 },
      ],
      { zrodlo: "https://park.example/bilety", uwaga: "Zwrot niemożliwy." },
    ),
    bilet: fakt<Bilet>({ rodzaj: "godzinowy", rezerwacja: "zalecana" }),
    limit: fakt("400 osób na godzinę"),
    parking: fakt("Parkingi w Karłowie"),
    zasady: [
      fakt("Psy: zakaz na trasie", { uwaga: "Z psem tylko na tarasy." }),
      fakt("Tylko wyznaczone szlaki", { zrodlo: "https://park.example/zasady" }),
    ],
    ...zmiany,
  };
}

function wiersz(wiersze: ReturnType<typeof wierszeKarty>, etykieta: string) {
  return wiersze.find((kandydat) => kandydat.etykieta === etykieta);
}

describe("rozwinięta karta atrakcji", () => {
  it("w sezonie: pięć wierszy po jednej linijce", () => {
    const wiersze = wierszeKarty(atrakcja(), "2027-07-10");
    expect(wiersze.map(({ etykieta, tekst }) => [etykieta, tekst])).toEqual([
      ["Godziny", "08:00–20:00"],
      ["Bilety", "Normalny 16 zł · Ulgowy 8 zł"],
      ["Wejście", "Bilet na pełną godzinę · rezerwacja zalecana · 400 osób na godzinę"],
      ["Dojazd", "Parkingi w Karłowie"],
      ["Zasady", "Psy: zakaz na trasie · Tylko wyznaczone szlaki"],
    ]);
  });

  it("szczegóły wiersza: uwagi i źródła bez powtórzeń", () => {
    const wiersze = wierszeKarty(atrakcja(), "2027-07-10");
    expect(wiersz(wiersze, "Godziny")).toMatchObject({
      uwagi: ["Początek sezonu nieogłoszony."],
      zrodla: [{ adres: "https://park.example/godziny", sprawdzono: "2026-12-12" }],
    });
    expect(wiersz(wiersze, "Bilety")?.uwagi).toEqual(["Zwrot niemożliwy."]);
    expect(wiersz(wiersze, "Zasady")).toMatchObject({
      uwagi: ["Psy: zakaz na trasie – Z psem tylko na tarasy."],
      zrodla: [
        { adres: "https://park.example/godziny", sprawdzono: "2026-12-12" },
        { adres: "https://park.example/zasady", sprawdzono: "2026-12-12" },
      ],
    });
  });

  it("ostatnie wejście, zamknięcie i brak okna w „Godziny”", () => {
    const zWejsciem = atrakcja({ godziny: fakt([{ ...lato, ostatnieWejscie: "19:00" }]) });
    expect(wiersz(wierszeKarty(zWejsciem, "2027-07-10"), "Godziny")?.tekst).toBe(
      "08:00–20:00, ostatnie wejście 19:00",
    );
    const zamknieta = atrakcja({
      zamkniecia: fakt<Zamkniecie[]>([{ rodzaj: "dzien-roku", dzien: "07-10", powod: "Święto" }]),
    });
    expect(wiersz(wierszeKarty(zamknieta, "2027-07-10"), "Godziny")?.tekst).toBe("Święto");
    expect(wiersz(wierszeKarty(atrakcja(), "2027-03-10"), "Godziny")?.tekst).toBe(
      "Brak godzin w tym terminie",
    );
  });

  it("poza sezonem: bez wiersza z cenami", () => {
    const zima = atrakcja({
      pozaSezonem: fakt<PozaSezonem>({ od: "11-12", do: "12-31", dojazdZamkniety: false }),
    });
    const wiersze = wierszeKarty(zima, "2026-12-20");
    expect(wiersz(wiersze, "Godziny")?.tekst).toBe("Poza sezonem: bez obsługi i biletów");
    expect(wiersz(wiersze, "Bilety")).toBeUndefined();
  });

  it("fakt, którego źródło nie podaje: „Nie podano” i czego szukano", () => {
    const bezCen = atrakcja({ ceny: fakt<Cena[]>(null, { uwaga: "Cennika nie znaleziono." }) });
    expect(wiersz(wierszeKarty(bezCen, "2027-07-10"), "Bilety")).toMatchObject({
      tekst: "Nie podano",
      uwagi: ["Cennika nie znaleziono."],
    });
  });

  it("wspólna uwaga kilku faktów pojawia się raz", () => {
    const wspolna = atrakcja({
      godziny: fakt([lato], { uwaga: "Wspólna." }),
      zamkniecia: fakt<Zamkniecie[]>([], { uwaga: "Wspólna." }),
    });
    expect(wiersz(wierszeKarty(wspolna, "2027-07-10"), "Godziny")?.uwagi).toEqual(["Wspólna."]);
  });

  it("wiersz wie, które pole poprawia, i oznacza własną poprawkę", () => {
    const wiersze = wierszeKarty(
      atrakcja({ parking: fakt("P2", { poprawka: "d/t/parking" }) }),
      "2027-07-10",
    );
    expect(wiersze.map(({ etykieta, pole }) => [etykieta, pole])).toEqual([
      ["Godziny", "godziny"],
      ["Bilety", "ceny"],
      ["Wejście", "wejscie"],
      ["Dojazd", "parking"],
      ["Zasady", "zasady"],
    ]);
    expect(wiersz(wiersze, "Dojazd")?.poprawka).toBe("d/t/parking");
    expect(wiersz(wiersze, "Bilety")?.poprawka).toBeUndefined();
  });

  it("bez zasad wiersz zostaje, żeby dało się je dopisać", () => {
    expect(wiersz(wierszeKarty(atrakcja({ zasady: [] }), "2027-07-10"), "Zasady")?.tekst).toBe(
      "Nie podano",
    );
  });

  it("data sprawdzenia: najstarsza z faktów", () => {
    const starsza = atrakcja({ limit: fakt("400", { sprawdzono: "2025-10-01" }) });
    expect(tekstSprawdzenia(starsza)).toBe("Dane sprawdzone 01.10.2025");
  });

  it("każda atrakcja Doliny Kłodzkiej daje wiersze z tekstem i źródłem", () => {
    for (const atrakcjaRegionu of dolinaKlodzka.atrakcje) {
      for (const data of ["2027-01-16", "2027-07-10"]) {
        for (const { tekst, zrodla } of wierszeKarty(atrakcjaRegionu, data)) {
          expect(tekst.length).toBeGreaterThan(0);
          expect(zrodla.length).toBeGreaterThan(0);
        }
      }
    }
  });
});
