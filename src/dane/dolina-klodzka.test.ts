import { describe, expect, it } from "vitest";
import { ostrzezeniaDlaPunktu } from "../logika/ostrzezenia";
import type { Punkt } from "../logika/podroz";
import type { Atrakcja, Fakt } from "../logika/region";
import { dolinaKlodzka } from "./dolina-klodzka";

const FORMAT_DATY = /^\d{4}-\d{2}-\d{2}$/;
const FORMAT_GODZINY = /^([01]\d|2[0-3]):[0-5]\d$/;
const FORMAT_DNIA_ROKU = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

function faktyAtrakcji(atrakcja: Atrakcja): [string, Fakt<unknown>][] {
  const fakty: [string, Fakt<unknown>][] = [
    ["godziny", atrakcja.godziny],
    ["zamkniecia", atrakcja.zamkniecia],
    ["ceny", atrakcja.ceny],
    ["bilet", atrakcja.bilet],
    ["limit", atrakcja.limit],
    ["parking", atrakcja.parking],
    ...atrakcja.zasady.map((zasada, i): [string, Fakt<unknown>] => [`zasady[${i}]`, zasada]),
  ];
  if (atrakcja.polozenie) fakty.push(["polozenie", atrakcja.polozenie]);
  if (atrakcja.oknoWjazdu) fakty.push(["oknoWjazdu", atrakcja.oknoWjazdu]);
  if (atrakcja.pozaSezonem) fakty.push(["pozaSezonem", atrakcja.pozaSezonem]);
  if (atrakcja.otwarcieSezonu) fakty.push(["otwarcieSezonu", atrakcja.otwarcieSezonu]);
  return fakty;
}

function atrakcja(id: string): Atrakcja {
  const znaleziona = dolinaKlodzka.atrakcje.find((a) => a.id === id);
  if (!znaleziona) throw new Error(`Brak atrakcji ${id}`);
  return znaleziona;
}

describe("dane regionu Dolina Kłodzka", () => {
  it("ma wszystkie atrakcje z unikalnymi identyfikatorami", () => {
    const idki = dolinaKlodzka.atrakcje.map((a) => a.id);
    expect(new Set(idki).size).toBe(idki.length);
    expect(idki).toEqual([
      "szczeliniec-wielki",
      "bledne-skaly",
      "skalne-grzyby",
      "kaplica-czaszek",
      "twierdza-klodzko",
      "jaskinia-niedzwiedzia",
      "kopalnia-zlota",
    ]);
    expect(dolinaKlodzka.sprawdzono).toMatch(FORMAT_DATY);
  });

  describe.each(dolinaKlodzka.atrakcje)("$id", (a) => {
    it.each(faktyAtrakcji(a))("fakt %s ma źródło https i datę sprawdzenia", (_, fakt) => {
      expect(fakt.zrodlo).toMatch(/^https:\/\/\S+$/);
      expect(fakt.sprawdzono).toMatch(FORMAT_DATY);
    });

    it.each(faktyAtrakcji(a).filter(([, fakt]) => fakt.wartosc === null))(
      "brakujący fakt %s ma uwagę",
      (_, fakt) => {
        expect(fakt.uwaga?.trim()).toBeTruthy();
      },
    );

    it("położenie pochodzi z obiektu OpenStreetMap w obszarze mapy regionu", () => {
      const polozenie = a.polozenie;
      expect(polozenie).toBeDefined();
      if (!polozenie) return;
      expect(polozenie.zrodlo).toMatch(
        /^https:\/\/www\.openstreetmap\.org\/(node|way|relation)\/\d+$/,
      );
      expect(polozenie.sprawdzono).toMatch(FORMAT_DATY);
      if (polozenie.wartosc === null) {
        expect(polozenie.uwaga?.trim()).toBeTruthy();
        return;
      }
      expect(polozenie.wartosc.lat).toBeGreaterThanOrEqual(50.15);
      expect(polozenie.wartosc.lat).toBeLessThanOrEqual(50.62);
      expect(polozenie.wartosc.lon).toBeGreaterThanOrEqual(16.15);
      expect(polozenie.wartosc.lon).toBeLessThanOrEqual(17.0);
    });

    it("godziny i dni roku mają poprawny format", () => {
      for (const okno of a.godziny.wartosc ?? []) {
        expect(okno.od).toMatch(FORMAT_DNIA_ROKU);
        expect(okno.do).toMatch(FORMAT_DNIA_ROKU);
        expect(okno.otwarcie).toMatch(FORMAT_GODZINY);
        expect(okno.zamkniecie).toMatch(FORMAT_GODZINY);
        if (okno.ostatnieWejscie !== undefined)
          expect(okno.ostatnieWejscie).toMatch(FORMAT_GODZINY);
      }
      const pozaSezonem = a.pozaSezonem?.wartosc;
      if (pozaSezonem) {
        expect(pozaSezonem.od).toMatch(FORMAT_DNIA_ROKU);
        expect(pozaSezonem.do).toMatch(FORMAT_DNIA_ROKU);
      }
      for (const z of a.zamkniecia.wartosc ?? []) {
        if (z.rodzaj === "daty") {
          expect(z.od).toMatch(FORMAT_DATY);
          expect(z.do).toMatch(FORMAT_DATY);
          expect(z.od <= z.do).toBe(true);
        } else if (z.rodzaj === "dzien-roku") {
          expect(z.dzien).toMatch(FORMAT_DNIA_ROKU);
        } else {
          if (z.od !== undefined) expect(z.od).toMatch(FORMAT_DNIA_ROKU);
          if (z.do !== undefined) expect(z.do).toMatch(FORMAT_DNIA_ROKU);
        }
      }
    });
  });

  it("Szczeliniec Wielki: bilet normalny 16 zł, limit 400 osób na godzinę", () => {
    const szczeliniec = atrakcja("szczeliniec-wielki");
    expect(szczeliniec.ceny.wartosc).toContainEqual({ nazwa: "Normalny", zl: 16 });
    expect(szczeliniec.limit.wartosc).toContain("400");
    expect(szczeliniec.bilet.wartosc).toEqual({ rodzaj: "godzinowy", rezerwacja: "zalecana" });
  });

  it("Kaplica Czaszek: czynna 9:30–17:00", () => {
    expect(atrakcja("kaplica-czaszek").godziny.wartosc).toEqual([
      { od: "01-01", do: "12-31", otwarcie: "09:30", zamkniecie: "17:00" },
    ]);
  });

  it("Błędne Skały: wjazd w oknie 0–15 min po pełnej godzinie", () => {
    const okno = atrakcja("bledne-skaly").oknoWjazdu?.wartosc;
    expect(okno?.odMinuty).toBe(0);
    expect(okno?.doMinuty).toBe(15);
  });

  it("Jaskinia Niedźwiedzia: rezerwacja wymagana i przerwa 16.11–25.12.2026", () => {
    const jaskinia = atrakcja("jaskinia-niedzwiedzia");
    expect(jaskinia.bilet.wartosc?.rezerwacja).toBe("wymagana");
    expect(jaskinia.zamkniecia.wartosc).toContainEqual(
      expect.objectContaining({ rodzaj: "daty", od: "2026-11-16", do: "2026-12-25" }),
    );
  });

  describe("ostrzeżenia na prawdziwych danych", () => {
    function tekstyOstrzezen(id: string, data: string, zmiany: Partial<Punkt> = {}): string[] {
      const wizyta: Punkt = {
        id: "p1",
        atrakcjaId: id,
        nazwa: id,
        godzina: "10:00",
        czasMinut: 60,
        ...zmiany,
      };
      return ostrzezeniaDlaPunktu(wizyta, data, atrakcja(id)).map(({ tekst }) => tekst);
    }

    it("Szczeliniec 20.12.2026: poza sezonem, bez biletu godzinowego", () => {
      expect(tekstyOstrzezen("szczeliniec-wielki", "2026-12-20")).toEqual([
        "Poza sezonem: bez biletów, na własne ryzyko",
      ]);
    });

    it("Szczeliniec w marcu: źródło nie mówi o kwietniu, więc godziny nieznane", () => {
      expect(tekstyOstrzezen("szczeliniec-wielki", "2027-03-15", { godzinaBiletu: 10 })).toEqual([
        "Godziny nieznane – otwarcie sezonu nieogłoszone",
      ]);
    });

    it("Błędne Skały 10.01.2027 o 11:30: poza sezonem i droga zamknięta zamiast okna wjazdu", () => {
      expect(tekstyOstrzezen("bledne-skaly", "2027-01-10", { godzina: "11:30" })).toEqual([
        "Poza sezonem: bez biletów, na własne ryzyko",
        "Droga na parking górny zamknięta",
      ]);
    });

    it("Błędne Skały 15.05.2027: godziny nieznane zamiast braku godzin", () => {
      expect(tekstyOstrzezen("bledne-skaly", "2027-05-15", { godzinaBiletu: 10 })).toEqual([
        "Godziny nieznane – otwarcie sezonu nieogłoszone",
      ]);
    });

    it("Błędne Skały 10:30 w lipcu: okno wjazdu tylko dla jadących autem", () => {
      expect(
        tekstyOstrzezen("bledne-skaly", "2027-07-10", { godzina: "10:30", godzinaBiletu: 10 }),
      ).toEqual(["Autem na parking górny: wjazd :00–:15"]);
    });

    it("Kopalnia Złota 10.07.2027 wejście 15:00 na 90 min: bez fałszywego zamknięcia", () => {
      expect(
        tekstyOstrzezen("kopalnia-zlota", "2027-07-10", { godzina: "15:00", czasMinut: 90 }),
      ).toEqual([]);
    });

    it("Jaskinia Niedźwiedzia 16:30 na 45 min: wejście przed ostatnim, bez ostrzeżenia godzin", () => {
      expect(
        tekstyOstrzezen("jaskinia-niedzwiedzia", "2027-07-10", { godzina: "16:30", czasMinut: 45 }),
      ).toEqual(["Wymagana rezerwacja"]);
    });
  });
});
