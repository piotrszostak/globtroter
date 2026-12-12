import { liczbaZRzeczownikiem } from "./odmiana";
import type { Podroz } from "./podroz";
import { dokumentZPodrozy, podrozZDokumentu, type DokumentPodrozy } from "./zapis-podrozy";

const RODZAJ_KOPII = "globtroter-kopia";

/** Podnoś przy zmianie kształtu pliku kopii i dopisz odczyt starej wersji z testem na stałym przykładzie. */
export const WERSJA_KOPII = 1;

export type KopiaPodrozy = {
  rodzaj: typeof RODZAJ_KOPII;
  wersjaKopii: typeof WERSJA_KOPII;
  utworzono: string;
  podroze: DokumentPodrozy[];
};

export type WynikOdczytuKopii = { podroze: Podroz[]; uszkodzone: number } | { blad: string };

export function kopiaZPodrozy(podroze: Podroz[], utworzono: Date): KopiaPodrozy {
  return {
    rodzaj: RODZAJ_KOPII,
    wersjaKopii: WERSJA_KOPII,
    utworzono: utworzono.toISOString(),
    podroze: podroze.map(dokumentZPodrozy),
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
 */
export function odczytajKopie(
  tekst: string,
  istniejaceId: Iterable<string>,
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

  const zajete = new Set(istniejaceId);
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
  return { podroze, uszkodzone };
}

const PODROZE = { jeden: "podróż", kilka: "podróże", wiele: "podróży" };
const USZKODZONE = { jeden: "uszkodzoną", kilka: "uszkodzone", wiele: "uszkodzonych" };

export function opisWczytania({
  dodane,
  uszkodzone,
}: {
  dodane: number;
  uszkodzone: number;
}): string {
  if (dodane === 0 && uszkodzone === 0) return "W pliku nie ma żadnej podróży.";
  const wczytane =
    dodane === 0
      ? "Nie wczytano żadnej podróży."
      : `Wczytano ${liczbaZRzeczownikiem(dodane, PODROZE)}.`;
  return uszkodzone === 0
    ? wczytane
    : `${wczytane} Pominięto ${liczbaZRzeczownikiem(uszkodzone, USZKODZONE)}.`;
}

function dokumentyZPliku(dane: unknown): { lista: unknown[] } | { blad: string } {
  const obcy = { blad: "Ten plik nie jest kopią Globtrotera." };
  if (typeof dane !== "object" || dane === null || Array.isArray(dane)) return obcy;
  const obiekt = dane as Record<string, unknown>;
  if ("wersjaFormatu" in obiekt && "podroz" in obiekt) return { lista: [obiekt] };
  if (obiekt.rodzaj !== RODZAJ_KOPII) return obcy;
  if (typeof obiekt.wersjaKopii === "number" && obiekt.wersjaKopii > WERSJA_KOPII) {
    return {
      blad: "Ta kopia pochodzi z nowszej wersji Globtrotera. Odśwież aplikację i spróbuj ponownie.",
    };
  }
  if (obiekt.wersjaKopii !== WERSJA_KOPII || !Array.isArray(obiekt.podroze)) return obcy;
  return { lista: obiekt.podroze };
}

function wolneId(zajete: Set<string>, noweId: () => string): string {
  let id = noweId();
  while (zajete.has(id)) id = noweId();
  return id;
}
