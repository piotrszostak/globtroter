import { describe, expect, it } from "vitest";
import type { Punkt } from "./podroz";
import type {
  Atrakcja,
  Bilet,
  Data,
  Fakt,
  OknoOtwarcia,
  OknoWjazdu,
  PozaSezonem,
  Zamkniecie,
} from "./region";
import { ostrzezeniaDlaPunktu, pozaSezonemWDniu } from "./ostrzezenia";

function fakt<T>(wartosc: T | null): Fakt<T> {
  return { wartosc, zrodlo: "https://example.org", sprawdzono: "2026-12-01" };
}

const calyRok: OknoOtwarcia = { od: "01-01", do: "12-31", otwarcie: "09:00", zamkniecie: "17:00" };

function atrakcja(zmiany: Partial<Atrakcja> = {}): Atrakcja {
  return {
    id: "testowa",
    nazwa: "Testowa",
    miejscowosc: "Kłodzko",
    godziny: fakt([calyRok]),
    zamkniecia: fakt<Zamkniecie[]>([]),
    ceny: fakt([]),
    bilet: fakt<Bilet>({ rodzaj: "wolne-wejscie", rezerwacja: "brak" }),
    limit: fakt<string>(null),
    parking: fakt<string>(null),
    zasady: [],
    ...zmiany,
  };
}

function punkt(zmiany: Partial<Punkt> = {}): Punkt {
  return {
    id: "p1",
    atrakcjaId: "testowa",
    nazwa: "Testowa",
    godzina: "10:00",
    czasMinut: 60,
    ...zmiany,
  };
}

function rodzaje(punktWizyty: Punkt, data: string, atrakcjaWizyty: Atrakcja | undefined): string[] {
  return ostrzezeniaDlaPunktu(punktWizyty, data, atrakcjaWizyty).map(
    (ostrzezenie) => ostrzezenie.rodzaj,
  );
}

// 2026-12-14 to poniedziałek, 2026-12-15 wtorek.
describe("ostrzeżenia dla punktu planu", () => {
  it("własny punkt bez atrakcji i atrakcja bez problemów nie dają ostrzeżeń", () => {
    expect(ostrzezeniaDlaPunktu(punkt({ atrakcjaId: undefined }), "2026-12-15", undefined)).toEqual(
      [],
    );
    expect(rodzaje(punkt(), "2026-12-15", atrakcja())).toEqual([]);
  });

  it("fakty, których źródło nie podaje (null), nie dają ostrzeżeń", () => {
    const nieznana = atrakcja({
      godziny: fakt<OknoOtwarcia[]>(null),
      zamkniecia: fakt<Zamkniecie[]>(null),
      bilet: fakt<Bilet>(null),
      oknoWjazdu: fakt<OknoWjazdu>(null),
    });
    expect(rodzaje(punkt({ godzina: "23:30" }), "2026-12-14", nieznana)).toEqual([]);
  });

  describe("zamknięcia", () => {
    const wPoniedzialki = atrakcja({
      zamkniecia: fakt<Zamkniecie[]>([{ rodzaj: "dzien-tygodnia", dzien: 1 }]),
    });

    it("zamknięte w poniedziałek", () => {
      const ostrzezenia = ostrzezeniaDlaPunktu(punkt(), "2026-12-14", wPoniedzialki);
      expect(ostrzezenia.map((ostrzezenie) => ostrzezenie.rodzaj)).toEqual(["zamkniete"]);
      expect(ostrzezenia[0]?.tekst).toMatch(/poniedział/i);
      expect(rodzaje(punkt(), "2026-12-15", wPoniedzialki)).toEqual([]);
    });

    it("poniedziałki tylko w sezonie zimowym przechodzącym przez Nowy Rok", () => {
      const zima = atrakcja({
        zamkniecia: fakt<Zamkniecie[]>([
          { rodzaj: "dzien-tygodnia", dzien: 1, od: "11-01", do: "03-31" },
        ]),
      });
      expect(rodzaje(punkt(), "2026-12-14", zima)).toEqual(["zamkniete"]);
      expect(rodzaje(punkt(), "2027-03-29", zima)).toEqual(["zamkniete"]);
      expect(rodzaje(punkt(), "2026-07-13", zima)).toEqual([]);
    });

    it("zakres dat i dzień roku", () => {
      const remont = atrakcja({
        zamkniecia: fakt<Zamkniecie[]>([
          { rodzaj: "daty", od: "2026-12-20", do: "2027-01-05", powod: "remont" },
          { rodzaj: "dzien-roku", dzien: "11-01" },
        ]),
      });
      expect(rodzaje(punkt(), "2027-01-05", remont)).toEqual(["zamkniete"]);
      expect(rodzaje(punkt(), "2027-01-06", remont)).toEqual([]);
      expect(rodzaje(punkt(), "2028-11-01", remont)).toEqual(["zamkniete"]);
    });
  });

  describe("godziny otwarcia", () => {
    const sezonowa = atrakcja({
      godziny: fakt<OknoOtwarcia[]>([
        {
          od: "04-01",
          do: "10-31",
          otwarcie: "09:00",
          zamkniecie: "18:00",
          ostatnieWejscie: "17:00",
        },
        { od: "11-01", do: "03-31", otwarcie: "10:00", zamkniecie: "15:00" },
      ]),
    });

    it("wybiera okno sezonu, także zimowe przez Nowy Rok", () => {
      expect(rodzaje(punkt({ godzina: "09:30" }), "2026-07-14", sezonowa)).toEqual([]);
      expect(rodzaje(punkt({ godzina: "09:30" }), "2027-01-12", sezonowa)).toEqual([
        "poza-godzinami",
      ]);
    });

    it("wizyta kończy się po zamknięciu", () => {
      expect(rodzaje(punkt({ godzina: "14:30", czasMinut: 60 }), "2027-01-12", sezonowa)).toEqual([
        "poza-godzinami",
      ]);
      expect(rodzaje(punkt({ godzina: "14:00", czasMinut: 60 }), "2027-01-12", sezonowa)).toEqual(
        [],
      );
    });

    it("brak okna na tę datę", () => {
      const letnia = atrakcja({
        godziny: fakt<OknoOtwarcia[]>([{ ...calyRok, od: "05-01", do: "09-30" }]),
      });
      expect(rodzaje(punkt(), "2026-12-15", letnia)).toEqual(["poza-godzinami"]);
    });

    it("z ostatnim wejściem sprawdza tylko wejście, nie koniec zwiedzania", () => {
      const zOstatnimWejsciem = atrakcja({
        godziny: fakt<OknoOtwarcia[]>([
          { ...calyRok, otwarcie: "09:15", zamkniecie: "16:00", ostatnieWejscie: "16:00" },
        ]),
      });
      expect(
        rodzaje(punkt({ godzina: "15:00", czasMinut: 90 }), "2027-07-10", zOstatnimWejsciem),
      ).toEqual([]);
      expect(
        rodzaje(punkt({ godzina: "16:10", czasMinut: 90 }), "2027-07-10", zOstatnimWejsciem),
      ).toEqual(["ostatnie-wejscie"]);
    });

    it("start po ostatnim wejściu", () => {
      expect(rodzaje(punkt({ godzina: "17:00", czasMinut: 30 }), "2026-07-14", sezonowa)).toEqual(
        [],
      );
      expect(rodzaje(punkt({ godzina: "17:10", czasMinut: 30 }), "2026-07-14", sezonowa)).toEqual([
        "ostatnie-wejscie",
      ]);
    });
  });

  it("Błędne Skały o 11:30 poza oknem wjazdu", () => {
    const bledneSkaly = atrakcja({
      oknoWjazdu: fakt<OknoWjazdu>({
        odMinuty: 0,
        doMinuty: 15,
        opis: "Wjazd co godzinę przez 15 minut",
      }),
    });
    const ostrzezenia = ostrzezeniaDlaPunktu(
      punkt({ godzina: "11:30" }),
      "2026-07-14",
      bledneSkaly,
    );
    expect(ostrzezenia).toEqual([
      { rodzaj: "okno-wjazdu", tekst: "Autem na parking górny: wjazd :00–:15" },
    ]);
    expect(rodzaje(punkt({ godzina: "11:15" }), "2026-07-14", bledneSkaly)).toEqual([]);
  });

  describe("poza sezonem", () => {
    const zimowaPrzerwa = fakt<PozaSezonem>({ od: "11-12", do: "04-30", dojazdZamkniety: false });
    const sezonowaTrasa = atrakcja({
      godziny: fakt<OknoOtwarcia[]>([{ ...calyRok, od: "06-15", do: "11-11" }]),
      bilet: fakt<Bilet>({ rodzaj: "godzinowy", rezerwacja: "zalecana" }),
      pozaSezonem: zimowaPrzerwa,
      otwarcieSezonu: fakt<Data>(null),
    });

    it("jeden chip zamiast braku godzin i biletu godzinowego, także przez Nowy Rok", () => {
      for (const data of ["2026-11-12", "2026-12-20", "2027-04-30"]) {
        expect(ostrzezeniaDlaPunktu(punkt(), data, sezonowaTrasa)).toEqual([
          { rodzaj: "poza-sezonem", tekst: "Poza sezonem: bez biletów, na własne ryzyko" },
        ]);
      }
    });

    it("zamknięta droga dojazdowa zastępuje okno wjazdu", () => {
      const zDojazdem = atrakcja({
        ...sezonowaTrasa,
        pozaSezonem: fakt<PozaSezonem>({ od: "11-12", do: "04-30", dojazdZamkniety: true }),
        oknoWjazdu: fakt<OknoWjazdu>({ odMinuty: 0, doMinuty: 15, opis: "Wahadło" }),
      });
      expect(ostrzezeniaDlaPunktu(punkt({ godzina: "11:30" }), "2027-01-10", zDojazdem)).toEqual([
        { rodzaj: "poza-sezonem", tekst: "Poza sezonem: bez biletów, na własne ryzyko" },
        { rodzaj: "dojazd-zamkniety", tekst: "Droga na parking górny zamknięta" },
      ]);
    });

    it("pełne zamknięcie ma pierwszeństwo przed okresem poza sezonem", () => {
      const zamknieta = atrakcja({
        ...sezonowaTrasa,
        zamkniecia: fakt<Zamkniecie[]>([{ rodzaj: "dzien-roku", dzien: "12-24" }]),
      });
      expect(rodzaje(punkt(), "2026-12-24", zamknieta)).toEqual(["zamkniete"]);
    });

    it("między okresem poza sezonem a pierwszym oknem: otwarcie sezonu nieogłoszone", () => {
      expect(
        ostrzezeniaDlaPunktu(punkt({ godzinaBiletu: 10 }), "2027-05-15", sezonowaTrasa),
      ).toEqual([
        { rodzaj: "godziny-nieznane", tekst: "Godziny nieznane – otwarcie sezonu nieogłoszone" },
      ]);
    });

    it("mówi, czy dzień wypada poza sezonem (wtedy karta chowa cenę i godzinę biletu)", () => {
      expect(pozaSezonemWDniu(sezonowaTrasa, "2026-12-20")).toBe(true);
      expect(pozaSezonemWDniu(sezonowaTrasa, "2027-04-30")).toBe(true);
      expect(pozaSezonemWDniu(sezonowaTrasa, "2027-05-15")).toBe(false);
      expect(pozaSezonemWDniu(sezonowaTrasa, "2027-07-10")).toBe(false);
      expect(pozaSezonemWDniu(atrakcja(), "2026-12-20")).toBe(false);
      expect(pozaSezonemWDniu(undefined, "2026-12-20")).toBe(false);
    });

    it("w sezonie zwykłe ostrzeżenia", () => {
      expect(rodzaje(punkt(), "2027-07-10", sezonowaTrasa)).toEqual(["bilet-godzinowy"]);
    });

    it("ogłoszone otwarcie sezonu: brak okna to zwykły brak godzin", () => {
      const ogloszone = atrakcja({ ...sezonowaTrasa, otwarcieSezonu: fakt<Data>("2027-04-25") });
      expect(rodzaje(punkt({ godzinaBiletu: 10 }), "2027-05-15", ogloszone)).toEqual([
        "poza-godzinami",
      ]);
    });
  });

  describe("bilety", () => {
    const godzinowa = atrakcja({
      bilet: fakt<Bilet>({ rodzaj: "godzinowy", rezerwacja: "zalecana" }),
    });

    it("bilet godzinowy bez wybranej godziny", () => {
      expect(ostrzezeniaDlaPunktu(punkt(), "2026-07-14", godzinowa)).toEqual([
        { rodzaj: "bilet-godzinowy", tekst: "Kup bilet na godzinę" },
      ]);
    });

    it("bilet godzinowy pasuje albo nie do godziny wizyty", () => {
      expect(
        rodzaje(punkt({ godzina: "10:20", godzinaBiletu: 10 }), "2026-07-14", godzinowa),
      ).toEqual([]);
      for (const [godzina, godzinaBiletu] of [
        ["09:30", 10],
        ["11:10", 10],
        ["12:10", 10],
      ] as const) {
        const ostrzezenia = ostrzezeniaDlaPunktu(
          punkt({ godzina, godzinaBiletu }),
          "2026-07-14",
          godzinowa,
        );
        expect(ostrzezenia.map((ostrzezenie) => ostrzezenie.rodzaj)).toEqual(["bilet-godzinowy"]);
        expect(ostrzezenia[0]?.tekst).not.toBe("");
      }
    });

    it("wymagana rezerwacja", () => {
      const zRezerwacja = atrakcja({
        bilet: fakt<Bilet>({ rodzaj: "wolne-wejscie", rezerwacja: "wymagana" }),
      });
      expect(rodzaje(punkt(), "2026-07-14", zRezerwacja)).toEqual(["rezerwacja"]);
    });
  });
});
