import { minutyOdPolnocy } from "./bilet-godzinowy";
import { nowyIdentyfikator } from "./identyfikator";
import type { Dzien, Podroz, Punkt } from "./podroz";
import type { Data, Godzina } from "./region";

const NAJWIECEJ_DNI = 30;
const DOBA_MS = 24 * 60 * 60 * 1000;
const FORMAT_DATY = /^\d{4}-\d{2}-\d{2}$/;

export type NowaPodroz = { nazwa: string; regionId: string; dataOd: Data; dataDo: Data };
export type NowyPunkt = Omit<Punkt, "id">;

function czasDaty(data: Data): number {
  const czas = Date.parse(`${data}T00:00:00Z`);
  if (
    !FORMAT_DATY.test(data) ||
    Number.isNaN(czas) ||
    new Date(czas).toISOString().slice(0, 10) !== data
  ) {
    throw new Error(`Data musi mieć format RRRR-MM-DD i istnieć, dostałem: ${data}`);
  }
  return czas;
}

export function utworzPodroz({ nazwa, regionId, dataOd, dataDo }: NowaPodroz): Podroz {
  const poczatek = czasDaty(dataOd);
  const koniec = czasDaty(dataDo);
  if (koniec < poczatek) {
    throw new Error("Koniec podróży nie może być przed początkiem");
  }
  const liczbaDni = (koniec - poczatek) / DOBA_MS + 1;
  if (liczbaDni > NAJWIECEJ_DNI) {
    throw new Error(`Podróż może mieć najwyżej ${NAJWIECEJ_DNI} dni`);
  }
  const dni: Dzien[] = Array.from({ length: liczbaDni }, (_, numer) => ({
    data: new Date(poczatek + numer * DOBA_MS).toISOString().slice(0, 10),
    punkty: [],
  }));
  return { id: nowyIdentyfikator(), nazwa, regionId, dni };
}

function posortowane(punkty: Punkt[]): Punkt[] {
  return [...punkty].sort(
    (pierwszy: Punkt, drugi: Punkt) =>
      minutyOdPolnocy(pierwszy.godzina) - minutyOdPolnocy(drugi.godzina),
  );
}

function zmienPunktyDnia(podroz: Podroz, data: Data, zmiana: (punkty: Punkt[]) => Punkt[]): Podroz {
  if (!podroz.dni.some((dzien) => dzien.data === data)) {
    throw new Error(`Podróż nie ma dnia ${data}`);
  }
  return {
    ...podroz,
    dni: podroz.dni.map((dzien) =>
      dzien.data === data ? { ...dzien, punkty: posortowane(zmiana(dzien.punkty)) } : dzien,
    ),
  };
}

function sprawdzIstnienie(punkty: Punkt[], punktId: string): void {
  if (!punkty.some((punkt) => punkt.id === punktId)) {
    throw new Error(`Nie ma punktu ${punktId} w tym dniu`);
  }
}

/** Te same warunki co przy odczycie zapisu (`podrozZDokumentu`), żeby zapisany plan dało się potem wczytać. */
function sprawdzPunkt({ nazwa, atrakcjaId, godzina, czasMinut, godzinaBiletu }: NowyPunkt): void {
  if (nazwa.trim() === "") throw new Error("Podaj nazwę punktu");
  if (atrakcjaId === "") throw new Error("Punkt ma puste odwołanie do atrakcji");
  minutyOdPolnocy(godzina);
  if (!Number.isInteger(czasMinut) || czasMinut < 1) {
    throw new Error("Czas pobytu musi być pełną liczbą minut, co najmniej 1");
  }
  if (
    godzinaBiletu !== undefined &&
    (!Number.isInteger(godzinaBiletu) || godzinaBiletu < 0 || godzinaBiletu > 23)
  ) {
    throw new Error("Godzina biletu musi być pełną godziną od 0 do 23");
  }
}

export function dodajPunkt(podroz: Podroz, data: Data, nowyPunkt: NowyPunkt): Podroz {
  sprawdzPunkt(nowyPunkt);
  return zmienPunktyDnia(podroz, data, (punkty) => [
    ...punkty,
    { ...nowyPunkt, id: nowyIdentyfikator() },
  ]);
}

export function zmienGodzinePunktu(
  podroz: Podroz,
  data: Data,
  punktId: string,
  godzina: Godzina,
): Podroz {
  minutyOdPolnocy(godzina);
  return zmienPunktyDnia(podroz, data, (punkty) => {
    sprawdzIstnienie(punkty, punktId);
    return punkty.map((punkt) => (punkt.id === punktId ? { ...punkt, godzina } : punkt));
  });
}

export function usunPunkt(podroz: Podroz, data: Data, punktId: string): Podroz {
  return zmienPunktyDnia(podroz, data, (punkty) => {
    sprawdzIstnienie(punkty, punktId);
    return punkty.filter((punkt) => punkt.id !== punktId);
  });
}
