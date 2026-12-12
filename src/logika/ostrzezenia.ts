import { minutyOdPolnocy, stanBiletuGodzinowego } from "./bilet-godzinowy";
import type { Punkt } from "./podroz";
import type {
  Atrakcja,
  Data,
  DzienRoku,
  DzienTygodnia,
  OknoOtwarcia,
  PozaSezonem,
  Zamkniecie,
} from "./region";

export type Ostrzezenie = {
  rodzaj:
    | "zamkniete"
    | "poza-sezonem"
    | "dojazd-zamkniety"
    | "poza-godzinami"
    | "godziny-nieznane"
    | "ostatnie-wejscie"
    | "okno-wjazdu"
    | "bilet-godzinowy"
    | "rezerwacja";
  tekst: string;
};

const NAZWY_DNI: Record<DzienTygodnia, string> = {
  1: "poniedziałki",
  2: "wtorki",
  3: "środy",
  4: "czwartki",
  5: "piątki",
  6: "soboty",
  7: "niedziele",
};

function dzienTygodnia(data: Data): DzienTygodnia {
  const niedzielaOdZera = new Date(`${data}T00:00:00Z`).getUTCDay();
  return (niedzielaOdZera === 0 ? 7 : niedzielaOdZera) as DzienTygodnia;
}

function wZakresieRoku(dzien: DzienRoku, od: DzienRoku, doDnia: DzienRoku): boolean {
  return od <= doDnia ? od <= dzien && dzien <= doDnia : dzien >= od || dzien <= doDnia;
}

function tekstZamkniecia(zamkniecie: Zamkniecie, data: Data): string | undefined {
  const dzienRoku = data.slice(5);
  switch (zamkniecie.rodzaj) {
    case "dzien-tygodnia":
      return dzienTygodnia(data) === zamkniecie.dzien &&
        wZakresieRoku(dzienRoku, zamkniecie.od ?? "01-01", zamkniecie.do ?? "12-31")
        ? `Nieczynne w ${NAZWY_DNI[zamkniecie.dzien]}`
        : undefined;
    case "daty":
      return zamkniecie.od <= data && data <= zamkniecie.do
        ? (zamkniecie.powod ?? "Nieczynne w tym dniu")
        : undefined;
    case "dzien-roku":
      return zamkniecie.dzien === dzienRoku
        ? (zamkniecie.powod ?? "Nieczynne w tym dniu")
        : undefined;
  }
}

/** Tekst pierwszego zamknięcia, które obejmuje ten dzień. */
export function zamkniecieWDniu(atrakcja: Atrakcja, data: Data): string | undefined {
  return (atrakcja.zamkniecia.wartosc ?? [])
    .map((zamkniecie) => tekstZamkniecia(zamkniecie, data))
    .find((tekst) => tekst !== undefined);
}

/** Okno godzin sezonu, w które wypada dzień. */
export function oknoWDniu(okna: OknoOtwarcia[], data: Data): OknoOtwarcia | undefined {
  return okna.find((kandydat) => wZakresieRoku(data.slice(5), kandydat.od, kandydat.do));
}

function ostrzezeniaGodzin(
  punkt: Punkt,
  okna: OknoOtwarcia[],
  data: Data,
  otwarcieSezonuNieznane: boolean,
): Ostrzezenie[] {
  const okno = oknoWDniu(okna, data);
  if (!okno) {
    return otwarcieSezonuNieznane
      ? [{ rodzaj: "godziny-nieznane", tekst: "Godziny nieznane – otwarcie sezonu nieogłoszone" }]
      : [{ rodzaj: "poza-godzinami", tekst: "Brak godzin otwarcia w tym terminie" }];
  }
  const start = minutyOdPolnocy(punkt.godzina);
  if (start < minutyOdPolnocy(okno.otwarcie)) {
    return [{ rodzaj: "poza-godzinami", tekst: `Otwarte od ${okno.otwarcie}` }];
  }
  if (okno.ostatnieWejscie && start > minutyOdPolnocy(okno.ostatnieWejscie)) {
    return [{ rodzaj: "ostatnie-wejscie", tekst: `Ostatnie wejście ${okno.ostatnieWejscie}` }];
  }
  // Gdy źródło podaje ostatnie wejście, godziny wyjścia nie znamy – sprawdzamy tylko wejście.
  if (!okno.ostatnieWejscie && start + punkt.czasMinut > minutyOdPolnocy(okno.zamkniecie)) {
    return [{ rodzaj: "poza-godzinami", tekst: `Zamknięcie o ${okno.zamkniecie}` }];
  }
  return [];
}

function dwieCyfry(liczba: number): string {
  return String(liczba).padStart(2, "0");
}

function ostrzezeniaPozaSezonem(pozaSezonem: PozaSezonem): Ostrzezenie[] {
  const ostrzezenia: Ostrzezenie[] = [
    { rodzaj: "poza-sezonem", tekst: "Poza sezonem: bez biletów, na własne ryzyko" },
  ];
  if (pozaSezonem.dojazdZamkniety) {
    ostrzezenia.push({ rodzaj: "dojazd-zamkniety", tekst: "Droga na parking górny zamknięta" });
  }
  return ostrzezenia;
}

function tekstBiletuGodzinowego(punkt: Punkt): string | undefined {
  if (punkt.godzinaBiletu === undefined) return "Kup bilet na godzinę";
  switch (stanBiletuGodzinowego({ godzinaWejscia: punkt.godzinaBiletu }, punkt.godzina)) {
    case "wejscie":
      return undefined;
    case "za-wczesnie":
      return `Wejście od ${dwieCyfry(punkt.godzinaBiletu)}:00`;
    case "tylko-przez-kase":
      return "Spóźnienie: tylko przez kasę";
    case "przepadl":
      return "Bilet przepadnie";
  }
}

/** Dzień w okresie bez obsługi i biletów: karta nie pokazuje wtedy ceny ani godziny biletu. */
export function pozaSezonemWDniu(atrakcja: Atrakcja | undefined, data: Data): boolean {
  const pozaSezonem = atrakcja?.pozaSezonem?.wartosc;
  return pozaSezonem ? wZakresieRoku(data.slice(5), pozaSezonem.od, pozaSezonem.do) : false;
}

export function ostrzezeniaDlaPunktu(
  punkt: Punkt,
  data: Data,
  atrakcja: Atrakcja | undefined,
): Ostrzezenie[] {
  if (!atrakcja) return [];

  const tekstZamknieciaDnia = zamkniecieWDniu(atrakcja, data);
  if (tekstZamknieciaDnia !== undefined) {
    return [{ rodzaj: "zamkniete", tekst: tekstZamknieciaDnia }];
  }

  const pozaSezonem = atrakcja.pozaSezonem?.wartosc;
  if (pozaSezonem && pozaSezonemWDniu(atrakcja, data)) {
    return ostrzezeniaPozaSezonem(pozaSezonem);
  }

  const ostrzezenia: Ostrzezenie[] = [];
  if (atrakcja.godziny.wartosc) {
    const otwarcieSezonuNieznane =
      atrakcja.otwarcieSezonu !== undefined && atrakcja.otwarcieSezonu.wartosc === null;
    ostrzezenia.push(
      ...ostrzezeniaGodzin(punkt, atrakcja.godziny.wartosc, data, otwarcieSezonuNieznane),
    );
  }

  const oknoWjazdu = atrakcja.oknoWjazdu?.wartosc;
  if (oknoWjazdu) {
    const minuta = minutyOdPolnocy(punkt.godzina) % 60;
    if (minuta < oknoWjazdu.odMinuty || minuta > oknoWjazdu.doMinuty) {
      ostrzezenia.push({
        rodzaj: "okno-wjazdu",
        tekst: `Autem na parking górny: wjazd :${dwieCyfry(oknoWjazdu.odMinuty)}–:${dwieCyfry(oknoWjazdu.doMinuty)}`,
      });
    }
  }

  const bilet = atrakcja.bilet.wartosc;
  if (bilet?.rodzaj === "godzinowy") {
    const tekst = tekstBiletuGodzinowego(punkt);
    if (tekst) ostrzezenia.push({ rodzaj: "bilet-godzinowy", tekst });
  }
  if (bilet?.rezerwacja === "wymagana") {
    ostrzezenia.push({ rodzaj: "rezerwacja", tekst: "Wymagana rezerwacja" });
  }
  return ostrzezenia;
}
