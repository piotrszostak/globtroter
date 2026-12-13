import { minutyOdPolnocy } from "./bilet-godzinowy";
import { ZRODLO_NA_MIEJSCU, type GodzinyPoprawki } from "./poprawki";
import type { Cena, DzienRoku, DzienTygodnia, OknoOtwarcia, Zamkniecie } from "./region";

export type WierszCeny = { nazwa: string; zl: string };
export type RodzajZrodla = "na-miejscu" | "link";

/** Wiersze formularza cen → ceny; całkiem puste wiersze są pomijane. */
export function cenyZFormularza(wiersze: WierszCeny[]): Cena[] {
  return wiersze
    .map(({ nazwa, zl }) => ({ nazwa: nazwa.trim(), zl: zl.trim().replace(",", ".") }))
    .filter(({ nazwa, zl }) => nazwa !== "" || zl !== "")
    .map(({ nazwa, zl }) => {
      if (nazwa === "") throw new Error(`Podaj nazwę biletu za ${zl} zł`);
      if (zl === "") throw new Error(`Podaj kwotę biletu „${nazwa}”`);
      const kwota = Number(zl);
      if (!Number.isFinite(kwota) || kwota < 0) {
        throw new Error(`Kwota biletu „${nazwa}” musi być liczbą od 0 zł`);
      }
      return { nazwa, zl: kwota };
    });
}

export function tekstyZFormularza(wiersze: string[]): string[] {
  return wiersze.map((wiersz) => wiersz.trim()).filter((wiersz) => wiersz !== "");
}

export function zrodloZFormularza(rodzaj: RodzajZrodla, link: string): string {
  if (rodzaj === "na-miejscu") return ZRODLO_NA_MIEJSCU;
  const adres = link.trim();
  if (adres === "") throw new Error("Wklej link do strony");
  if (!/^https?:\/\/\S+$/.test(adres)) {
    throw new Error("Link musi zaczynać się od https:// albo http://");
  }
  return adres;
}

export type OknoFormularza = {
  od: string;
  do: string;
  otwarcie: string;
  zamkniecie: string;
  ostatnieWejscie: string;
};

/** Pola wszystkich rodzajów naraz, żeby zmiana rodzaju w formularzu nie gubiła wpisanych wartości. */
export type ZamkniecieFormularza = {
  rodzaj: Zamkniecie["rodzaj"];
  /** "1"–"7" */
  dzienTygodnia: string;
  /** DD.MM dla „co roku w dniu”. */
  dzienRoku: string;
  /** DD.MM przy dniu tygodnia, RRRR-MM-DD przy zakresie dat. */
  od: string;
  do: string;
  powod: string;
};

export type PozaSezonemFormularza = {
  wlaczony: boolean;
  od: string;
  do: string;
  dojazdZamkniety: boolean;
};

export type GodzinyFormularza = {
  okna: OknoFormularza[];
  zamkniecia: ZamkniecieFormularza[];
  pozaSezonem: PozaSezonemFormularza;
};

/** "15.06" albo "1.7" → "06-15" / "07-01"; rok przestępny, więc 29.02 przechodzi. */
export function dzienRokuZFormularza(tekst: string, pole: string): DzienRoku {
  const dopasowanie = /^(\d{1,2})\.(\d{1,2})$/.exec(tekst.trim());
  const dzien = dopasowanie?.[1]?.padStart(2, "0");
  const miesiac = dopasowanie?.[2]?.padStart(2, "0");
  const data = `2024-${miesiac}-${dzien}`;
  const czas = Date.parse(`${data}T00:00:00Z`);
  if (
    !dzien ||
    !miesiac ||
    Number.isNaN(czas) ||
    new Date(czas).toISOString().slice(0, 10) !== data
  ) {
    throw new Error(`${pole}: wpisz dzień i miesiąc, np. 15.06`);
  }
  return `${miesiac}-${dzien}`;
}

export function dzienRokuDoFormularza(dzien: DzienRoku): string {
  const [miesiac, dzienMiesiaca] = dzien.split("-");
  return `${dzienMiesiaca}.${miesiac}`;
}

function oknoZFormularza(okno: OknoFormularza): OknoOtwarcia {
  const od = dzienRokuZFormularza(okno.od, "Okres od");
  const doDnia = dzienRokuZFormularza(okno.do, "Okres do");
  const opis = `Okres ${dzienRokuDoFormularza(od)}–${dzienRokuDoFormularza(doDnia)}`;
  if (okno.otwarcie === "" || okno.zamkniecie === "") {
    throw new Error(`${opis}: podaj godzinę otwarcia i zamknięcia`);
  }
  const otwarcie = minutyOdPolnocy(okno.otwarcie);
  const zamkniecie = minutyOdPolnocy(okno.zamkniecie);
  if (zamkniecie <= otwarcie) throw new Error(`${opis}: zamknięcie musi być po otwarciu`);
  const wynik: OknoOtwarcia = {
    od,
    do: doDnia,
    otwarcie: okno.otwarcie,
    zamkniecie: okno.zamkniecie,
  };
  if (okno.ostatnieWejscie !== "") {
    const wejscie = minutyOdPolnocy(okno.ostatnieWejscie);
    if (wejscie < otwarcie || wejscie > zamkniecie) {
      throw new Error(`${opis}: ostatnie wejście musi być między otwarciem a zamknięciem`);
    }
    wynik.ostatnieWejscie = okno.ostatnieWejscie;
  }
  return wynik;
}

function powod(tekst: string): { powod?: string } {
  return tekst.trim() === "" ? {} : { powod: tekst.trim() };
}

function zamkniecieZFormularza(pola: ZamkniecieFormularza): Zamkniecie {
  switch (pola.rodzaj) {
    case "dzien-tygodnia": {
      const dzien = Number(pola.dzienTygodnia);
      if (!Number.isInteger(dzien) || dzien < 1 || dzien > 7) {
        throw new Error("Zamknięcie: wybierz dzień tygodnia");
      }
      const zOkresem = pola.od.trim() !== "" || pola.do.trim() !== "";
      return {
        rodzaj: "dzien-tygodnia",
        dzien: dzien as DzienTygodnia,
        ...(zOkresem
          ? {
              od: dzienRokuZFormularza(pola.od, "Zamknięcie od"),
              do: dzienRokuZFormularza(pola.do, "Zamknięcie do"),
            }
          : {}),
      };
    }
    case "daty":
      if (!/^\d{4}-\d{2}-\d{2}$/.test(pola.od) || !/^\d{4}-\d{2}-\d{2}$/.test(pola.do)) {
        throw new Error("Zamknięcie: podaj daty od i do");
      }
      if (pola.do < pola.od) throw new Error("Zamknięcie: koniec nie może być przed początkiem");
      return { rodzaj: "daty", od: pola.od, do: pola.do, ...powod(pola.powod) };
    case "dzien-roku":
      return {
        rodzaj: "dzien-roku",
        dzien: dzienRokuZFormularza(pola.dzienRoku, "Zamknięcie"),
        ...powod(pola.powod),
      };
  }
}

export function godzinyZFormularza({
  okna,
  zamkniecia,
  pozaSezonem,
}: GodzinyFormularza): GodzinyPoprawki {
  return {
    okna: okna.map(oknoZFormularza),
    zamkniecia: zamkniecia.map(zamkniecieZFormularza),
    pozaSezonem: pozaSezonem.wlaczony
      ? {
          od: dzienRokuZFormularza(pozaSezonem.od, "Poza sezonem od"),
          do: dzienRokuZFormularza(pozaSezonem.do, "Poza sezonem do"),
          dojazdZamkniety: pozaSezonem.dojazdZamkniety,
        }
      : null,
  };
}

export const NOWE_ZAMKNIECIE: ZamkniecieFormularza = {
  rodzaj: "dzien-tygodnia",
  dzienTygodnia: "1",
  dzienRoku: "",
  od: "",
  do: "",
  powod: "",
};

function zamkniecieDoFormularza(zamkniecie: Zamkniecie): ZamkniecieFormularza {
  switch (zamkniecie.rodzaj) {
    case "dzien-tygodnia":
      return {
        ...NOWE_ZAMKNIECIE,
        dzienTygodnia: String(zamkniecie.dzien),
        od: zamkniecie.od ? dzienRokuDoFormularza(zamkniecie.od) : "",
        do: zamkniecie.do ? dzienRokuDoFormularza(zamkniecie.do) : "",
      };
    case "daty":
      return {
        ...NOWE_ZAMKNIECIE,
        rodzaj: "daty",
        od: zamkniecie.od,
        do: zamkniecie.do,
        powod: zamkniecie.powod ?? "",
      };
    case "dzien-roku":
      return {
        ...NOWE_ZAMKNIECIE,
        rodzaj: "dzien-roku",
        dzienRoku: dzienRokuDoFormularza(zamkniecie.dzien),
        powod: zamkniecie.powod ?? "",
      };
  }
}

export function godzinyDoFormularza({
  okna,
  zamkniecia,
  pozaSezonem,
}: GodzinyPoprawki): GodzinyFormularza {
  return {
    okna: okna.map((okno) => ({
      od: dzienRokuDoFormularza(okno.od),
      do: dzienRokuDoFormularza(okno.do),
      otwarcie: okno.otwarcie,
      zamkniecie: okno.zamkniecie,
      ostatnieWejscie: okno.ostatnieWejscie ?? "",
    })),
    zamkniecia: zamkniecia.map(zamkniecieDoFormularza),
    pozaSezonem: pozaSezonem
      ? {
          wlaczony: true,
          od: dzienRokuDoFormularza(pozaSezonem.od),
          do: dzienRokuDoFormularza(pozaSezonem.do),
          dojazdZamkniety: pozaSezonem.dojazdZamkniety,
        }
      : { wlaczony: false, od: "", do: "", dojazdZamkniety: false },
  };
}
