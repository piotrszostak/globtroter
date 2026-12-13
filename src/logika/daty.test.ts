import { describe, expect, it } from "vitest";
import { dataLokalna, dataPolska, etykietaDnia, zakresDat } from "./daty";

describe("daty na ekranie", () => {
  it("etykieta dnia ma skrót dnia tygodnia i numer", () => {
    expect(etykietaDnia("2027-06-12")).toMatch(/sob.*12/);
  });

  it("zakres w jednym miesiącu", () => {
    expect(zakresDat("2027-06-12", "2027-06-15")).toBe("12–15 czerwca");
  });

  it("zakres przez dwa miesiące", () => {
    expect(zakresDat("2027-06-30", "2027-07-02")).toBe("30 czerwca – 2 lipca");
  });

  it("jeden dzień", () => {
    expect(zakresDat("2027-06-12", "2027-06-12")).toBe("12 czerwca");
  });

  it("dzisiejsza data według zegara telefonu, nie UTC", () => {
    expect(dataLokalna(new Date(2027, 0, 1, 0, 30))).toBe("2027-01-01");
    expect(dataLokalna(new Date(2026, 11, 31, 23, 59))).toBe("2026-12-31");
  });

  it("data po polsku", () => {
    expect(dataPolska("2026-12-05")).toBe("05.12.2026");
  });
});
