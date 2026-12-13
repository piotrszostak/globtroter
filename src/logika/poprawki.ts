import type {
  Atrakcja,
  Bilet,
  Cena,
  Data,
  Fakt,
  OknoOtwarcia,
  PozaSezonem,
  Region,
  Zamkniecie,
} from "./region";

/** Źródło poprawki bez linku: użytkownik sprawdził na miejscu (tablica przy kasie, rozmowa). */
export const ZRODLO_NA_MIEJSCU = "na-miejscu";

export type GodzinyPoprawki = {
  okna: OknoOtwarcia[];
  zamkniecia: Zamkniecie[];
  /** null: atrakcja nie ma okresu bez obsługi. */
  pozaSezonem: PozaSezonem | null;
};

type WartosciPol = {
  godziny: GodzinyPoprawki;
  ceny: Cena[];
  wejscie: { bilet: Bilet; limit: string | null };
  parking: string;
  zasady: string[];
};

export type PolePoprawki = keyof WartosciPol;

/** Jedna poprawka na pole atrakcji; nowsza data sprawdzenia wygrywa z plikiem regionu. */
export type Poprawka = {
  [P in PolePoprawki]: {
    regionId: string;
    atrakcjaId: string;
    pole: P;
    wartosc: WartosciPol[P];
    /** Adres strony albo `ZRODLO_NA_MIEJSCU`. */
    zrodlo: string;
    sprawdzono: Data;
  };
}[PolePoprawki];

export type WlasnaAtrakcja = {
  id: string;
  regionId: string;
  nazwa: string;
  miejscowosc: string;
  utworzono: Data;
};

/** Własna atrakcja dodana z formularza punktu; resztę danych uzupełnia się przez „Popraw”. */
export function nowaWlasnaAtrakcja(
  { regionId, nazwa, miejscowosc }: Pick<WlasnaAtrakcja, "regionId" | "nazwa" | "miejscowosc">,
  dzis: Data,
  noweId: () => string,
): WlasnaAtrakcja {
  if (nazwa.trim() === "") throw new Error("Podaj nazwę atrakcji");
  return {
    id: `wlasna-${noweId()}`,
    regionId,
    nazwa: nazwa.trim(),
    miejscowosc: miejscowosc.trim(),
    utworzono: dzis,
  };
}

export function kluczPoprawki({ regionId, atrakcjaId, pole }: Poprawka): string {
  return `${regionId}/${atrakcjaId}/${pole}`;
}

const UWAGA_WLASNEJ = "Twoja atrakcja – uzupełnij przez „Popraw”.";

function atrakcjaZWlasnej({ id, nazwa, miejscowosc, utworzono }: WlasnaAtrakcja): Atrakcja {
  const pusty = <T>(): Fakt<T> => ({
    wartosc: null,
    zrodlo: ZRODLO_NA_MIEJSCU,
    sprawdzono: utworzono,
    uwaga: UWAGA_WLASNEJ,
  });
  return {
    id,
    nazwa,
    miejscowosc,
    godziny: pusty(),
    zamkniecia: pusty(),
    ceny: pusty(),
    bilet: pusty(),
    limit: pusty(),
    parking: pusty(),
    zasady: [],
    wlasna: true,
  };
}

function faktyPola(atrakcja: Atrakcja, pole: PolePoprawki): Fakt<unknown>[] {
  switch (pole) {
    case "godziny":
      return [atrakcja.godziny, atrakcja.zamkniecia, atrakcja.pozaSezonem].filter(
        (fakt) => fakt !== undefined,
      );
    case "ceny":
      return [atrakcja.ceny];
    case "wejscie":
      return [atrakcja.bilet, atrakcja.limit];
    case "parking":
      return [atrakcja.parking];
    case "zasady":
      return atrakcja.zasady;
  }
}

/** Najnowsza data sprawdzenia danych pola w pliku; pusta lista (np. brak zasad) nie blokuje poprawki. */
function sprawdzonoWPliku(atrakcja: Atrakcja, pole: PolePoprawki): Data {
  return faktyPola(atrakcja, pole).reduce(
    (najnowsza, fakt) => (fakt.sprawdzono > najnowsza ? fakt.sprawdzono : najnowsza),
    "",
  );
}

function zastosuj(atrakcja: Atrakcja, poprawka: Poprawka): Atrakcja {
  const zPoprawki = <T>(wartosc: T | null): Fakt<T> => ({
    wartosc,
    zrodlo: poprawka.zrodlo,
    sprawdzono: poprawka.sprawdzono,
    poprawka: kluczPoprawki(poprawka),
  });
  switch (poprawka.pole) {
    case "godziny": {
      const { okna, zamkniecia, pozaSezonem } = poprawka.wartosc;
      const { pozaSezonem: _zPliku, ...bezPozaSezonem } = atrakcja;
      return {
        ...bezPozaSezonem,
        godziny: zPoprawki(okna),
        zamkniecia: zPoprawki(zamkniecia),
        ...(pozaSezonem ? { pozaSezonem: zPoprawki(pozaSezonem) } : {}),
      };
    }
    case "ceny":
      return { ...atrakcja, ceny: zPoprawki(poprawka.wartosc) };
    case "wejscie":
      return {
        ...atrakcja,
        bilet: zPoprawki(poprawka.wartosc.bilet),
        limit: zPoprawki(poprawka.wartosc.limit),
      };
    case "parking":
      return { ...atrakcja, parking: zPoprawki(poprawka.wartosc) };
    case "zasady":
      // Pusta lista też musi nieść klucz poprawki, żeby dało się wrócić do zasad z pliku.
      return {
        ...atrakcja,
        zasady:
          poprawka.wartosc.length > 0
            ? poprawka.wartosc.map((zasada) => zPoprawki(zasada))
            : [zPoprawki<string>(null)],
      };
  }
}

function atrakcjaPoprawki(region: Region, poprawka: Poprawka): Atrakcja | undefined {
  if (poprawka.regionId !== region.id) return undefined;
  return region.atrakcje.find((atrakcja) => atrakcja.id === poprawka.atrakcjaId);
}

/** Plik regionu ma dane sprawdzone później niż poprawka: poprawka już nie obowiązuje. */
export function czyZastapiona(region: Region, poprawka: Poprawka): boolean {
  const atrakcja = atrakcjaPoprawki(region, poprawka);
  return atrakcja !== undefined && sprawdzonoWPliku(atrakcja, poprawka.pole) > poprawka.sprawdzono;
}

/** Region z własnymi atrakcjami użytkownika i poprawkami, które są nowsze od pliku. */
export function zastosujPoprawki(
  region: Region,
  poprawki: Poprawka[],
  wlasne: WlasnaAtrakcja[],
): Region {
  const zWlasnymi: Region = {
    ...region,
    atrakcje: [
      ...region.atrakcje,
      ...wlasne.filter((wlasna) => wlasna.regionId === region.id).map(atrakcjaZWlasnej),
    ],
  };
  const obowiazujace = poprawki.filter(
    (poprawka) =>
      atrakcjaPoprawki(zWlasnymi, poprawka) !== undefined && !czyZastapiona(zWlasnymi, poprawka),
  );
  if (obowiazujace.length === 0 && zWlasnymi.atrakcje.length === region.atrakcje.length) {
    return region;
  }
  return {
    ...zWlasnymi,
    atrakcje: zWlasnymi.atrakcje.map((atrakcja) =>
      obowiazujace
        .filter((poprawka) => poprawka.atrakcjaId === atrakcja.id)
        .reduce(zastosuj, atrakcja),
    ),
  };
}
