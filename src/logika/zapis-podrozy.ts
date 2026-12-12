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
    dni: bezPowtorzonychDat(dni.map((dzien) => odczytajDzien(wymagajObiektu(dzien, "dzien")))),
  };
}

/** Dwa dni o tej samej dacie sprawiłyby, że zmiana planu jednego dnia trafi do obu. */
function bezPowtorzonychDat(dni: Dzien[]): Dzien[] {
  const widziane = new Set<string>();
  for (const { data } of dni) {
    if (widziane.has(data)) throw new Error(`Zapis podróży: dzień ${data} występuje dwa razy`);
    widziane.add(data);
  }
  return dni;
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
    czasMinut: wymagajCalkowitej(obiekt.czasMinut, "punkt.czasMinut", 1, Infinity),
  };
  if (obiekt.atrakcjaId !== undefined)
    punkt.atrakcjaId = wymagajTekstu(obiekt.atrakcjaId, "punkt.atrakcjaId");
  if (obiekt.godzinaBiletu !== undefined)
    punkt.godzinaBiletu = wymagajCalkowitej(obiekt.godzinaBiletu, "punkt.godzinaBiletu", 0, 23);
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

function wymagajCalkowitej(wartosc: unknown, pole: string, od: number, do_: number): number {
  if (typeof wartosc !== "number" || !Number.isFinite(wartosc))
    throw new Error(`Zapis podróży: pole ${pole} nie jest liczbą`);
  if (!Number.isInteger(wartosc) || wartosc < od || wartosc > do_) {
    const zakres = do_ === Infinity ? `co najmniej ${od}` : `od ${od} do ${do_}`;
    throw new Error(
      `Zapis podróży: pole ${pole} ma wartość ${wartosc}, a powinno być liczbą całkowitą ${zakres}`,
    );
  }
  return wartosc;
}
