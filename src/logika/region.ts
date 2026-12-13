/** Data w formacie RRRR-MM-DD, np. "2026-12-12". */
export type Data = string;
/** Godzina w formacie GG:MM, np. "09:30". */
export type Godzina = string;
/** Dzień roku bez roku, MM-DD, np. "06-15". Zakres od > do przechodzi przez Nowy Rok. */
export type DzienRoku = string;
/** 1 = poniedziałek … 7 = niedziela. */
export type DzienTygodnia = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/**
 * Jeden fakt z oficjalnego źródła. `wartosc: null` znaczy, że źródło tego nie podaje
 * (wtedy `uwaga` mówi, czego szukano) — nigdy nie wpisujemy wartości zgadniętej.
 */
export type Fakt<T> = {
  wartosc: T | null;
  zrodlo: string;
  sprawdzono: Data;
  uwaga?: string;
  /** Klucz własnej poprawki użytkownika, gdy wartość pochodzi z niej, a nie z pliku regionu. */
  poprawka?: string;
};

export type OknoOtwarcia = {
  od: DzienRoku;
  do: DzienRoku;
  otwarcie: Godzina;
  zamkniecie: Godzina;
  ostatnieWejscie?: Godzina;
};

export type Zamkniecie =
  | { rodzaj: "dzien-tygodnia"; dzien: DzienTygodnia; od?: DzienRoku; do?: DzienRoku }
  | { rodzaj: "daty"; od: Data; do: Data; powod?: string }
  | { rodzaj: "dzien-roku"; dzien: DzienRoku; powod?: string };

export type Cena = { nazwa: string; zl: number };

export type Bilet = {
  /** "godzinowy": wejście tylko w wybranej pełnej godzinie (trasy PNGS). */
  rodzaj: "godzinowy" | "wolne-wejscie" | "bez-biletu";
  rezerwacja: "wymagana" | "zalecana" | "brak";
};

/** Minuty po pełnej godzinie, w których wolno wjechać, np. Błędne Skały: 0–15. */
export type OknoWjazdu = { odMinuty: number; doMinuty: number; opis: string };

/** Okres bez obsługi i bez biletów (trasy PNGS), na własne ryzyko. */
export type PozaSezonem = {
  od: DzienRoku;
  do: DzienRoku;
  /** Droga na parking górny zamknięta – zastępuje okno wjazdu. */
  dojazdZamkniety: boolean;
};

/** Punkt na mapie w stopniach WGS84 (jak w OpenStreetMap). */
export type Wspolrzedne = { lat: number; lon: number };

export type Atrakcja = {
  id: string;
  nazwa: string;
  miejscowosc: string;
  /** Pinezka na mapie; `zrodlo` to obiekt OSM (np. https://www.openstreetmap.org/node/123). */
  polozenie?: Fakt<Wspolrzedne>;
  godziny: Fakt<OknoOtwarcia[]>;
  zamkniecia: Fakt<Zamkniecie[]>;
  ceny: Fakt<Cena[]>;
  bilet: Fakt<Bilet>;
  limit: Fakt<string>;
  parking: Fakt<string>;
  oknoWjazdu?: Fakt<OknoWjazdu>;
  pozaSezonem?: Fakt<PozaSezonem>;
  /** `wartosc: null`: data otwarcia sezonu nieogłoszona, dni bez okna godzin mają godziny nieznane. */
  otwarcieSezonu?: Fakt<Data>;
  zasady: Fakt<string>[];
  /** Atrakcja dodana przez użytkownika, spoza pliku regionu. */
  wlasna?: boolean;
};

export type Region = {
  id: string;
  nazwa: string;
  sprawdzono: Data;
  atrakcje: Atrakcja[];
};
