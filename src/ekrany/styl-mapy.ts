import { layers, namedFlavor, type Flavor } from "@protomaps/basemaps";
import type { StyleSpecification } from "maplibre-gl";

/** Kolory z makiety „Mapa dnia” na bazie jasnego stylu Protomaps (wygląd CC0). */
const KOLORY_MAKIETY: Flavor = {
  ...namedFlavor("light"),
  background: "#E9EEE4",
  earth: "#E9EEE4",
  park_a: "#CFDDC6",
  park_b: "#CFDDC6",
  wood_a: "#B8CDB0",
  wood_b: "#B8CDB0",
  scrub_a: "#CFDDC6",
  scrub_b: "#CFDDC6",
  water: "#B9D4E0",
  minor_a: "#FFFFFF",
  minor_b: "#FFFFFF",
  major: "#FFFFFF",
  highway: "#FFFFFF",
  city_label: "#1F3B4A",
  subplace_label: "#3D4C53",
};

/**
 * Styl mapy regionu z pliku w telefonie. `zasoby`: pełny adres katalogu `mapa-zasoby/`
 * z fontami napisów i ikonami miejsc (w paczce aplikacji, działają offline).
 */
export function stylMapy(zasoby: string, kluczPliku: string): StyleSpecification {
  return {
    version: 8,
    glyphs: `${zasoby}fonty/{fontstack}/{range}.pbf`,
    sprite: `${zasoby}ikony/light`,
    sources: {
      region: { type: "vector", url: `pmtiles://${kluczPliku}`, attribution: "" },
    },
    layers: layers("region", KOLORY_MAKIETY, { lang: "pl" }),
  };
}
