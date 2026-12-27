import { describe, expect, it } from "vitest";
import { czytajMiejsca, miejscaZOsm, type ElementOsm, type PlikMiejsc } from "./miejsca-osm";

const miejsceZOsm = (element: ElementOsm) => miejscaZOsm(element)[0];

describe("miejsce z OpenStreetMap", () => {
  it("hotel z restauracją (jeden obiekt OSM) trafia i do Jedzenia, i do Noclegów", () => {
    const hotel = {
      type: "way" as const,
      id: 9,
      center: { lat: 50.4, lon: 16.2 },
      tags: { amenity: "restaurant", tourism: "hotel", name: "Hotel Praha" },
    };
    expect(miejscaZOsm(hotel).map((m) => [m.rodzaj, m.osm])).toEqual([
      ["jedzenie", "way/9"],
      ["noclegi", "way/9"],
    ]);
  });

  it("restauracja (punkt) trafia do Jedzenia z nazwą i adresem obiektu", () => {
    expect(
      miejsceZOsm({
        type: "node",
        id: 42,
        lat: 50.4834561,
        lon: 16.3421,
        tags: { amenity: "restaurant", name: "Pod Szczelińcem" },
      }),
    ).toEqual({
      rodzaj: "jedzenie",
      nazwa: "Pod Szczelińcem",
      lat: 50.483456,
      lon: 16.3421,
      osm: "node/42",
    });
  });

  it("pensjonat narysowany jako obszar bierze środek z Overpass (out center)", () => {
    expect(
      miejsceZOsm({
        type: "way",
        id: 7,
        center: { lat: 50.44, lon: 16.65 },
        tags: { tourism: "guest_house", name: "Willa" },
      }),
    ).toEqual({ rodzaj: "noclegi", nazwa: "Willa", lat: 50.44, lon: 16.65, osm: "way/7" });
  });

  it("parking bez nazwy zostaje, bez pola nazwy", () => {
    expect(
      miejsceZOsm({ type: "node", id: 1, lat: 50.3, lon: 16.5, tags: { amenity: "parking" } }),
    ).toEqual({
      rodzaj: "parkingi",
      lat: 50.3,
      lon: 16.5,
      osm: "node/1",
    });
  });

  it("pomija parkingi prywatne i tylko dla klientów", () => {
    expect(
      miejsceZOsm({
        type: "node",
        id: 2,
        lat: 1,
        lon: 1,
        tags: { amenity: "parking", access: "private" },
      }),
    ).toBeUndefined();
    expect(
      miejsceZOsm({
        type: "node",
        id: 3,
        lat: 1,
        lon: 1,
        tags: { amenity: "parking", access: "customers" },
      }),
    ).toBeUndefined();
  });

  it("pomija obiekty spoza filtrów i bez położenia", () => {
    expect(
      miejsceZOsm({ type: "node", id: 4, lat: 1, lon: 1, tags: { amenity: "bench" } }),
    ).toBeUndefined();
    expect(miejsceZOsm({ type: "relation", id: 5, tags: { amenity: "cafe" } })).toBeUndefined();
  });

  it("kawiarnia, bar szybkiej obsługi, kemping i schronisko też mają filtr", () => {
    const rodzaj = (tags: Record<string, string>) =>
      miejsceZOsm({ type: "node", id: 9, lat: 1, lon: 1, tags })?.rodzaj;
    expect(rodzaj({ amenity: "cafe" })).toBe("jedzenie");
    expect(rodzaj({ amenity: "fast_food" })).toBe("jedzenie");
    expect(rodzaj({ tourism: "camp_site" })).toBe("noclegi");
    expect(rodzaj({ tourism: "alpine_hut" })).toBe("noclegi");
  });
});

describe("odczyt pliku miejsc", () => {
  const dobry: PlikMiejsc = {
    pobrano: "2026-12-13",
    zrodlo: "© OpenStreetMap (ODbL), Overpass API",
    miejsca: [{ rodzaj: "jedzenie", nazwa: "Bar", lat: 50.4, lon: 16.4, osm: "node/1" }],
  };

  it("przyjmuje poprawny plik", () => {
    expect(czytajMiejsca(dobry)).toEqual(dobry);
  });

  it("pomija pojedyncze złe wpisy zamiast odrzucać cały plik", () => {
    const zle = {
      ...dobry,
      miejsca: [
        ...dobry.miejsca,
        { rodzaj: "kino", lat: 1, lon: 1, osm: "node/2" },
        { rodzaj: "parkingi", lat: "x" },
      ],
    };
    expect(czytajMiejsca(zle).miejsca).toEqual(dobry.miejsca);
  });

  it("plik bez listy miejsc jest pusty, a nie błędem", () => {
    expect(czytajMiejsca({}).miejsca).toEqual([]);
    expect(czytajMiejsca(null).miejsca).toEqual([]);
  });
});
