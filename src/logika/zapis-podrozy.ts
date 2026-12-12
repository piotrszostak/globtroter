import { minutyOdPolnocy } from "./bilet-godzinowy";
import type { Dzien, Podroz, Punkt } from "./podroz";

/** Podnoś przy każdej zmianie kształtu zapisu i dopisz odczyt starej wersji z testem na stałym przykładzie. */
export const WERSJA_FORMATU = 1;

export type DokumentPodrozy = { wersjaFormatu: typeof WERSJA_FORMATU; podroz: Podroz };

export function dokumentZPodrozy(podroz: Podroz): DokumentPodrozy {
  return { wersjaFormatu: WERSJA_FORMATU, podroz };
}

/** Odczyt zapisu z bazy albo z importu JSON. Rzuca błąd przy nieznanej wersji albo uszkodzonych danych. */
export function podrozZDokumentu(dokument: unknown): Podroz {
  const obiekt = wymagajObiektu(dokument, "zapis");
  if (obiekt.wersjaFormatu !== WERSJA_FORMATU) {
    throw new Error(`Nieznana wersja formatu zapisu: ${String(obiekt.wersjaFormatu)}`);
  }
  return odczytajPodroz(wymagajObiektu(obiekt.podroz, "podroz"));
}

const FORMAT_DATY = /^\d{4}-\d{2}-\d{2}$/;

type Obiekt = Record<string, unknown>;

function odczytajPodroz(obiekt: Obiekt): Podroz {
  const dni = obiekt.dni;
  if (!Array.isArray(dni)) throw new Error("Zapis podróży: brak listy dni");
  return {
    id: wymagajTekstu(obiekt.id, "podroz.id"),
    nazwa: wymagajTekstu(obiekt.nazwa, "podroz.nazwa"),
    regionId: wymagajTekstu(obiekt.regionId, "podroz.regionId"),
    dni: dni.map((dzien) => odczytajDzien(wymagajObiektu(dzien, "dzien"))),
  };
}

function odczytajDzien(obiekt: Obiekt): Dzien {
  const data = wymagajTekstu(obiekt.data, "dzien.data");
  if (!FORMAT_DATY.test(data)) throw new Error(`Zapis podróży: zła data dnia ${data}`);
  const punkty = obiekt.punkty;
  if (!Array.isArray(punkty)) throw new Error(`Zapis podróży: brak punktów dnia ${data}`);
  return { data, punkty: punkty.map((punkt) => odczytajPunkt(wymagajObiektu(punkt, "punkt"))) };
}

function odczytajPunkt(obiekt: Obiekt): Punkt {
  const godzina = wymagajTekstu(obiekt.godzina, "punkt.godzina");
  minutyOdPolnocy(godzina);
  const punkt: Punkt = {
    id: wymagajTekstu(obiekt.id, "punkt.id"),
    nazwa: wymagajTekstu(obiekt.nazwa, "punkt.nazwa"),
    godzina,
    czasMinut: wymagajLiczby(obiekt.czasMinut, "punkt.czasMinut"),
  };
  if (obiekt.atrakcjaId !== undefined)
    punkt.atrakcjaId = wymagajTekstu(obiekt.atrakcjaId, "punkt.atrakcjaId");
  if (obiekt.godzinaBiletu !== undefined)
    punkt.godzinaBiletu = wymagajLiczby(obiekt.godzinaBiletu, "punkt.godzinaBiletu");
  return punkt;
}

function wymagajObiektu(wartosc: unknown, pole: string): Obiekt {
  if (typeof wartosc !== "object" || wartosc === null || Array.isArray(wartosc)) {
    throw new Error(`Zapis podróży: ${pole} nie jest obiektem`);
  }
  return wartosc as Obiekt;
}

function wymagajTekstu(wartosc: unknown, pole: string): string {
  if (typeof wartosc !== "string" || wartosc === "")
    throw new Error(`Zapis podróży: brak pola ${pole}`);
  return wartosc;
}

function wymagajLiczby(wartosc: unknown, pole: string): number {
  if (typeof wartosc !== "number" || !Number.isFinite(wartosc))
    throw new Error(`Zapis podróży: pole ${pole} nie jest liczbą`);
  return wartosc;
}
