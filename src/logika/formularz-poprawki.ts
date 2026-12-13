import { ZRODLO_NA_MIEJSCU } from "./poprawki";
import type { Cena } from "./region";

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
