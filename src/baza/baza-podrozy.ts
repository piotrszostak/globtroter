import type { Podroz } from "../logika/podroz";
import { dokumentZPodrozy, podrozZDokumentu } from "../logika/zapis-podrozy";

const NAZWA_BAZY = "globtroter";
const WERSJA_BAZY = 1;
const MAGAZYN_PODROZY = "podroze";

export type WczytanePodroze = { podroze: Podroz[]; uszkodzone: number };

/** Uszkodzony albo nieznany zapis jest pomijany i liczony, żeby nie ukrywał pozostałych podróży. */
export async function wczytajPodroze(): Promise<WczytanePodroze> {
  const dokumenty = await naBazie((baza) =>
    wynikZadania<unknown[]>(
      baza.transaction(MAGAZYN_PODROZY).objectStore(MAGAZYN_PODROZY).getAll(),
    ),
  );
  const podroze: Podroz[] = [];
  let uszkodzone = 0;
  for (const dokument of dokumenty) {
    try {
      podroze.push(podrozZDokumentu(dokument));
    } catch {
      uszkodzone += 1;
    }
  }
  return { podroze, uszkodzone };
}

export function zapiszPodroz(podroz: Podroz): Promise<void> {
  return naBazie((baza) => {
    const transakcja = baza.transaction(MAGAZYN_PODROZY, "readwrite");
    transakcja.objectStore(MAGAZYN_PODROZY).put({ id: podroz.id, ...dokumentZPodrozy(podroz) });
    return zakonczenieTransakcji(transakcja);
  });
}

export function usunPodroz(id: string): Promise<void> {
  return naBazie((baza) => {
    const transakcja = baza.transaction(MAGAZYN_PODROZY, "readwrite");
    transakcja.objectStore(MAGAZYN_PODROZY).delete(id);
    return zakonczenieTransakcji(transakcja);
  });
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
  zadanie.onupgradeneeded = () => {
    zadanie.result.createObjectStore(MAGAZYN_PODROZY, { keyPath: "id" });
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
