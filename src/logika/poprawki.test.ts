import { describe, expect, it } from "vitest";
import { ostrzezeniaDlaPunktu } from "./ostrzezenia";
import {
  ZRODLO_NA_MIEJSCU,
  czyZastapiona,
  kluczPoprawki,
  nowaWlasnaAtrakcja,
  zastosujPoprawki,
  type Poprawka,
  type WlasnaAtrakcja,
} from "./poprawki";
import type { Atrakcja, Bilet, Cena, Fakt, OknoOtwarcia, Region, Zamkniecie } from "./region";

function fakt<T>(wartosc: T | null, sprawdzono = "2026-12-12"): Fakt<T> {
  return { wartosc, zrodlo: "https://park.example", sprawdzono };
}

const lato: OknoOtwarcia = { od: "06-15", do: "07-31", otwarcie: "08:00", zamkniecie: "20:00" };

const szczeliniec: Atrakcja = {
  id: "szczeliniec",
  nazwa: "Szczeliniec",
  miejscowosc: "Karłów",
  godziny: fakt([lato]),
  zamkniecia: fakt<Zamkniecie[]>([]),
  ceny: fakt<Cena[]>([{ nazwa: "Normalny", zl: 16 }]),
  bilet: fakt<Bilet>({ rodzaj: "godzinowy", rezerwacja: "zalecana" }),
  limit: fakt("400 osób na godzinę"),
  parking: fakt("Parkingi w Karłowie"),
  zasady: [fakt("Psy: zakaz")],
};

const region: Region = {
  id: "dolina",
  nazwa: "Dolina",
  sprawdzono: "2026-12-12",
  atrakcje: [szczeliniec],
};

function poprawka(zmiany: Partial<Poprawka> & Pick<Poprawka, "pole" | "wartosc">): Poprawka {
  return {
    regionId: "dolina",
    atrakcjaId: "szczeliniec",
    zrodlo: ZRODLO_NA_MIEJSCU,
    sprawdzono: "2027-03-01",
    ...zmiany,
  } as Poprawka;
}

function atrakcjaPo(poprawki: Poprawka[], wlasne: WlasnaAtrakcja[] = []): Atrakcja | undefined {
  return zastosujPoprawki(region, poprawki, wlasne).atrakcje.find(
    (atrakcja) => atrakcja.id === "szczeliniec",
  );
}

describe("własne poprawki danych atrakcji", () => {
  it("bez poprawek region zostaje bez zmian", () => {
    expect(zastosujPoprawki(region, [], [])).toEqual(region);
  });

  it("nowsza poprawka cen zastępuje dane z pliku, ze źródłem i datą poprawki", () => {
    const ceny = atrakcjaPo([
      poprawka({ pole: "ceny", wartosc: [{ nazwa: "Normalny", zl: 18 }] }),
    ])?.ceny;
    expect(ceny).toEqual({
      wartosc: [{ nazwa: "Normalny", zl: 18 }],
      zrodlo: ZRODLO_NA_MIEJSCU,
      sprawdzono: "2027-03-01",
      poprawka: "dolina/szczeliniec/ceny",
    });
  });

  it("starsza poprawka nie wygrywa z nowszym plikiem i jest zastąpiona", () => {
    const stara = poprawka({
      pole: "ceny",
      wartosc: [{ nazwa: "Normalny", zl: 15 }],
      sprawdzono: "2026-06-01",
    });
    expect(atrakcjaPo([stara])?.ceny).toEqual(szczeliniec.ceny);
    expect(czyZastapiona(region, stara)).toBe(true);
    expect(czyZastapiona(region, poprawka({ pole: "ceny", wartosc: [] }))).toBe(false);
  });

  it("ten sam dzień co plik: wygrywa poprawka", () => {
    const tegoDnia = poprawka({ pole: "parking", wartosc: "Parking P2", sprawdzono: "2026-12-12" });
    expect(atrakcjaPo([tegoDnia])?.parking.wartosc).toBe("Parking P2");
  });

  it("godziny: okresy, zamknięcia i poza sezonem razem, ostrzeżenia liczą się z poprawki", () => {
    const zima = poprawka({
      pole: "godziny",
      wartosc: {
        okna: [{ od: "01-01", do: "12-31", otwarcie: "10:00", zamkniecie: "15:00" }],
        zamkniecia: [{ rodzaj: "dzien-tygodnia", dzien: 1 }],
        pozaSezonem: null,
      },
    });
    const poprawiona = atrakcjaPo([zima]);
    expect(poprawiona?.godziny.wartosc?.[0]?.otwarcie).toBe("10:00");
    expect(poprawiona?.pozaSezonem).toBeUndefined();
    const punkt = { id: "p", nazwa: "Szczeliniec", godzina: "09:00", czasMinut: 60 };
    expect(ostrzezeniaDlaPunktu(punkt, "2027-07-13", poprawiona)).toContainEqual({
      rodzaj: "poza-godzinami",
      tekst: "Otwarte od 10:00",
    });
    expect(ostrzezeniaDlaPunktu(punkt, "2027-07-12", poprawiona)[0]?.rodzaj).toBe("zamkniete");
  });

  it("wejście zmienia bilet i limit, zasady zastępują całą listę", () => {
    const poprawiona = atrakcjaPo([
      poprawka({
        pole: "wejscie",
        wartosc: { bilet: { rodzaj: "wolne-wejscie", rezerwacja: "brak" }, limit: null },
      }),
      poprawka({ pole: "zasady", wartosc: ["Psy na smyczy", "Bez dronów"] }),
    ]);
    expect(poprawiona?.bilet.wartosc?.rodzaj).toBe("wolne-wejscie");
    expect(poprawiona?.limit.wartosc).toBeNull();
    expect(poprawiona?.zasady.map((zasada) => zasada.wartosc)).toEqual([
      "Psy na smyczy",
      "Bez dronów",
    ]);
  });

  it("poprawka innego regionu albo nieistniejącej atrakcji niczego nie zmienia", () => {
    const obce = [
      poprawka({ pole: "parking", wartosc: "X", regionId: "hel" }),
      poprawka({ pole: "parking", wartosc: "X", atrakcjaId: "nie-ma" }),
    ];
    expect(zastosujPoprawki(region, obce, [])).toEqual(region);
  });

  it("własna atrakcja dochodzi do regionu bez danych i przyjmuje poprawki", () => {
    const zamek: WlasnaAtrakcja = {
      id: "wlasna-zamek",
      regionId: "dolina",
      nazwa: "Zamek",
      miejscowosc: "Wałbrzych",
      utworzono: "2027-02-01",
    };
    const wynik = zastosujPoprawki(
      region,
      [
        poprawka({
          atrakcjaId: "wlasna-zamek",
          pole: "ceny",
          wartosc: [{ nazwa: "Normalny", zl: 50 }],
        }),
      ],
      [zamek, { ...zamek, id: "wlasna-hel", regionId: "hel" }],
    );
    const dodana = wynik.atrakcje.find((atrakcja) => atrakcja.id === "wlasna-zamek");
    expect(wynik.atrakcje).toHaveLength(2);
    expect(dodana).toMatchObject({ nazwa: "Zamek", miejscowosc: "Wałbrzych", wlasna: true });
    expect(dodana?.godziny.wartosc).toBeNull();
    expect(dodana?.ceny.wartosc).toEqual([{ nazwa: "Normalny", zl: 50 }]);
    expect(
      ostrzezeniaDlaPunktu(
        { id: "p", nazwa: "Zamek", godzina: "09:00", czasMinut: 60 },
        "2027-07-10",
        dodana,
      ),
    ).toEqual([]);
  });

  it("klucz poprawki: jedna poprawka na pole atrakcji", () => {
    expect(kluczPoprawki(poprawka({ pole: "ceny", wartosc: [] }))).toBe("dolina/szczeliniec/ceny");
  });

  it("nowa własna atrakcja: nazwa wymagana, spacje obcięte, id z przedrostkiem", () => {
    expect(
      nowaWlasnaAtrakcja(
        { regionId: "dolina", nazwa: " Zamek Książ ", miejscowosc: " Wałbrzych " },
        "2027-02-01",
        () => "abc",
      ),
    ).toEqual({
      id: "wlasna-abc",
      regionId: "dolina",
      nazwa: "Zamek Książ",
      miejscowosc: "Wałbrzych",
      utworzono: "2027-02-01",
    });
    expect(() =>
      nowaWlasnaAtrakcja(
        { regionId: "dolina", nazwa: "  ", miejscowosc: "" },
        "2027-02-01",
        () => "x",
      ),
    ).toThrow("Podaj nazwę atrakcji");
  });

  it("pusta poprawka zasad zostawia ślad poprawki", () => {
    const zasady = atrakcjaPo([poprawka({ pole: "zasady", wartosc: [] })])?.zasady;
    expect(zasady).toEqual([
      {
        wartosc: null,
        zrodlo: ZRODLO_NA_MIEJSCU,
        sprawdzono: "2027-03-01",
        poprawka: "dolina/szczeliniec/zasady",
      },
    ]);
  });
});
