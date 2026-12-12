import { describe, expect, it } from "vitest";
import { nowyIdentyfikator } from "./identyfikator";

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("nowy identyfikator", () => {
  it("ma format UUID w wersji 4", () => {
    for (let i = 0; i < 100; i++) expect(nowyIdentyfikator()).toMatch(UUID_V4);
  });

  it("nie powtarza się w 1000 wywołaniach", () => {
    const identyfikatory = new Set(Array.from({ length: 1000 }, () => nowyIdentyfikator()));
    expect(identyfikatory.size).toBe(1000);
  });

  it("nie potrzebuje crypto.randomUUID, którego przez http nie ma", () => {
    const wlasnyOpis = Object.getOwnPropertyDescriptor(crypto, "randomUUID");
    Object.defineProperty(crypto, "randomUUID", { value: undefined, configurable: true });
    try {
      expect(nowyIdentyfikator()).toMatch(UUID_V4);
    } finally {
      if (wlasnyOpis) Object.defineProperty(crypto, "randomUUID", wlasnyOpis);
      else Reflect.deleteProperty(crypto, "randomUUID");
    }
  });
});
