import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { obserwujNowaWersje, type OpcjeRejestracji } from "./nowa-wersja";

function udawanaRejestracja() {
  let opcje: OpcjeRejestracji | undefined;
  const aktualizuj = vi.fn(async (_przeladuj?: boolean) => {});
  const zarejestruj = (o: OpcjeRejestracji) => {
    opcje = o;
    return aktualizuj;
  };
  return {
    zarejestruj,
    aktualizuj,
    opcje: () => {
      if (!opcje) throw new Error("brak rejestracji");
      return opcje;
    },
  };
}

describe("obserwujNowaWersje", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("na starcie pasek jest ukryty", () => {
    const r = udawanaRejestracja();
    const zmiany: boolean[] = [];
    obserwujNowaWersje(r.zarejestruj, (w) => zmiany.push(w));
    expect(zmiany).toEqual([]);
  });

  it("pokazuje pasek, gdy czeka nowa wersja", () => {
    const r = udawanaRejestracja();
    const zmiany: boolean[] = [];
    obserwujNowaWersje(r.zarejestruj, (w) => zmiany.push(w));
    r.opcje().onNeedRefresh?.();
    expect(zmiany).toEqual([true]);
  });

  it("„Odśwież” włącza nową wersję i przeładowuje stronę", async () => {
    const r = udawanaRejestracja();
    const wersja = obserwujNowaWersje(r.zarejestruj, () => {});
    r.opcje().onNeedRefresh?.();
    await wersja.odswiez();
    expect(r.aktualizuj).toHaveBeenCalledWith(true);
  });

  it("co godzinę pyta o nową wersję, ale tylko z siecią", () => {
    const r = udawanaRejestracja();
    let siec = true;
    obserwujNowaWersje(r.zarejestruj, () => {}, { czySiec: () => siec });
    const update = vi.fn(async () => {});
    r.opcje().onRegisteredSW?.("/sw.js", { update } as unknown as ServiceWorkerRegistration);

    vi.advanceTimersByTime(60 * 60 * 1000);
    expect(update).toHaveBeenCalledTimes(1);

    siec = false;
    vi.advanceTimersByTime(60 * 60 * 1000);
    expect(update).toHaveBeenCalledTimes(1);
  });

  it("nieudane sprawdzenie nie psuje kolejnych", async () => {
    const r = udawanaRejestracja();
    obserwujNowaWersje(r.zarejestruj, () => {}, { czySiec: () => true });
    const update = vi.fn(async () => {
      throw new Error("brak sieci");
    });
    r.opcje().onRegisteredSW?.("/sw.js", { update } as unknown as ServiceWorkerRegistration);

    await vi.advanceTimersByTimeAsync(2 * 60 * 60 * 1000);
    expect(update).toHaveBeenCalledTimes(2);
  });

  it("bez rejestracji (np. przeglądarka bez service workera) nic nie sprawdza", () => {
    const r = udawanaRejestracja();
    obserwujNowaWersje(r.zarejestruj, () => {});
    r.opcje().onRegisteredSW?.("/sw.js", undefined);
    expect(() => vi.advanceTimersByTime(60 * 60 * 1000)).not.toThrow();
  });
});
