import type { Dzien } from "./podroz";
import type { Atrakcja, Godzina, Wspolrzedne } from "./region";

/** Pinezka punktu planu; `numer` jak na liście planu dnia (liczą się też punkty bez pinezki). */
export type Pinezka = {
  numer: number;
  punktId: string;
  nazwa: string;
  godzina: Godzina;
  polozenie: Wspolrzedne;
};

/** Pinezki dnia w kolejności zwiedzania i nazwy atrakcji, których nie da się pokazać na mapie. */
export function pinezkiDnia(
  dzien: Dzien,
  atrakcje: Atrakcja[],
): { pinezki: Pinezka[]; bezPolozenia: string[] } {
  const pinezki: Pinezka[] = [];
  const bezPolozenia: string[] = [];
  dzien.punkty.forEach((punkt, indeks) => {
    if (!punkt.atrakcjaId) return;
    const polozenie = atrakcje.find((atrakcja) => atrakcja.id === punkt.atrakcjaId)?.polozenie
      ?.wartosc;
    if (!polozenie) {
      bezPolozenia.push(punkt.nazwa);
      return;
    }
    pinezki.push({
      numer: indeks + 1,
      punktId: punkt.id,
      nazwa: punkt.nazwa,
      godzina: punkt.godzina,
      polozenie,
    });
  });
  return { pinezki, bezPolozenia };
}

/** Prostokąt obejmujący pinezki w formacie MapLibre: [[zachód, południe], [wschód, północ]]. */
export function obszarPinezek(
  pinezki: Pinezka[],
): [[number, number], [number, number]] | undefined {
  if (pinezki.length === 0) return undefined;
  const dlugosci = pinezki.map((p) => p.polozenie.lon);
  const szerokosci = pinezki.map((p) => p.polozenie.lat);
  return [
    [Math.min(...dlugosci), Math.min(...szerokosci)],
    [Math.max(...dlugosci), Math.max(...szerokosci)],
  ];
}

/**
 * Adres `geo:` (RFC 5870 z rozszerzeniem `q=` Androida), który telefon otwiera w wybranej aplikacji map.
 * Nawiasy usunięte z nazwy, bo zamykają etykietę w `q=`.
 */
export function adresInnejAplikacji({ lat, lon }: Wspolrzedne, nazwa: string): string {
  const etykieta = encodeURIComponent(nazwa.replace(/[()]/g, "").trim());
  return `geo:${lat},${lon}?q=${lat},${lon}(${etykieta})`;
}
