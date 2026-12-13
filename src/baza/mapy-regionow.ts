/** Część FileSystemWritableFileStream z OPFS, której używamy. */
export interface ZapisPliku {
  write(kawalek: Uint8Array): Promise<void>;
  close(): Promise<void>;
  abort(): Promise<void>;
}

/** Część FileSystemFileHandle z OPFS, której używamy. */
export interface UchwytPliku {
  getFile(): Promise<File>;
  createWritable(): Promise<ZapisPliku>;
}

/** Część FileSystemDirectoryHandle z OPFS, której używamy (w testach katalog w pamięci). */
export interface KatalogMap {
  getFileHandle(nazwa: string, opcje?: { create?: boolean }): Promise<UchwytPliku>;
  removeEntry(nazwa: string): Promise<void>;
}

const PRZERWANE = "Pobieranie przerwane. Sprawdź internet i spróbuj jeszcze raz.";

function nazwaPliku(regionId: string): string {
  return `${regionId}.pmtiles`;
}

function brakPliku(blad: unknown): boolean {
  return blad instanceof DOMException && blad.name === "NotFoundError";
}

/** Katalog map w prywatnej pamięci strony (OPFS); poza IndexedDB, bo mapa to jeden duży plik. */
export async function katalogMapWPrzegladarce(): Promise<KatalogMap> {
  const glowny = await navigator.storage.getDirectory();
  return (await glowny.getDirectoryHandle("mapy", { create: true })) as unknown as KatalogMap;
}

/** Zapisana mapa regionu albo `undefined`, gdy jeszcze jej nie pobrano. */
export async function mapaRegionu(
  katalog: KatalogMap,
  regionId: string,
): Promise<File | undefined> {
  try {
    const plik = await (await katalog.getFileHandle(nazwaPliku(regionId))).getFile();
    return plik.size > 0 ? plik : undefined;
  } catch (blad) {
    if (brakPliku(blad)) return undefined;
    throw blad;
  }
}

/**
 * Pobiera mapę regionu do telefonu. Zapis OPFS trafia do pliku dopiero po zamknięciu,
 * więc przerwane pobieranie nie zostawia połowy mapy, a wcześniejsza mapa zostaje.
 */
export async function pobierzMapeRegionu(
  katalog: KatalogMap,
  regionId: string,
  adres: string,
  {
    pobierz = (url: string) => fetch(url),
    naPostep = () => {},
  }: {
    pobierz?: (url: string) => Promise<Response>;
    naPostep?: (bajty: number, razem?: number) => void;
  } = {},
): Promise<void> {
  let odpowiedz: Response;
  try {
    odpowiedz = await pobierz(adres);
  } catch {
    throw new Error(PRZERWANE);
  }
  if (!odpowiedz.ok || !odpowiedz.body)
    throw new Error(`Serwer nie oddał mapy (błąd ${odpowiedz.status}).`);

  // Przy kompresji Content-Length liczy bajty skompresowane, a strumień oddaje rozpakowane.
  const naglowek = odpowiedz.headers.has("Content-Encoding")
    ? 0
    : Number(odpowiedz.headers.get("Content-Length"));
  const razem = naglowek > 0 ? naglowek : undefined;
  const nazwa = nazwaPliku(regionId);
  const byla = await mapaRegionu(katalog, regionId);
  const zapis = await (await katalog.getFileHandle(nazwa, { create: true })).createWritable();
  const czytnik = odpowiedz.body.getReader();
  let bajty = 0;
  try {
    for (;;) {
      const { done, value } = await czytnik.read();
      if (done) break;
      await zapis.write(value);
      bajty += value.length;
      naPostep(bajty, razem);
    }
    if (razem !== undefined && bajty !== razem) throw new Error("niepełny plik");
  } catch (blad) {
    await zapis.abort().catch(() => {});
    // Pusty plik po pierwszej nieudanej próbie nie może udawać mapy.
    if (!byla) await katalog.removeEntry(nazwa).catch(() => {});
    if (blad instanceof DOMException && blad.name === "QuotaExceededError") {
      throw new Error("Za mało miejsca w telefonie na mapę.");
    }
    throw new Error(PRZERWANE);
  }
  await zapis.close();
}

/** Usuwa mapę regionu z telefonu; brak mapy to nie błąd. */
export async function usunMapeRegionu(katalog: KatalogMap, regionId: string): Promise<void> {
  try {
    await katalog.removeEntry(nazwaPliku(regionId));
  } catch (blad) {
    if (!brakPliku(blad)) throw blad;
  }
}
