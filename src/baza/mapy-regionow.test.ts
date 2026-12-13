import { describe, expect, it } from "vitest";
import { mapaRegionu, pobierzMapeRegionu, usunMapeRegionu, type KatalogMap } from "./mapy-regionow";

// Katalog w pamięci zachowuje się jak katalog OPFS (MDN, FileSystemWritableFileStream):
// zapis trafia do pliku dopiero po close(), abort() porzuca wszystko, co zapisano.
function katalogWPamieci() {
  const pliki = new Map<string, Uint8Array>();
  const brak = () => new DOMException("brak pliku", "NotFoundError");
  const katalog: KatalogMap = {
    async getFileHandle(nazwa, opcje) {
      if (!pliki.has(nazwa)) {
        if (!opcje?.create) throw brak();
        pliki.set(nazwa, new Uint8Array());
      }
      return {
        async getFile() {
          const zawartosc = pliki.get(nazwa);
          if (!zawartosc) throw brak();
          return new File([zawartosc as BlobPart], nazwa);
        },
        async createWritable() {
          const kawalki: Uint8Array[] = [];
          return {
            async write(kawalek: Uint8Array) {
              kawalki.push(kawalek);
            },
            async close() {
              const razem = new Uint8Array(kawalki.reduce((suma, k) => suma + k.length, 0));
              let miejsce = 0;
              for (const k of kawalki) {
                razem.set(k, miejsce);
                miejsce += k.length;
              }
              pliki.set(nazwa, razem);
            },
            async abort() {
              kawalki.length = 0;
            },
          };
        },
      };
    },
    async removeEntry(nazwa) {
      if (!pliki.delete(nazwa)) throw brak();
    },
  };
  return { katalog, pliki };
}

function odpowiedz(
  kawalki: number[],
  { naglowekDlugosci = true, bladPo }: { naglowekDlugosci?: boolean; bladPo?: number } = {},
) {
  const dlugosc = kawalki.reduce((suma, n) => suma + n, 0);
  let wyslane = 0;
  const strumien = new ReadableStream<Uint8Array>({
    pull(kontroler) {
      if (bladPo !== undefined && wyslane === bladPo) {
        kontroler.error(new TypeError("network error"));
        return;
      }
      const n = kawalki[wyslane++];
      if (n === undefined) kontroler.close();
      else kontroler.enqueue(new Uint8Array(n).fill(7));
    },
  });
  const naglowki = new Headers(naglowekDlugosci ? { "Content-Length": String(dlugosc) } : {});
  return new Response(strumien, { status: 200, headers: naglowki });
}

describe("mapa regionu zapisana w telefonie", () => {
  it("przed pobraniem regionu nie ma mapy", async () => {
    const { katalog } = katalogWPamieci();
    expect(await mapaRegionu(katalog, "dolina-klodzka")).toBeUndefined();
  });

  it("pobiera plik w całości, zgłasza postęp i potem go oddaje", async () => {
    const { katalog } = katalogWPamieci();
    const postep: [number, number | undefined][] = [];
    await pobierzMapeRegionu(katalog, "dolina-klodzka", "mapy/dolina-klodzka.pmtiles", {
      pobierz: async () => odpowiedz([400, 400, 200]),
      naPostep: (bajty, razem) => postep.push([bajty, razem]),
    });
    expect(postep).toEqual([
      [400, 1000],
      [800, 1000],
      [1000, 1000],
    ]);
    const plik = await mapaRegionu(katalog, "dolina-klodzka");
    expect(plik?.size).toBe(1000);
    expect(plik?.name).toBe("dolina-klodzka.pmtiles");
  });

  it("serwer bez Content-Length: postęp bez całości", async () => {
    const { katalog } = katalogWPamieci();
    const postep: [number, number | undefined][] = [];
    await pobierzMapeRegionu(katalog, "dolina-klodzka", "x", {
      pobierz: async () => odpowiedz([300], { naglowekDlugosci: false }),
      naPostep: (bajty, razem) => postep.push([bajty, razem]),
    });
    expect(postep).toEqual([[300, undefined]]);
    expect((await mapaRegionu(katalog, "dolina-klodzka"))?.size).toBe(300);
  });

  it("plik skompresowany przez serwer: długość z nagłówka dotyczy kompresji, więc jej nie używa", async () => {
    const { katalog } = katalogWPamieci();
    const postep: [number, number | undefined][] = [];
    const strumien = new ReadableStream<Uint8Array>({
      start(kontroler) {
        kontroler.enqueue(new Uint8Array(900));
        kontroler.close();
      },
    });
    await pobierzMapeRegionu(katalog, "dolina-klodzka", "x", {
      pobierz: async () =>
        new Response(strumien, {
          headers: { "Content-Length": "400", "Content-Encoding": "gzip" },
        }),
      naPostep: (bajty, razem) => postep.push([bajty, razem]),
    });
    expect(postep).toEqual([[900, undefined]]);
    expect((await mapaRegionu(katalog, "dolina-klodzka"))?.size).toBe(900);
  });

  it("odpowiedź 404 kończy się błędem i nie zostawia pustej mapy", async () => {
    const { katalog } = katalogWPamieci();
    await expect(
      pobierzMapeRegionu(katalog, "dolina-klodzka", "x", {
        pobierz: async () => new Response("nie ma", { status: 404 }),
      }),
    ).rejects.toThrow("Serwer nie oddał mapy (błąd 404).");
    expect(await mapaRegionu(katalog, "dolina-klodzka")).toBeUndefined();
  });

  it("zerwane połączenie w połowie nie zostawia połowy mapy", async () => {
    const { katalog } = katalogWPamieci();
    await expect(
      pobierzMapeRegionu(katalog, "dolina-klodzka", "x", {
        pobierz: async () => odpowiedz([400, 400, 200], { bladPo: 1 }),
      }),
    ).rejects.toThrow("Pobieranie przerwane. Sprawdź internet i spróbuj jeszcze raz.");
    expect(await mapaRegionu(katalog, "dolina-klodzka")).toBeUndefined();
  });

  it("brak miejsca w telefonie mówi o miejscu, nie o internecie", async () => {
    const { katalog } = katalogWPamieci();
    const pelny: KatalogMap = {
      removeEntry: (nazwa) => katalog.removeEntry(nazwa),
      async getFileHandle(nazwa, opcje) {
        const uchwyt = await katalog.getFileHandle(nazwa, opcje);
        return {
          getFile: () => uchwyt.getFile(),
          async createWritable() {
            const zapis = await uchwyt.createWritable();
            return {
              ...zapis,
              write: async () => {
                throw new DOMException("quota", "QuotaExceededError");
              },
            };
          },
        };
      },
    };
    await expect(
      pobierzMapeRegionu(pelny, "dolina-klodzka", "x", { pobierz: async () => odpowiedz([100]) }),
    ).rejects.toThrow("Za mało miejsca w telefonie na mapę.");
    expect(await mapaRegionu(katalog, "dolina-klodzka")).toBeUndefined();
  });

  it("brak sieci przed startem daje ten sam komunikat", async () => {
    const { katalog } = katalogWPamieci();
    await expect(
      pobierzMapeRegionu(katalog, "dolina-klodzka", "x", {
        pobierz: async () => {
          throw new TypeError("Failed to fetch");
        },
      }),
    ).rejects.toThrow("Pobieranie przerwane. Sprawdź internet i spróbuj jeszcze raz.");
  });

  it("ponowne pobranie po przerwaniu zastępuje dobrą mapę dopiero po sukcesie", async () => {
    const { katalog } = katalogWPamieci();
    await pobierzMapeRegionu(katalog, "dolina-klodzka", "x", {
      pobierz: async () => odpowiedz([500]),
    });
    await expect(
      pobierzMapeRegionu(katalog, "dolina-klodzka", "x", {
        pobierz: async () => odpowiedz([300, 300], { bladPo: 1 }),
      }),
    ).rejects.toThrow();
    expect((await mapaRegionu(katalog, "dolina-klodzka"))?.size).toBe(500);
  });

  it("usunięcie zwalnia miejsce, a usunięcie brakującej mapy nie rzuca", async () => {
    const { katalog } = katalogWPamieci();
    await pobierzMapeRegionu(katalog, "dolina-klodzka", "x", {
      pobierz: async () => odpowiedz([100]),
    });
    await usunMapeRegionu(katalog, "dolina-klodzka");
    expect(await mapaRegionu(katalog, "dolina-klodzka")).toBeUndefined();
    await expect(usunMapeRegionu(katalog, "dolina-klodzka")).resolves.toBeUndefined();
  });
});
