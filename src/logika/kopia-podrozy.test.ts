import { describe, expect, it } from "vitest";
import {
  kopiaZPodrozy,
  nazwaPlikuKopii,
  odczytajKopie,
  opisWczytania,
  type WynikOdczytuKopii,
} from "./kopia-podrozy";
import przykladKopii from "./przyklady/kopia-wersja-1.json";
import przykladPodrozy from "./przyklady/podroz-wersja-1.json";
import { podrozZDokumentu } from "./zapis-podrozy";

function licznikId(): () => string {
  let numer = 0;
  return () => `nowe-${++numer}`;
}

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
    const wynik = wczytane(odczytajKopie(JSON.stringify(przykladKopii), [], licznikId()));
    expect(wynik.uszkodzone).toBe(0);
    expect(wynik.podroze.map(({ id, nazwa }) => ({ id, nazwa }))).toEqual([
      { id: "przyklad-dolina-klodzka", nazwa: "Dolina Kłodzka" },
      { id: "przyklad-hel", nazwa: "Hel w sierpniu" },
    ]);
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
    const podroze = wczytane(odczytajKopie(JSON.stringify(przykladKopii), [], licznikId())).podroze;
    const tekst = JSON.stringify(kopiaZPodrozy(podroze, new Date("2026-12-12T10:00:00.000Z")));
    expect(wczytane(odczytajKopie(tekst, [], licznikId())).podroze).toEqual(podroze);
  });

  it("kopia ma znacznik, wersję i datę utworzenia", () => {
    const podroz = podrozZDokumentu(przykladPodrozy);
    expect(kopiaZPodrozy([podroz], new Date("2026-12-12T10:00:00.000Z"))).toEqual({
      rodzaj: "globtroter-kopia",
      wersjaKopii: 1,
      utworzono: "2026-12-12T10:00:00.000Z",
      podroze: [przykladPodrozy],
    });
  });

  it("podróż o zajętym id dodaje jako kopię z nowym id, nic nie nadpisując", () => {
    const wynik = wczytane(
      odczytajKopie(JSON.stringify(przykladKopii), ["przyklad-hel"], licznikId()),
    );
    expect(wynik.podroze.map(({ id, nazwa }) => ({ id, nazwa }))).toEqual([
      { id: "przyklad-dolina-klodzka", nazwa: "Dolina Kłodzka" },
      { id: "nowe-1", nazwa: "Hel w sierpniu (kopia)" },
    ]);
    expect(wynik.podroze[1]?.dni).toEqual(przykladKopii.podroze[1]?.podroz.dni);
  });

  it("dwie podróże o tym samym id w jednym pliku dostają różne id", () => {
    const plik = { ...przykladKopii, podroze: [przykladPodrozy, przykladPodrozy] };
    const wynik = wczytane(odczytajKopie(JSON.stringify(plik), [], licznikId()));
    expect(wynik.podroze.map(({ id, nazwa }) => ({ id, nazwa }))).toEqual([
      { id: "przyklad-dolina-klodzka", nazwa: "Dolina Kłodzka" },
      { id: "nowe-1", nazwa: "Dolina Kłodzka (kopia)" },
    ]);
  });

  it("nowe id też nie może być zajęte", () => {
    const wynik = wczytane(
      odczytajKopie(JSON.stringify(przykladKopii), ["przyklad-hel", "nowe-1"], licznikId()),
    );
    expect(wynik.podroze[1]?.id).toBe("nowe-2");
  });

  it("pomija uszkodzoną podróż w środku listy i liczy ją", () => {
    const [pierwsza, druga] = przykladKopii.podroze;
    const plik = {
      ...przykladKopii,
      podroze: [pierwsza, { wersjaFormatu: 1, podroz: { id: "x" } }, druga],
    };
    const wynik = wczytane(odczytajKopie(JSON.stringify(plik), [], licznikId()));
    expect(wynik.uszkodzone).toBe(1);
    expect(wynik.podroze.map(({ id }) => id)).toEqual(["przyklad-dolina-klodzka", "przyklad-hel"]);
  });

  it("przyjmuje też plik z jedną zapisaną podróżą", () => {
    const wynik = wczytane(odczytajKopie(JSON.stringify(przykladPodrozy), [], licznikId()));
    expect(wynik).toEqual({ podroze: [podrozZDokumentu(przykladPodrozy)], uszkodzone: 0 });
  });

  it("plik, który nie jest JSON-em, odrzuca z polskim komunikatem", () => {
    expect(blad(odczytajKopie("to nie jest json {", [], licznikId()))).toBe(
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
    ]) {
      expect(blad(odczytajKopie(tekst, [], licznikId()))).toBe(
        "Ten plik nie jest kopią Globtrotera.",
      );
    }
  });

  it("kopię z nowszej wersji odrzuca z prośbą o aktualizację", () => {
    const plik = { ...przykladKopii, wersjaKopii: 2 };
    expect(blad(odczytajKopie(JSON.stringify(plik), [], licznikId()))).toBe(
      "Ta kopia pochodzi z nowszej wersji Globtrotera. Odśwież aplikację i spróbuj ponownie.",
    );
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
});
