import { describe, expect, it, vi } from "vitest";
import { poprosOTrwaleMiejsce } from "./trwale-miejsce";

// MDN, StorageManager.persist() i persisted(): obie metody zwracają Promise<boolean>;
// persist() prosi przeglądarkę, żeby nie czyściła danych strony przy braku miejsca.
describe("prośba o trwałe miejsce na podróże", () => {
  it("bez StorageManagera kończy cicho", async () => {
    expect(await poprosOTrwaleMiejsce(undefined)).toBe("niedostepne");
  });

  it("bez metody persist kończy cicho", async () => {
    expect(await poprosOTrwaleMiejsce({})).toBe("niedostepne");
  });

  it("gdy miejsce już jest trwałe, nie prosi drugi raz", async () => {
    const persist = vi.fn(async () => true);
    const wynik = await poprosOTrwaleMiejsce({ persisted: async () => true, persist });
    expect(wynik).toBe("trwale");
    expect(persist).not.toHaveBeenCalled();
  });

  it("gdy nietrwałe, prosi i zwraca zgodę przeglądarki", async () => {
    const persist = vi.fn(async () => true);
    const wynik = await poprosOTrwaleMiejsce({ persisted: async () => false, persist });
    expect(wynik).toBe("trwale");
    expect(persist).toHaveBeenCalledOnce();
  });

  it("gdy przeglądarka odmawia, zwraca nietrwałe", async () => {
    const wynik = await poprosOTrwaleMiejsce({
      persisted: async () => false,
      persist: async () => false,
    });
    expect(wynik).toBe("nietrwale");
  });

  it("bez metody persisted od razu prosi", async () => {
    const persist = vi.fn(async () => true);
    expect(await poprosOTrwaleMiejsce({ persist })).toBe("trwale");
    expect(persist).toHaveBeenCalledOnce();
  });

  it("błąd persisted nie przeszkadza w prośbie", async () => {
    const persist = vi.fn(async () => true);
    const wynik = await poprosOTrwaleMiejsce({
      persisted: async () => {
        throw new Error("odmowa");
      },
      persist,
    });
    expect(wynik).toBe("trwale");
    expect(persist).toHaveBeenCalledOnce();
  });

  it("błąd persist połyka i zwraca nietrwałe", async () => {
    const wynik = await poprosOTrwaleMiejsce({
      persisted: async () => false,
      persist: async () => {
        throw new DOMException("zablokowane", "SecurityError");
      },
    });
    expect(wynik).toBe("nietrwale");
  });
});
