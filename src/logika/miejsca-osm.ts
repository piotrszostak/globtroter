/** Filtr na mapie, do którego należy miejsce. */
export type RodzajMiejsca = "jedzenie" | "noclegi" | "parkingi";

/** Miejsce z wycinka OpenStreetMap; `osm` np. "node/123" (adres: openstreetmap.org/<osm>). */
export type Miejsce = {
  rodzaj: RodzajMiejsca;
  nazwa?: string;
  lat: number;
  lon: number;
  osm: string;
};

/** Plik `public/miejsca/<region>.json` tworzony przez `npm run miejsca`. */
export type PlikMiejsc = { pobrano: string; zrodlo: string; miejsca: Miejsce[] };

/** Element odpowiedzi Overpass API (`out center tags`): punkt ma lat/lon, obszar – center. */
export type ElementOsm = {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

const JEDZENIE = new Set([
  "restaurant",
  "cafe",
  "fast_food",
  "bar",
  "pub",
  "biergarten",
  "food_court",
]);
const NOCLEGI = new Set([
  "hotel",
  "guest_house",
  "hostel",
  "apartment",
  "chalet",
  "camp_site",
  "motel",
  "alpine_hut",
]);
const PARKING_ZAMKNIETY = new Set(["private", "customers", "no"]);
const RODZAJE = new Set<string>(["jedzenie", "noclegi", "parkingi"]);

/** Zapytanie Overpass dla prostokąta [południe, zachód, północ, wschód] z tymi samymi rodzajami co filtry. */
export function zapytanieOverpass([poludnie, zachod, polnoc, wschod]: [
  number,
  number,
  number,
  number,
]): string {
  const obszar = `(${poludnie},${zachod},${polnoc},${wschod})`;
  return [
    "[out:json][timeout:120];",
    "(",
    `nwr["amenity"~"^(${[...JEDZENIE].join("|")})$"]${obszar};`,
    `nwr["tourism"~"^(${[...NOCLEGI].join("|")})$"]${obszar};`,
    `nwr["amenity"="parking"]${obszar};`,
    ");",
    "out center tags;",
  ].join("");
}

function rodzaje(tagi: Record<string, string>): RodzajMiejsca[] {
  const lista: RodzajMiejsca[] = [];
  if (JEDZENIE.has(tagi.amenity ?? "")) lista.push("jedzenie");
  if (NOCLEGI.has(tagi.tourism ?? "")) lista.push("noclegi");
  if (tagi.amenity === "parking" && !PARKING_ZAMKNIETY.has(tagi.access ?? "")) {
    lista.push("parkingi");
  }
  return lista;
}

const zaokraglij = (stopnie: number) => Math.round(stopnie * 1e6) / 1e6;

/**
 * Miejsca do filtrów: hotel z restauracją daje dwa wpisy z tym samym `osm`;
 * obiekty spoza filtrów, prywatne parkingi i obiekty bez położenia – żadnego.
 */
export function miejscaZOsm(element: ElementOsm): Miejsce[] {
  const lat = element.lat ?? element.center?.lat;
  const lon = element.lon ?? element.center?.lon;
  if (lat === undefined || lon === undefined) return [];
  const nazwa = element.tags?.name;
  return rodzaje(element.tags ?? {}).map((rodzaj) => ({
    rodzaj,
    ...(nazwa ? { nazwa } : {}),
    lat: zaokraglij(lat),
    lon: zaokraglij(lon),
    osm: `${element.type}/${element.id}`,
  }));
}

function poprawne(wpis: unknown): wpis is Miejsce {
  if (typeof wpis !== "object" || wpis === null) return false;
  const m = wpis as Record<string, unknown>;
  return (
    typeof m.rodzaj === "string" &&
    RODZAJE.has(m.rodzaj) &&
    typeof m.lat === "number" &&
    typeof m.lon === "number" &&
    typeof m.osm === "string" &&
    (m.nazwa === undefined || typeof m.nazwa === "string")
  );
}

/** Odczyt pliku miejsc; złe wpisy pomija, brak listy daje pusty plik. */
export function czytajMiejsca(dane: unknown): PlikMiejsc {
  const d = typeof dane === "object" && dane !== null ? (dane as Record<string, unknown>) : {};
  return {
    pobrano: typeof d.pobrano === "string" ? d.pobrano : "",
    zrodlo: typeof d.zrodlo === "string" ? d.zrodlo : "",
    miejsca: Array.isArray(d.miejsca) ? d.miejsca.filter(poprawne) : [],
  };
}
