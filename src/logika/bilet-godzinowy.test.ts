import { describe, expect, it } from "vitest";
import { stanBiletuGodzinowego } from "./bilet-godzinowy";

// Regulamin PNGS § 3 ust. 2 i FAQ parku (docs/badania/region-klodzko.md):
// wejście od pełnej godziny do :59, w następnej godzinie kasa może przenieść
// bilet, jeśli są miejsca, a po spóźnieniu większym niż godzina bilet przepada.
describe("bilet na wybraną godzinę (trasy PNGS)", () => {
  const biletNa9 = { godzinaWejscia: 9 };

  it("przed pełną godziną jest za wcześnie", () => {
    expect(stanBiletuGodzinowego(biletNa9, "08:59")).toBe("za-wczesnie");
  });

  it("od 9:00 do 9:59 można wejść", () => {
    expect(stanBiletuGodzinowego(biletNa9, "09:00")).toBe("wejscie");
    expect(stanBiletuGodzinowego(biletNa9, "09:59")).toBe("wejscie");
  });

  it("od 10:00 do 10:59 tylko przeniesienie w kasie, jeśli są miejsca", () => {
    expect(stanBiletuGodzinowego(biletNa9, "10:00")).toBe("tylko-przez-kase");
    expect(stanBiletuGodzinowego(biletNa9, "10:59")).toBe("tylko-przez-kase");
  });

  it("od 11:00 bilet przepada", () => {
    expect(stanBiletuGodzinowego(biletNa9, "11:00")).toBe("przepadl");
    expect(stanBiletuGodzinowego(biletNa9, "18:30")).toBe("przepadl");
  });

  it("odrzuca godzinę w złym formacie", () => {
    expect(() => stanBiletuGodzinowego(biletNa9, "9.30")).toThrow();
  });
});
