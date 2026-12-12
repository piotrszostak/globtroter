import type { Atrakcja, Data, Fakt } from "./region";

/** Wszystkie fakty atrakcji, także opcjonalne i zasady. */
export function faktyAtrakcji(atrakcja: Atrakcja): Fakt<unknown>[] {
  return [
    atrakcja.godziny,
    atrakcja.zamkniecia,
    atrakcja.ceny,
    atrakcja.bilet,
    atrakcja.limit,
    atrakcja.parking,
    atrakcja.oknoWjazdu,
    atrakcja.pozaSezonem,
    atrakcja.otwarcieSezonu,
    ...atrakcja.zasady,
  ].filter((fakt) => fakt !== undefined);
}

/**
 * Plan na późniejszy rok niż sprawdzenie danych: ceny i godziny mogły się zmienić.
 * Zwraca tekst chipa z najstarszym rokiem sprawdzenia albo null.
 */
export function tekstRokuDanych(atrakcja: Atrakcja | undefined, data: Data): string | null {
  if (!atrakcja) return null;
  const lata = faktyAtrakcji(atrakcja).map((fakt) => Number(fakt.sprawdzono.slice(0, 4)));
  if (lata.length === 0) return null;
  const najstarszy = Math.min(...lata);
  return Number(data.slice(0, 4)) > najstarszy ? `Dane z ${najstarszy}` : null;
}
