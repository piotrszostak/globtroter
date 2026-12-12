import { minutyOdPolnocy } from "./bilet-godzinowy";
import type { GodzinyPoprawki, Poprawka, WlasnaAtrakcja } from "./poprawki";
import type {
  Bilet,
  Cena,
  Data,
  DzienRoku,
  DzienTygodnia,
  OknoOtwarcia,
  PozaSezonem,
  Zamkniecie,
} from "./region";

/** Podnoś przy każdej zmianie kształtu i dopisz odczyt starej wersji z testem na stałym przykładzie. */
export const WERSJA_POPRAWEK = 1;

export type DokumentPoprawki = { wersjaFormatu: typeof WERSJA_POPRAWEK; poprawka: Poprawka };
export type DokumentWlasnej = { wersjaFormatu: typeof WERSJA_POPRAWEK; atrakcja: WlasnaAtrakcja };

export function dokumentZPoprawki(poprawka: Poprawka): DokumentPoprawki {
  return { wersjaFormatu: WERSJA_POPRAWEK, poprawka };
}

export function dokumentZWlasnej(atrakcja: WlasnaAtrakcja): DokumentWlasnej {
  return { wersjaFormatu: WERSJA_POPRAWEK, atrakcja };
}

type Obiekt = Record<string, unknown>;

function blad(opis: string): never {
  throw new Error(`Zapis poprawki: ${opis}`);
}

function obiekt(wartosc: unknown, pole: string): Obiekt {
  if (typeof wartosc !== "object" || wartosc === null || Array.isArray(wartosc)) {
    blad(`${pole} nie jest obiektem`);
  }
  return wartosc as Obiekt;
}

function lista(wartosc: unknown, pole: string): unknown[] {
  if (!Array.isArray(wartosc)) blad(`${pole} nie jest listą`);
  return wartosc;
}

function tekst(wartosc: unknown, pole: string): string {
  if (typeof wartosc !== "string" || wartosc.trim() === "") blad(`brak pola ${pole}`);
  return wartosc;
}

function wDokumencie(dokument: unknown, klucz: string): Obiekt {
  const calosc = obiekt(dokument, "zapis");
  if (calosc.wersjaFormatu !== WERSJA_POPRAWEK) {
    blad(`nieznana wersja formatu ${String(calosc.wersjaFormatu)}`);
  }
  return obiekt(calosc[klucz], klucz);
}

function data(wartosc: unknown, pole: string): Data {
  const napis = tekst(wartosc, pole);
  const czas = Date.parse(`${napis}T00:00:00Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(napis) ||
    Number.isNaN(czas) ||
    new Date(czas).toISOString().slice(0, 10) !== napis
  ) {
    blad(`zła data w ${pole}: ${napis}`);
  }
  return napis;
}

function dzienRoku(wartosc: unknown, pole: string): DzienRoku {
  const napis = tekst(wartosc, pole);
  // 2024 jest przestępny, więc 02-29 też przechodzi.
  if (!/^\d{2}-\d{2}$/.test(napis)) blad(`zły dzień roku w ${pole}: ${napis}`);
  data(`2024-${napis}`, pole);
  return napis;
}

function godzina(wartosc: unknown, pole: string): string {
  const napis = tekst(wartosc, pole);
  try {
    minutyOdPolnocy(napis);
  } catch {
    blad(`zła godzina w ${pole}: ${napis}`);
  }
  return napis;
}

function okno(wartosc: unknown): OknoOtwarcia {
  const pola = obiekt(wartosc, "okno");
  const wynik: OknoOtwarcia = {
    od: dzienRoku(pola.od, "okno.od"),
    do: dzienRoku(pola.do, "okno.do"),
    otwarcie: godzina(pola.otwarcie, "okno.otwarcie"),
    zamkniecie: godzina(pola.zamkniecie, "okno.zamkniecie"),
  };
  if (pola.ostatnieWejscie !== undefined) {
    wynik.ostatnieWejscie = godzina(pola.ostatnieWejscie, "okno.ostatnieWejscie");
  }
  return wynik;
}

function powod(pola: Obiekt): { powod?: string } {
  return pola.powod === undefined ? {} : { powod: tekst(pola.powod, "zamkniecie.powod") };
}

function zamkniecie(wartosc: unknown): Zamkniecie {
  const pola = obiekt(wartosc, "zamkniecie");
  switch (pola.rodzaj) {
    case "dzien-tygodnia": {
      const dzien = pola.dzien;
      if (typeof dzien !== "number" || !Number.isInteger(dzien) || dzien < 1 || dzien > 7) {
        blad("zły dzień tygodnia");
      }
      return {
        rodzaj: "dzien-tygodnia",
        dzien: dzien as DzienTygodnia,
        ...(pola.od === undefined ? {} : { od: dzienRoku(pola.od, "zamkniecie.od") }),
        ...(pola.do === undefined ? {} : { do: dzienRoku(pola.do, "zamkniecie.do") }),
      };
    }
    case "daty":
      return {
        rodzaj: "daty",
        od: data(pola.od, "zamkniecie.od"),
        do: data(pola.do, "zamkniecie.do"),
        ...powod(pola),
      };
    case "dzien-roku":
      return {
        rodzaj: "dzien-roku",
        dzien: dzienRoku(pola.dzien, "zamkniecie.dzien"),
        ...powod(pola),
      };
    default:
      return blad(`nieznany rodzaj zamknięcia ${String(pola.rodzaj)}`);
  }
}

function pozaSezonem(wartosc: unknown): PozaSezonem | null {
  if (wartosc === null) return null;
  const pola = obiekt(wartosc, "pozaSezonem");
  if (typeof pola.dojazdZamkniety !== "boolean") blad("pozaSezonem.dojazdZamkniety");
  return {
    od: dzienRoku(pola.od, "pozaSezonem.od"),
    do: dzienRoku(pola.do, "pozaSezonem.do"),
    dojazdZamkniety: pola.dojazdZamkniety,
  };
}

function godziny(wartosc: unknown): GodzinyPoprawki {
  const pola = obiekt(wartosc, "godziny");
  return {
    okna: lista(pola.okna, "okna").map(okno),
    zamkniecia: lista(pola.zamkniecia, "zamkniecia").map(zamkniecie),
    pozaSezonem: pozaSezonem(pola.pozaSezonem),
  };
}

function cena(wartosc: unknown): Cena {
  const pola = obiekt(wartosc, "cena");
  if (typeof pola.zl !== "number" || !Number.isFinite(pola.zl) || pola.zl < 0) blad("zła cena");
  return { nazwa: tekst(pola.nazwa, "cena.nazwa"), zl: pola.zl };
}

const RODZAJE_BILETU: Bilet["rodzaj"][] = ["godzinowy", "wolne-wejscie", "bez-biletu"];
const REZERWACJE: Bilet["rezerwacja"][] = ["wymagana", "zalecana", "brak"];

function bilet(wartosc: unknown): Bilet {
  const pola = obiekt(wartosc, "bilet");
  const rodzaj = RODZAJE_BILETU.find((znany) => znany === pola.rodzaj);
  const rezerwacja = REZERWACJE.find((znana) => znana === pola.rezerwacja);
  if (!rodzaj || !rezerwacja) blad("zły bilet");
  return { rodzaj, rezerwacja };
}

/** Odczyt poprawki z bazy albo z kopii w pliku. Rzuca błąd przy nieznanej wersji albo uszkodzonych danych. */
export function poprawkaZDokumentu(dokument: unknown): Poprawka {
  const pola = wDokumencie(dokument, "poprawka");
  const wspolne = {
    regionId: tekst(pola.regionId, "regionId"),
    atrakcjaId: tekst(pola.atrakcjaId, "atrakcjaId"),
    zrodlo: tekst(pola.zrodlo, "zrodlo"),
    sprawdzono: data(pola.sprawdzono, "sprawdzono"),
  };
  switch (pola.pole) {
    case "godziny":
      return { ...wspolne, pole: "godziny", wartosc: godziny(pola.wartosc) };
    case "ceny":
      return { ...wspolne, pole: "ceny", wartosc: lista(pola.wartosc, "ceny").map(cena) };
    case "wejscie": {
      const wejscie = obiekt(pola.wartosc, "wejscie");
      return {
        ...wspolne,
        pole: "wejscie",
        wartosc: {
          bilet: bilet(wejscie.bilet),
          limit: wejscie.limit === null ? null : tekst(wejscie.limit, "limit"),
        },
      };
    }
    case "parking":
      return { ...wspolne, pole: "parking", wartosc: tekst(pola.wartosc, "parking") };
    case "zasady":
      return {
        ...wspolne,
        pole: "zasady",
        wartosc: lista(pola.wartosc, "zasady").map((zasada) => tekst(zasada, "zasada")),
      };
    default:
      return blad(`nieznane pole ${String(pola.pole)}`);
  }
}

export function wlasnaZDokumentu(dokument: unknown): WlasnaAtrakcja {
  const pola = wDokumencie(dokument, "atrakcja");
  if (typeof pola.miejscowosc !== "string") blad("brak pola miejscowosc");
  return {
    id: tekst(pola.id, "id"),
    regionId: tekst(pola.regionId, "regionId"),
    nazwa: tekst(pola.nazwa, "nazwa"),
    miejscowosc: pola.miejscowosc,
    utworzono: data(pola.utworzono, "utworzono"),
  };
}
