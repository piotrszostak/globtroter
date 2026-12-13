import { describe, expect, it } from "vitest";
import {
  kopiaZPodrozy,
  type IstniejaceDane,
  nazwaPlikuKopii,
  odczytajKopie,
  opisWczytania,
  type WynikOdczytuKopii,
} from "./kopia-podrozy";
import type { Poprawka, WlasnaAtrakcja } from "./poprawki";
import przykladKopii from "./przyklady/kopia-wersja-1.json";
import przykladKopii2 from "./przyklady/kopia-wersja-2.json";
import przykladPodrozy from "./przyklady/podroz-wersja-1.json";
import { podrozZDokumentu } from "./zapis-podrozy";

function licznikId(): () => string {
  let numer = 0;
  return () => `nowe-${++numer}`;
}

const PUSTO: IstniejaceDane = { idPodrozy: [], poprawki: [], idWlasnych: [] };

function istniejace(zmiany: Partial<IstniejaceDane>): IstniejaceDane {
  return { ...PUSTO, ...zmiany };
}

const CENY_SZCZELINCA: Poprawka = {
  regionId: "dolina-klodzka",
  atrakcjaId: "szczeliniec-wielki",
  pole: "ceny",
  wartosc: [
    { nazwa: "Normalny", zl: 18 },
    { nazwa: "Ulgowy", zl: 9 },
  ],
  zrodlo: "na-miejscu",
  sprawdzono: "2027-03-01",
};

const PIJALNIA: WlasnaAtrakcja = {
  id: "wlasna-pijalnia",
  regionId: "dolina-klodzka",
  nazwa: "Pijalnia wód",
  miejscowosc: "Polanica-Zdrój",
  utworzono: "2027-02-01",
};

function wczytane(wynik: WynikOdczytuKopii) {
  if ("blad" in wynik) throw new Error(`Oczekiwano wczytania, a jest błąd: ${wynik.blad}`);
  return wynik;
}

function blad(wynik: WynikOdczytuKopii): string {
  if (!("blad" in wynik)) throw new Error("Oczekiwano błędu");
  return wynik.blad;
}

describe("kopia podróży w pliku", () => {
  it("wczytuje stały przykład kopii w wersji 1", () => {
    const wynik = wczytane(odczytajKopie(JSON.stringify(przykladKopii), PUSTO, licznikId()));
    expect(wynik.uszkodzone).toBe(0);
    expect(wynik.podroze.map(({ id, nazwa }) => ({ id, nazwa }))).toEqual([
      { id: "przyklad-dolina-klodzka", nazwa: "Dolina Kłodzka" },
      { id: "przyklad-hel", nazwa: "Hel w sierpniu" },
    ]);
    expect(wynik.poprawki).toEqual([]);
    expect(wynik.wlasne).toEqual([]);
    expect(wynik.podroze[0]?.dni[1]?.punkty[0]).toEqual({
      id: "p1",
      atrakcjaId: "szczeliniec-wielki",
      nazwa: "Szczeliniec Wielki",
      godzina: "09:00",
      czasMinut: 120,
      godzinaBiletu: 9,
    });
  });

  it("zapis i odczyt kopii dają te same podróże", () => {
    const podroze = wczytane(
      odczytajKopie(JSON.stringify(przykladKopii), PUSTO, licznikId()),
    ).podroze;
    const zawartosc = { podroze, poprawki: [CENY_SZCZELINCA], wlasne: [PIJALNIA] };
    const tekst = JSON.stringify(kopiaZPodrozy(zawartosc, new Date("2026-12-12T10:00:00.000Z")));
    const wynik = wczytane(odczytajKopie(tekst, PUSTO, licznikId()));
    expect({ podroze: wynik.podroze, poprawki: wynik.poprawki, wlasne: wynik.wlasne }).toEqual(
      zawartosc,
    );
  });

  it("kopia ma znacznik, wersję i datę utworzenia", () => {
    const podroz = podrozZDokumentu(przykladPodrozy);
    expect(
      kopiaZPodrozy(
        { podroze: [podroz], poprawki: [CENY_SZCZELINCA], wlasne: [PIJALNIA] },
        new Date("2026-12-12T10:00:00.000Z"),
      ),
    ).toEqual({
      rodzaj: "globtroter-kopia",
      wersjaKopii: 2,
      utworzono: "2026-12-12T10:00:00.000Z",
      podroze: [przykladPodrozy],
      poprawki: [{ wersjaFormatu: 1, poprawka: CENY_SZCZELINCA }],
      atrakcjeWlasne: [{ wersjaFormatu: 1, atrakcja: PIJALNIA }],
    });
  });

  it("podróż o zajętym id dodaje jako kopię z nowym id, nic nie nadpisując", () => {
    const wynik = wczytane(
      odczytajKopie(
        JSON.stringify(przykladKopii),
        istniejace({ idPodrozy: ["przyklad-hel"] }),
        licznikId(),
      ),
    );
    expect(wynik.podroze.map(({ id, nazwa }) => ({ id, nazwa }))).toEqual([
      { id: "przyklad-dolina-klodzka", nazwa: "Dolina Kłodzka" },
      { id: "nowe-1", nazwa: "Hel w sierpniu (kopia)" },
    ]);
    expect(wynik.podroze[1]?.dni).toEqual(przykladKopii.podroze[1]?.podroz.dni);
  });

  it("dwie podróże o tym samym id w jednym pliku dostają różne id", () => {
    const plik = { ...przykladKopii, podroze: [przykladPodrozy, przykladPodrozy] };
    const wynik = wczytane(odczytajKopie(JSON.stringify(plik), PUSTO, licznikId()));
    expect(wynik.podroze.map(({ id, nazwa }) => ({ id, nazwa }))).toEqual([
      { id: "przyklad-dolina-klodzka", nazwa: "Dolina Kłodzka" },
      { id: "nowe-1", nazwa: "Dolina Kłodzka (kopia)" },
    ]);
  });

  it("nowe id też nie może być zajęte", () => {
    const wynik = wczytane(
      odczytajKopie(
        JSON.stringify(przykladKopii),
        istniejace({ idPodrozy: ["przyklad-hel", "nowe-1"] }),
        licznikId(),
      ),
    );
    expect(wynik.podroze[1]?.id).toBe("nowe-2");
  });

  it("pomija uszkodzoną podróż w środku listy i liczy ją", () => {
    const [pierwsza, druga] = przykladKopii.podroze;
    const plik = {
      ...przykladKopii,
      podroze: [pierwsza, { wersjaFormatu: 1, podroz: { id: "x" } }, druga],
    };
    const wynik = wczytane(odczytajKopie(JSON.stringify(plik), PUSTO, licznikId()));
    expect(wynik.uszkodzone).toBe(1);
    expect(wynik.podroze.map(({ id }) => id)).toEqual(["przyklad-dolina-klodzka", "przyklad-hel"]);
  });

  it("przyjmuje też plik z jedną zapisaną podróżą", () => {
    const wynik = wczytane(odczytajKopie(JSON.stringify(przykladPodrozy), PUSTO, licznikId()));
    expect(wynik).toEqual({
      podroze: [podrozZDokumentu(przykladPodrozy)],
      poprawki: [],
      wlasne: [],
      uszkodzone: 0,
      uszkodzoneDane: 0,
      pominietePoprawki: 0,
      pominieteWlasne: 0,
    });
  });

  it("plik, który nie jest JSON-em, odrzuca z polskim komunikatem", () => {
    expect(blad(odczytajKopie("to nie jest json {", PUSTO, licznikId()))).toBe(
      "Tego pliku nie da się odczytać: to nie jest kopia Globtrotera.",
    );
  });

  it("obcy JSON odrzuca z polskim komunikatem", () => {
    for (const tekst of [
      '{"imie":"Ala"}',
      "[1,2]",
      "null",
      '"tekst"',
      '{"rodzaj":"globtroter-kopia","wersjaKopii":1}',
      '{"rodzaj":"globtroter-kopia","wersjaKopii":2,"podroze":[]}',
      '{"rodzaj":"globtroter-kopia","wersjaKopii":2,"podroze":[],"poprawki":{},"atrakcjeWlasne":[]}',
    ]) {
      expect(blad(odczytajKopie(tekst, PUSTO, licznikId()))).toBe(
        "Ten plik nie jest kopią Globtrotera.",
      );
    }
  });

  it("kopię z nowszej wersji odrzuca z prośbą o aktualizację", () => {
    const plik = { ...przykladKopii2, wersjaKopii: 3 };
    expect(blad(odczytajKopie(JSON.stringify(plik), PUSTO, licznikId()))).toBe(
      "Ta kopia pochodzi z nowszej wersji Globtrotera. Odśwież aplikację i spróbuj ponownie.",
    );
  });

  it("wczytuje stały przykład kopii w wersji 2 z poprawkami i własnymi atrakcjami", () => {
    const wynik = wczytane(odczytajKopie(JSON.stringify(przykladKopii2), PUSTO, licznikId()));
    expect(wynik.podroze.map(({ id }) => id)).toEqual(["przyklad-dolina-klodzka"]);
    expect(wynik.podroze[0]?.dni[0]?.punkty[1]?.atrakcjaId).toBe("wlasna-pijalnia");
    expect(wynik.poprawki).toEqual([CENY_SZCZELINCA]);
    expect(wynik.wlasne).toEqual([PIJALNIA]);
    expect(wynik.uszkodzone + wynik.uszkodzoneDane).toBe(0);
  });

  it("kopia bez podróży, z samymi poprawkami i własnymi atrakcjami, też się zapisuje i wczytuje", () => {
    const zawartosc = { podroze: [], poprawki: [CENY_SZCZELINCA], wlasne: [PIJALNIA] };
    const tekst = JSON.stringify(kopiaZPodrozy(zawartosc, new Date("2027-03-02T08:00:00.000Z")));
    const wynik = wczytane(odczytajKopie(tekst, PUSTO, licznikId()));
    expect({ podroze: wynik.podroze, poprawki: wynik.poprawki, wlasne: wynik.wlasne }).toEqual(
      zawartosc,
    );
  });

  it("poprawka z nowszą datą sprawdzenia wygrywa z tą w aplikacji", () => {
    const starsza = { ...CENY_SZCZELINCA, sprawdzono: "2027-01-10" };
    const wynik = wczytane(
      odczytajKopie(
        JSON.stringify(przykladKopii2),
        istniejace({ poprawki: [starsza] }),
        licznikId(),
      ),
    );
    expect(wynik.poprawki).toEqual([CENY_SZCZELINCA]);
    expect(wynik.pominietePoprawki).toBe(0);
  });

  it("poprawka starsza albo z tą samą datą co w aplikacji jest pomijana i liczona", () => {
    for (const sprawdzono of ["2027-03-01", "2027-05-20"]) {
      const wAplikacji = { ...CENY_SZCZELINCA, wartosc: [], sprawdzono };
      const wynik = wczytane(
        odczytajKopie(
          JSON.stringify(przykladKopii2),
          istniejace({ poprawki: [wAplikacji] }),
          licznikId(),
        ),
      );
      expect(wynik.poprawki).toEqual([]);
      expect(wynik.pominietePoprawki).toBe(1);
    }
  });

  it("poprawka innego pola tej samej atrakcji nie blokuje wczytania", () => {
    const parking: Poprawka = { ...CENY_SZCZELINCA, pole: "parking", wartosc: "Karłów" };
    const wynik = wczytane(
      odczytajKopie(
        JSON.stringify(przykladKopii2),
        istniejace({ poprawki: [{ ...parking, sprawdzono: "2027-12-01" }] }),
        licznikId(),
      ),
    );
    expect(wynik.poprawki).toEqual([CENY_SZCZELINCA]);
  });

  it("z dwóch poprawek tego samego pola w pliku zostaje nowsza", () => {
    const nowsza = {
      ...CENY_SZCZELINCA,
      wartosc: [{ nazwa: "Normalny", zl: 20 }],
      sprawdzono: "2027-04-01",
    };
    const plik = {
      ...przykladKopii2,
      poprawki: [
        { wersjaFormatu: 1, poprawka: CENY_SZCZELINCA },
        { wersjaFormatu: 1, poprawka: nowsza },
        { wersjaFormatu: 1, poprawka: CENY_SZCZELINCA },
      ],
    };
    const wynik = wczytane(odczytajKopie(JSON.stringify(plik), PUSTO, licznikId()));
    expect(wynik.poprawki).toEqual([nowsza]);
    expect(wynik.pominietePoprawki).toBe(2);
  });

  it("własna atrakcja o id już w aplikacji jest pomijana jako ta sama", () => {
    const wynik = wczytane(
      odczytajKopie(
        JSON.stringify(przykladKopii2),
        istniejace({ idWlasnych: ["wlasna-pijalnia"] }),
        licznikId(),
      ),
    );
    expect(wynik.wlasne).toEqual([]);
    expect(wynik.pominieteWlasne).toBe(1);
  });

  it("pomija uszkodzone poprawki i własne atrakcje i liczy je osobno od podróży", () => {
    const plik = {
      ...przykladKopii2,
      poprawki: [
        { wersjaFormatu: 1, poprawka: { ...CENY_SZCZELINCA, sprawdzono: "2027-02-30" } },
        ...przykladKopii2.poprawki,
      ],
      atrakcjeWlasne: [
        { wersjaFormatu: 1, atrakcja: { id: "x" } },
        ...przykladKopii2.atrakcjeWlasne,
      ],
    };
    const wynik = wczytane(odczytajKopie(JSON.stringify(plik), PUSTO, licznikId()));
    expect(wynik.uszkodzone).toBe(0);
    expect(wynik.uszkodzoneDane).toBe(2);
    expect(wynik.poprawki).toEqual([CENY_SZCZELINCA]);
    expect(wynik.wlasne).toEqual([PIJALNIA]);
  });

  it("nazwa pliku zawiera dzień utworzenia według czasu lokalnego", () => {
    expect(nazwaPlikuKopii(new Date(2026, 0, 5, 23, 30))).toBe("globtroter-kopia-2026-01-05.json");
  });
});

describe("opis wczytania", () => {
  it("podaje liczbę wczytanych z odmianą", () => {
    expect(opisWczytania({ dodane: 1, uszkodzone: 0 })).toBe("Wczytano 1 podróż.");
    expect(opisWczytania({ dodane: 2, uszkodzone: 0 })).toBe("Wczytano 2 podróże.");
    expect(opisWczytania({ dodane: 5, uszkodzone: 0 })).toBe("Wczytano 5 podróży.");
  });

  it("dopisuje pominięte uszkodzone", () => {
    expect(opisWczytania({ dodane: 2, uszkodzone: 1 })).toBe(
      "Wczytano 2 podróże. Pominięto 1 uszkodzoną.",
    );
    expect(opisWczytania({ dodane: 0, uszkodzone: 3 })).toBe(
      "Nie wczytano żadnej podróży. Pominięto 3 uszkodzone.",
    );
    expect(opisWczytania({ dodane: 1, uszkodzone: 5 })).toBe(
      "Wczytano 1 podróż. Pominięto 5 uszkodzonych.",
    );
  });

  it("mówi, gdy w pliku nie było podróży", () => {
    expect(opisWczytania({ dodane: 0, uszkodzone: 0 })).toBe("W pliku nie ma żadnej podróży.");
  });

  it("wymienia wczytane poprawki i własne atrakcje", () => {
    expect(opisWczytania({ dodane: 1, uszkodzone: 0, poprawki: 2, wlasne: 1 })).toBe(
      "Wczytano 1 podróż, 2 poprawki danych i 1 własną atrakcję.",
    );
    expect(opisWczytania({ dodane: 0, uszkodzone: 0, poprawki: 5 })).toBe(
      "Wczytano 5 poprawek danych.",
    );
    expect(opisWczytania({ dodane: 0, uszkodzone: 0, wlasne: 3 })).toBe(
      "Wczytano 3 własne atrakcje.",
    );
  });

  it("mówi, ile uszkodzonych podróży i wpisów danych pominięto", () => {
    expect(opisWczytania({ dodane: 1, uszkodzone: 1, poprawki: 1, uszkodzoneDane: 2 })).toBe(
      "Wczytano 1 podróż i 1 poprawkę danych. Pominięto uszkodzone: 1 podróż i 2 wpisy danych atrakcji.",
    );
    expect(opisWczytania({ dodane: 1, uszkodzone: 0, uszkodzoneDane: 5 })).toBe(
      "Wczytano 1 podróż. Pominięto uszkodzone: 5 wpisów danych atrakcji.",
    );
  });

  it("mówi, co pominięto, bo w aplikacji jest aktualniejsze albo to samo", () => {
    expect(opisWczytania({ dodane: 0, uszkodzone: 0, pominietePoprawki: 1 })).toBe(
      "Nie wczytano nic nowego. Pominięto 1 poprawkę: w aplikacji jest nowsza albo z tą samą datą sprawdzenia.",
    );
    expect(
      opisWczytania({ dodane: 1, uszkodzone: 0, pominietePoprawki: 2, pominieteWlasne: 1 }),
    ).toBe(
      "Wczytano 1 podróż. Pominięto 2 poprawki: w aplikacji są nowsze albo z tą samą datą sprawdzenia. Pominięto 1 własną atrakcję: już jest w aplikacji.",
    );
    expect(opisWczytania({ dodane: 0, uszkodzone: 0, pominieteWlasne: 2 })).toBe(
      "Nie wczytano nic nowego. Pominięto 2 własne atrakcje: już są w aplikacji.",
    );
  });
});
