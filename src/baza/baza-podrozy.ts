import type { Podroz } from "../logika/podroz";
import { kluczPoprawki, type Poprawka, type WlasnaAtrakcja } from "../logika/poprawki";
import {
  dokumentZPoprawki,
  dokumentZWlasnej,
  poprawkaZDokumentu,
  wlasnaZDokumentu,
} from "../logika/zapis-poprawek";
import { dokumentZPodrozy, podrozZDokumentu } from "../logika/zapis-podrozy";

const NAZWA_BAZY = "globtroter";
/** 1: podróże; 2: poprawki danych i własne atrakcje (podróże bez zmian). */
const WERSJA_BAZY = 2;
const MAGAZYN_PODROZY = "podroze";
const MAGAZYN_POPRAWEK = "poprawki";
const MAGAZYN_WLASNYCH = "atrakcje-wlasne";

export type Wczytane<T> = { lista: T[]; uszkodzone: number };
export type WczytanePodroze = { podroze: Podroz[]; uszkodzone: number };

/** Uszkodzony albo nieznany zapis jest pomijany i liczony, żeby nie ukrywał pozostałych. */
async function wczytajWszystko<T>(
  magazyn: string,
  odczyt: (dokument: unknown) => T,
): Promise<Wczytane<T>> {
  const dokumenty = await naBazie((baza) =>
    wynikZadania<unknown[]>(baza.transaction(magazyn).objectStore(magazyn).getAll()),
  );
  const lista: T[] = [];
  let uszkodzone = 0;
  for (const dokument of dokumenty) {
    try {
      lista.push(odczyt(dokument));
    } catch {
      uszkodzone += 1;
    }
  }
  return { lista, uszkodzone };
}

function zapiszDokument(magazyn: string, dokument: object): Promise<void> {
  return naBazie((baza) => {
    const transakcja = baza.transaction(magazyn, "readwrite");
    transakcja.objectStore(magazyn).put(dokument);
    return zakonczenieTransakcji(transakcja);
  });
}

function usunDokument(magazyn: string, klucz: string): Promise<void> {
  return naBazie((baza) => {
    const transakcja = baza.transaction(magazyn, "readwrite");
    transakcja.objectStore(magazyn).delete(klucz);
    return zakonczenieTransakcji(transakcja);
  });
}

export async function wczytajPodroze(): Promise<WczytanePodroze> {
  const { lista, uszkodzone } = await wczytajWszystko(MAGAZYN_PODROZY, podrozZDokumentu);
  return { podroze: lista, uszkodzone };
}

export function wczytajPoprawki(): Promise<Wczytane<Poprawka>> {
  return wczytajWszystko(MAGAZYN_POPRAWEK, poprawkaZDokumentu);
}

/** Jedna poprawka na pole atrakcji: nowa zastępuje poprzednią. */
export function zapiszPoprawke(poprawka: Poprawka): Promise<void> {
  return zapiszDokument(MAGAZYN_POPRAWEK, {
    klucz: kluczPoprawki(poprawka),
    ...dokumentZPoprawki(poprawka),
  });
}

export function usunPoprawke(klucz: string): Promise<void> {
  return usunDokument(MAGAZYN_POPRAWEK, klucz);
}

export function wczytajWlasne(): Promise<Wczytane<WlasnaAtrakcja>> {
  return wczytajWszystko(MAGAZYN_WLASNYCH, wlasnaZDokumentu);
}

export function zapiszWlasna(atrakcja: WlasnaAtrakcja): Promise<void> {
  return zapiszDokument(MAGAZYN_WLASNYCH, { id: atrakcja.id, ...dokumentZWlasnej(atrakcja) });
}

export function usunWlasna(id: string): Promise<void> {
  return usunDokument(MAGAZYN_WLASNYCH, id);
}

export function zapiszPodroz(podroz: Podroz): Promise<void> {
  return zapiszDokument(MAGAZYN_PODROZY, { id: podroz.id, ...dokumentZPodrozy(podroz) });
}

export function usunPodroz(id: string): Promise<void> {
  return usunDokument(MAGAZYN_PODROZY, id);
}

async function naBazie<T>(dzialanie: (baza: IDBDatabase) => Promise<T>): Promise<T> {
  const baza = await otworzBaze();
  try {
    return await dzialanie(baza);
  } finally {
    baza.close();
  }
}

function otworzBaze(): Promise<IDBDatabase> {
  const zadanie = indexedDB.open(NAZWA_BAZY, WERSJA_BAZY);
  // Każda wersja tylko dokłada magazyny, więc baza z wersji 1 zachowuje podróże.
  zadanie.onupgradeneeded = (zdarzenie) => {
    const baza = zadanie.result;
    if (zdarzenie.oldVersion < 1) baza.createObjectStore(MAGAZYN_PODROZY, { keyPath: "id" });
    if (zdarzenie.oldVersion < 2) {
      baza.createObjectStore(MAGAZYN_POPRAWEK, { keyPath: "klucz" });
      baza.createObjectStore(MAGAZYN_WLASNYCH, { keyPath: "id" });
    }
  };
  return wynikZadania(zadanie);
}

function wynikZadania<T>(zadanie: IDBRequest<T>): Promise<T> {
  return new Promise((rozwiaz, odrzuc) => {
    zadanie.onsuccess = () => rozwiaz(zadanie.result);
    zadanie.onerror = () => odrzuc(zadanie.error);
  });
}

function zakonczenieTransakcji(transakcja: IDBTransaction): Promise<void> {
  return new Promise((rozwiaz, odrzuc) => {
    transakcja.oncomplete = () => rozwiaz();
    transakcja.onerror = () => odrzuc(transakcja.error);
    transakcja.onabort = () => odrzuc(transakcja.error);
  });
}
