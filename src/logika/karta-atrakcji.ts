import { dataPolska } from "./daty";
import { oknoWDniu, pozaSezonemWDniu, zamkniecieWDniu } from "./ostrzezenia";
import type { PolePoprawki } from "./poprawki";
import type { Atrakcja, Bilet, Data, Fakt } from "./region";
import { faktyAtrakcji } from "./rok-danych";

export type ZrodloWiersza = { adres: string; sprawdzono: Data };

/** Jedna linijka rozwiniętej karty; uwagi i źródła widać po stuknięciu „i”. */
export type WierszKarty = {
  etykieta: string;
  /** Pole, które poprawia „Popraw” w szczegółach wiersza. */
  pole: PolePoprawki;
  /** Klucz własnej poprawki, gdy wiersz ją pokazuje. */
  poprawka?: string;
  tekst: string;
  uwagi: string[];
  zrodla: ZrodloWiersza[];
};

const NIE_PODANO = "Nie podano";

const TEKST_BILETU: Record<Bilet["rodzaj"], string> = {
  godzinowy: "Bilet na pełną godzinę",
  "wolne-wejscie": "Wolne wejście",
  "bez-biletu": "Bez biletu",
};

const TEKST_REZERWACJI: Record<Bilet["rezerwacja"], string | null> = {
  wymagana: "rezerwacja wymagana",
  zalecana: "rezerwacja zalecana",
  brak: null,
};

/** Uwagi bywają wspólne dla kilku faktów; ekran rysuje je po treści, więc bez powtórzeń. */
function bezPowtorzen(teksty: string[]): string[] {
  return [...new Set(teksty)];
}

function wiersz(
  etykieta: string,
  pole: PolePoprawki,
  tekst: string,
  fakty: Fakt<unknown>[],
): WierszKarty {
  const poprawka = fakty.find((fakt) => fakt.poprawka !== undefined)?.poprawka;
  const zrodla: ZrodloWiersza[] = [];
  for (const { zrodlo, sprawdzono } of fakty) {
    if (!zrodla.some((znane) => znane.adres === zrodlo)) zrodla.push({ adres: zrodlo, sprawdzono });
  }
  return {
    etykieta,
    pole,
    ...(poprawka ? { poprawka } : {}),
    tekst: tekst || NIE_PODANO,
    uwagi: bezPowtorzen(fakty.map((fakt) => fakt.uwaga).filter((uwaga) => uwaga !== undefined)),
    zrodla,
  };
}

function tekstDnia(atrakcja: Atrakcja, data: Data): string {
  const zamkniecie = zamkniecieWDniu(atrakcja, data);
  if (zamkniecie !== undefined) return zamkniecie;
  if (pozaSezonemWDniu(atrakcja, data)) return "Poza sezonem: bez obsługi i biletów";
  const okna = atrakcja.godziny.wartosc;
  if (!okna) return NIE_PODANO;
  const okno = oknoWDniu(okna, data);
  if (!okno) {
    return atrakcja.otwarcieSezonu && atrakcja.otwarcieSezonu.wartosc === null
      ? "Nieznane – otwarcie sezonu nieogłoszone"
      : "Brak godzin w tym terminie";
  }
  const godziny = `${okno.otwarcie}–${okno.zamkniecie}`;
  return okno.ostatnieWejscie ? `${godziny}, ostatnie wejście ${okno.ostatnieWejscie}` : godziny;
}

function wierszDnia(atrakcja: Atrakcja, data: Data): WierszKarty {
  const fakty: Fakt<unknown>[] = [atrakcja.godziny, atrakcja.zamkniecia];
  if (atrakcja.pozaSezonem && pozaSezonemWDniu(atrakcja, data)) fakty.push(atrakcja.pozaSezonem);
  if (atrakcja.otwarcieSezonu) fakty.push(atrakcja.otwarcieSezonu);
  return wiersz("Godziny", "godziny", tekstDnia(atrakcja, data), fakty);
}

function wierszWejscia({ bilet, limit }: Atrakcja): WierszKarty {
  const czesci = [
    bilet.wartosc ? TEKST_BILETU[bilet.wartosc.rodzaj] : null,
    bilet.wartosc ? TEKST_REZERWACJI[bilet.wartosc.rezerwacja] : null,
    limit.wartosc,
  ].filter((czesc) => czesc !== null);
  return wiersz("Wejście", "wejscie", czesci.join(" · "), [bilet, limit]);
}

function wierszDojazdu({ parking, oknoWjazdu }: Atrakcja): WierszKarty {
  const fakty: Fakt<unknown>[] = oknoWjazdu ? [parking, oknoWjazdu] : [parking];
  const czesci = [parking.wartosc, oknoWjazdu?.wartosc?.opis ?? null].filter(
    (czesc) => czesc !== null,
  );
  return wiersz("Dojazd", "parking", czesci.join(" · "), fakty);
}

function wierszZasad({ zasady }: Atrakcja): WierszKarty {
  const zWartoscia = zasady.filter((zasada) => zasada.wartosc !== null);
  const wynik = wiersz(
    "Zasady",
    "zasady",
    zWartoscia.map((zasada) => zasada.wartosc).join(" · "),
    zasady,
  );
  // Uwaga zasady bez jej treści byłaby niezrozumiała, np. „Z psem tylko na tarasy”.
  wynik.uwagi = bezPowtorzen(
    zasady
      .filter((zasada) => zasada.uwaga !== undefined)
      .map((zasada) =>
        zasada.wartosc ? `${zasada.wartosc} – ${zasada.uwaga}` : `${zasada.uwaga}`,
      ),
  );
  return wynik;
}

export function wierszeKarty(atrakcja: Atrakcja, data: Data): WierszKarty[] {
  const wiersze = [wierszDnia(atrakcja, data)];
  if (!pozaSezonemWDniu(atrakcja, data)) {
    const ceny = atrakcja.ceny.wartosc?.map(({ nazwa, zl }) => `${nazwa} ${zl} zł`).join(" · ");
    wiersze.push(wiersz("Bilety", "ceny", ceny ?? "", [atrakcja.ceny]));
  }
  wiersze.push(wierszWejscia(atrakcja), wierszDojazdu(atrakcja));
  wiersze.push(wierszZasad(atrakcja));
  return wiersze;
}

/** Najstarsza data sprawdzenia, np. „Dane sprawdzone 12.12.2026”. */
export function tekstSprawdzenia(atrakcja: Atrakcja): string {
  const najstarsza = faktyAtrakcji(atrakcja)
    .map((fakt) => fakt.sprawdzono)
    .reduce((pierwsza, druga) => (druga < pierwsza ? druga : pierwsza));
  return `Dane sprawdzone ${dataPolska(najstarsza)}`;
}
