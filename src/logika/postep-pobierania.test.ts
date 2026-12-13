import { describe, expect, it } from "vitest";
import { opisPostepu, procentPostepu, rozmiarPliku } from "./postep-pobierania";

describe("rozmiar pliku mapy na przycisku", () => {
  it("pokazuje pełne megabajty dla pliku Doliny Kłodzkiej", () => {
    expect(rozmiarPliku(24_130_563)).toBe("24 MB");
  });

  it("mały plik pokazuje z jednym miejscem po przecinku", () => {
    expect(rozmiarPliku(1_500_000)).toBe("1,5 MB");
  });
});

describe("opis postępu pobierania", () => {
  it("z rozmiarem całości pokazuje ile z ilu", () => {
    expect(opisPostepu(12_000_000, 24_130_563)).toBe("12 z 24 MB");
  });

  it("bez rozmiaru całości pokazuje same pobrane", () => {
    expect(opisPostepu(3_000_000)).toBe("3 MB");
  });
});

describe("procent postępu", () => {
  it("liczy procent zaokrąglony w dół, żeby 100 było dopiero na końcu", () => {
    expect(procentPostepu(24_130_000, 24_130_563)).toBe(99);
    expect(procentPostepu(24_130_563, 24_130_563)).toBe(100);
  });

  it("bez rozmiaru całości nie zgaduje", () => {
    expect(procentPostepu(1000)).toBeUndefined();
  });
});
