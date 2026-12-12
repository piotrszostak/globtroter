import { describe, expect, it } from "vitest";
import { liczbaZRzeczownikiem } from "./odmiana";

describe("odmiana przez liczby", () => {
  const punkt = { jeden: "punkt", kilka: "punkty", wiele: "punktów" };

  it.each([
    [0, "0 punktów"],
    [1, "1 punkt"],
    [2, "2 punkty"],
    [4, "4 punkty"],
    [5, "5 punktów"],
    [12, "12 punktów"],
    [14, "14 punktów"],
    [22, "22 punkty"],
    [25, "25 punktów"],
  ])("%i → %s", (liczba, oczekiwane) => {
    expect(liczbaZRzeczownikiem(liczba, punkt)).toBe(oczekiwane);
  });
});
