import { describe, expect, it } from "vitest";
import { cenyZFormularza, tekstyZFormularza, zrodloZFormularza } from "./formularz-poprawki";
import { ZRODLO_NA_MIEJSCU } from "./poprawki";

describe("formularz poprawki", () => {
  it("ceny: pomija puste wiersze, przyjmuje przecinek, odrzuca złe kwoty", () => {
    expect(
      cenyZFormularza([
        { nazwa: " Normalny ", zl: "18,50" },
        { nazwa: "", zl: "" },
        { nazwa: "Ulgowy", zl: "9" },
      ]),
    ).toEqual([
      { nazwa: "Normalny", zl: 18.5 },
      { nazwa: "Ulgowy", zl: 9 },
    ]);
    expect(() => cenyZFormularza([{ nazwa: "Normalny", zl: "" }])).toThrow(
      "Podaj kwotę biletu „Normalny”",
    );
    expect(() => cenyZFormularza([{ nazwa: "", zl: "5" }])).toThrow("Podaj nazwę biletu za 5 zł");
    expect(() => cenyZFormularza([{ nazwa: "Normalny", zl: "-2" }])).toThrow(
      "Kwota biletu „Normalny” musi być liczbą od 0 zł",
    );
  });

  it("teksty (zasady): bez pustych wierszy i spacji na brzegach", () => {
    expect(tekstyZFormularza([" Psy na smyczy ", "", "  ", "Bez dronów"])).toEqual([
      "Psy na smyczy",
      "Bez dronów",
    ]);
  });

  it("źródło: na miejscu albo link http(s)", () => {
    expect(zrodloZFormularza("na-miejscu", "")).toBe(ZRODLO_NA_MIEJSCU);
    expect(zrodloZFormularza("link", " https://pngs.gov.pl/bilety ")).toBe(
      "https://pngs.gov.pl/bilety",
    );
    expect(() => zrodloZFormularza("link", "pngs.gov.pl")).toThrow(
      "Link musi zaczynać się od https:// albo http://",
    );
    expect(() => zrodloZFormularza("link", "")).toThrow("Wklej link do strony");
  });
});
