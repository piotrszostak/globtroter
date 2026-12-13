import { liczbaZRzeczownikiem } from "./odmiana";
import { kluczPoprawki, type Poprawka, type WlasnaAtrakcja } from "./poprawki";
import type { Podroz } from "./podroz";
import {
  dokumentZPoprawki,
  dokumentZWlasnej,
  poprawkaZDokumentu,
  wlasnaZDokumentu,
  type DokumentPoprawki,
  type DokumentWlasnej,
} from "./zapis-poprawek";
import { dokumentZPodrozy, podrozZDokumentu, type DokumentPodrozy } from "./zapis-podrozy";

const RODZAJ_KOPII = "globtroter-kopia";

/** Podnoś przy zmianie kształtu pliku kopii i dopisz odczyt starej wersji z testem na stałym przykładzie. */
export const WERSJA_KOPII = 2;

/** Wersja 1 miała tylko `podroze`; wersja 2 dodała poprawki danych i własne atrakcje. */
export type KopiaPodrozy = {
  rodzaj: typeof RODZAJ_KOPII;
  wersjaKopii: typeof WERSJA_KOPII;
  utworzono: string;
  podroze: DokumentPodrozy[];
  poprawki: DokumentPoprawki[];
  atrakcjeWlasne: DokumentWlasnej[];
};

export type ZawartoscKopii = { podroze: Podroz[]; poprawki: Poprawka[]; wlasne: WlasnaAtrakcja[] };

/** To, co już jest w aplikacji: potrzebne, żeby wczytanie niczego nie nadpisało ani nie zdublowało. */
export type IstniejaceDane = {
  idPodrozy: Iterable<string>;
  poprawki: Poprawka[];
  idWlasnych: Iterable<string>;
};

/**
 * `poprawki` to poprawki do zapisania: każda zastępuje w aplikacji tę o tym samym `kluczPoprawki`.
 * `uszkodzone` liczy podróże, `uszkodzoneDane` poprawki i własne atrakcje.
 */
export type WczytanaKopia = ZawartoscKopii & {
  uszkodzone: number;
  uszkodzoneDane: number;
  pominietePoprawki: number;
  pominieteWlasne: number;
};

export type WynikOdczytuKopii = WczytanaKopia | { blad: string };

export function kopiaZPodrozy(
  { podroze, poprawki, wlasne }: ZawartoscKopii,
  utworzono: Date,
): KopiaPodrozy {
  return {
    rodzaj: RODZAJ_KOPII,
    wersjaKopii: WERSJA_KOPII,
    utworzono: utworzono.toISOString(),
    podroze: podroze.map(dokumentZPodrozy),
    poprawki: poprawki.map(dokumentZPoprawki),
    atrakcjeWlasne: wlasne.map(dokumentZWlasnej),
  };
}

export function nazwaPlikuKopii(utworzono: Date): string {
  const miesiac = String(utworzono.getMonth() + 1).padStart(2, "0");
  const dzien = String(utworzono.getDate()).padStart(2, "0");
  return `${RODZAJ_KOPII}-${utworzono.getFullYear()}-${miesiac}-${dzien}.json`;
}

/**
 * Nic nie nadpisuje: podróż o id już zajętym (w aplikacji albo wcześniej w tym samym pliku)
 * dostaje nowe id z `noweId` i nazwę „… (kopia)”. Uszkodzone podróże są pomijane i liczone.
 * Przyjmuje też plik z jedną zapisaną podróżą (kształt zapisu z bazy).
 * Poprawka wchodzi tylko z nowszą datą sprawdzenia niż ta o tym samym kluczu (przy równej zostaje
 * obecna); własna atrakcja o zajętym id to ta sama atrakcja, więc jest pomijana.
 */
export function odczytajKopie(
  tekst: string,
  istniejace: IstniejaceDane,
  noweId: () => string,
): WynikOdczytuKopii {
  let dane: unknown;
  try {
    dane = JSON.parse(tekst);
  } catch {
    return { blad: "Tego pliku nie da się odczytać: to nie jest kopia Globtrotera." };
  }
  const dokumenty = dokumentyZPliku(dane);
  if ("blad" in dokumenty) return dokumenty;

  const zajete = new Set(istniejace.idPodrozy);
  const podroze: Podroz[] = [];
  let uszkodzone = 0;
  for (const dokument of dokumenty.lista) {
    let podroz: Podroz;
    try {
      podroz = podrozZDokumentu(dokument);
    } catch {
      uszkodzone += 1;
      continue;
    }
    if (zajete.has(podroz.id)) {
      podroz = { ...podroz, id: wolneId(zajete, noweId), nazwa: `${podroz.nazwa} (kopia)` };
    }
    zajete.add(podroz.id);
    podroze.push(podroz);
  }
  const poprawki = wybierzPoprawki(dokumenty.poprawki, istniejace.poprawki);
  const wlasne = wybierzWlasne(dokumenty.wlasne, istniejace.idWlasnych);
  return {
    podroze,
    poprawki: poprawki.lista,
    wlasne: wlasne.lista,
    uszkodzone,
    uszkodzoneDane: poprawki.uszkodzone + wlasne.uszkodzone,
    pominietePoprawki: poprawki.pominiete,
    pominieteWlasne: wlasne.pominiete,
  };
}

type Wybor<T> = { lista: T[]; uszkodzone: number; pominiete: number };

function wybierzPoprawki(dokumenty: unknown[], wAplikacji: Poprawka[]): Wybor<Poprawka> {
  const obecne = new Map(wAplikacji.map((poprawka) => [kluczPoprawki(poprawka), poprawka]));
  const nowe = new Map<string, Poprawka>();
  let uszkodzone = 0;
  let pominiete = 0;
  for (const dokument of dokumenty) {
    let poprawka: Poprawka;
    try {
      poprawka = poprawkaZDokumentu(dokument);
    } catch {
      uszkodzone += 1;
      continue;
    }
    const klucz = kluczPoprawki(poprawka);
    const rywalka = nowe.get(klucz) ?? obecne.get(klucz);
    // Daty RRRR-MM-DD porównują się poprawnie jako tekst.
    if (rywalka && poprawka.sprawdzono <= rywalka.sprawdzono) {
      pominiete += 1;
      continue;
    }
    if (nowe.has(klucz)) pominiete += 1;
    nowe.set(klucz, poprawka);
  }
  return { lista: [...nowe.values()], uszkodzone, pominiete };
}

function wybierzWlasne(
  dokumenty: unknown[],
  idWAplikacji: Iterable<string>,
): Wybor<WlasnaAtrakcja> {
  const zajete = new Set(idWAplikacji);
  const lista: WlasnaAtrakcja[] = [];
  let uszkodzone = 0;
  let pominiete = 0;
  for (const dokument of dokumenty) {
    let atrakcja: WlasnaAtrakcja;
    try {
      atrakcja = wlasnaZDokumentu(dokument);
    } catch {
      uszkodzone += 1;
      continue;
    }
    if (zajete.has(atrakcja.id)) {
      pominiete += 1;
      continue;
    }
    zajete.add(atrakcja.id);
    lista.push(atrakcja);
  }
  return { lista, uszkodzone, pominiete };
}

const PODROZE = { jeden: "podróż", kilka: "podróże", wiele: "podróży" };
const USZKODZONE = { jeden: "uszkodzoną", kilka: "uszkodzone", wiele: "uszkodzonych" };
const POPRAWKI_DANYCH = {
  jeden: "poprawkę danych",
  kilka: "poprawki danych",
  wiele: "poprawek danych",
};
const POPRAWKI = { jeden: "poprawkę", kilka: "poprawki", wiele: "poprawek" };
const WLASNE = { jeden: "własną atrakcję", kilka: "własne atrakcje", wiele: "własnych atrakcji" };
const WPISY_DANYCH = {
  jeden: "wpis danych atrakcji",
  kilka: "wpisy danych atrakcji",
  wiele: "wpisów danych atrakcji",
};

export type LiczbyWczytania = {
  /** Wczytane podróże. */
  dodane: number;
  /** Uszkodzone podróże. */
  uszkodzone: number;
  poprawki?: number;
  wlasne?: number;
  /** Uszkodzone poprawki i własne atrakcje razem. */
  uszkodzoneDane?: number;
  pominietePoprawki?: number;
  pominieteWlasne?: number;
};

export function opisWczytania({
  dodane,
  uszkodzone,
  poprawki = 0,
  wlasne = 0,
  uszkodzoneDane = 0,
  pominietePoprawki = 0,
  pominieteWlasne = 0,
}: LiczbyWczytania): string {
  const pominiete = uszkodzone + uszkodzoneDane + pominietePoprawki + pominieteWlasne;
  if (dodane + poprawki + wlasne + pominiete === 0) return "W pliku nie ma żadnej podróży.";

  const wczytaneCzesci = [
    dodane > 0 ? liczbaZRzeczownikiem(dodane, PODROZE) : null,
    poprawki > 0 ? liczbaZRzeczownikiem(poprawki, POPRAWKI_DANYCH) : null,
    wlasne > 0 ? liczbaZRzeczownikiem(wlasne, WLASNE) : null,
  ].filter((czesc) => czesc !== null);
  let wczytane: string;
  if (wczytaneCzesci.length > 0) wczytane = `Wczytano ${wyliczenie(wczytaneCzesci)}.`;
  else if (uszkodzoneDane + pominietePoprawki + pominieteWlasne > 0) {
    wczytane = "Nie wczytano nic nowego.";
  } else wczytane = "Nie wczytano żadnej podróży.";

  const zdania = [wczytane];
  if (uszkodzoneDane > 0) {
    const czesci = [
      uszkodzone > 0 ? liczbaZRzeczownikiem(uszkodzone, PODROZE) : null,
      liczbaZRzeczownikiem(uszkodzoneDane, WPISY_DANYCH),
    ].filter((czesc) => czesc !== null);
    zdania.push(`Pominięto uszkodzone: ${wyliczenie(czesci)}.`);
  } else if (uszkodzone > 0) {
    zdania.push(`Pominięto ${liczbaZRzeczownikiem(uszkodzone, USZKODZONE)}.`);
  }
  if (pominietePoprawki > 0) {
    const powod =
      pominietePoprawki === 1
        ? "w aplikacji jest nowsza albo z tą samą datą sprawdzenia"
        : "w aplikacji są nowsze albo z tą samą datą sprawdzenia";
    zdania.push(`Pominięto ${liczbaZRzeczownikiem(pominietePoprawki, POPRAWKI)}: ${powod}.`);
  }
  if (pominieteWlasne > 0) {
    const powod = pominieteWlasne === 1 ? "już jest w aplikacji" : "już są w aplikacji";
    zdania.push(`Pominięto ${liczbaZRzeczownikiem(pominieteWlasne, WLASNE)}: ${powod}.`);
  }
  return zdania.join(" ");
}

function wyliczenie(czesci: string[]): string {
  if (czesci.length <= 1) return czesci.join("");
  return `${czesci.slice(0, -1).join(", ")} i ${czesci.at(-1)}`;
}

type DokumentyKopii = { lista: unknown[]; poprawki: unknown[]; wlasne: unknown[] };

function dokumentyZPliku(dane: unknown): DokumentyKopii | { blad: string } {
  const obcy = { blad: "Ten plik nie jest kopią Globtrotera." };
  if (typeof dane !== "object" || dane === null || Array.isArray(dane)) return obcy;
  const obiekt = dane as Record<string, unknown>;
  if ("wersjaFormatu" in obiekt && "podroz" in obiekt) {
    return { lista: [obiekt], poprawki: [], wlasne: [] };
  }
  if (obiekt.rodzaj !== RODZAJ_KOPII) return obcy;
  if (typeof obiekt.wersjaKopii === "number" && obiekt.wersjaKopii > WERSJA_KOPII) {
    return {
      blad: "Ta kopia pochodzi z nowszej wersji Globtrotera. Odśwież aplikację i spróbuj ponownie.",
    };
  }
  if (!Array.isArray(obiekt.podroze)) return obcy;
  if (obiekt.wersjaKopii === 1) return { lista: obiekt.podroze, poprawki: [], wlasne: [] };
  if (
    obiekt.wersjaKopii !== WERSJA_KOPII ||
    !Array.isArray(obiekt.poprawki) ||
    !Array.isArray(obiekt.atrakcjeWlasne)
  ) {
    return obcy;
  }
  return { lista: obiekt.podroze, poprawki: obiekt.poprawki, wlasne: obiekt.atrakcjeWlasne };
}

function wolneId(zajete: Set<string>, noweId: () => string): string {
  let id = noweId();
  while (zajete.has(id)) id = noweId();
  return id;
}
