// Pobiera z Overpass API lokale, noclegi i parkingi regionu do public/miejsca/<region>.json (filtry mapy).
// Użycie: npm run miejsca (Node uruchamia TypeScript bez kompilacji). Odświeżać przed wyjazdem.
import { mkdirSync, writeFileSync } from "node:fs";
import { miejscaZOsm, zapytanieOverpass, type ElementOsm, type Miejsce } from "../src/logika/miejsca-osm.ts";

/** Prostokąt [południe, zachód, północ, wschód] – ten sam co wycinek pliku mapy (docs/plany/mapa.md). */
const REGIONY: Record<string, [number, number, number, number]> = {
  "dolina-klodzka": [50.15, 16.15, 50.62, 17.0],
};

const SERWER = "https://overpass-api.de/api/interpreter";

for (const [region, obszar] of Object.entries(REGIONY)) {
  const odpowiedz = await fetch(SERWER, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "globtroter-dev" },
    body: new URLSearchParams({ data: zapytanieOverpass(obszar) }),
  });
  if (!odpowiedz.ok) {
    console.error(`${region}: Overpass odpowiedział ${odpowiedz.status}. Spróbuj za chwilę.`);
    process.exit(1);
  }
  const { elements, remark } = (await odpowiedz.json()) as { elements: ElementOsm[]; remark?: string };
  // Po przekroczeniu czasu Overpass zwraca status 200, `remark` i niepełną listę – nie nadpisujemy nią dobrego pliku.
  if (remark || elements.length === 0) {
    console.error(`${region}: niepełna odpowiedź Overpass (${remark ?? "pusta lista"}). Plik bez zmian, spróbuj za chwilę.`);
    process.exit(1);
  }
  const miejsca = new Map<string, Miejsce>();
  for (const element of elements) {
    for (const miejsce of miejscaZOsm(element)) miejsca.set(`${miejsce.osm} ${miejsce.rodzaj}`, miejsce);
  }
  // Stała kolejność, żeby kolejne pobrania dawały czytelną różnicę w gicie.
  const lista = [...miejsca.values()].sort((a, b) => a.osm.localeCompare(b.osm) || a.rodzaj.localeCompare(b.rodzaj));
  const plik = {
    pobrano: new Date().toISOString().slice(0, 10),
    zrodlo: "© OpenStreetMap (ODbL), przez Overpass API",
    miejsca: lista,
  };
  mkdirSync("public/miejsca", { recursive: true });
  writeFileSync(`public/miejsca/${region}.json`, `${JSON.stringify(plik)}\n`);
  const policz = (r: Miejsce["rodzaj"]) => lista.filter((m) => m.rodzaj === r).length;
  console.log(`${region}: jedzenie ${policz("jedzenie")}, noclegi ${policz("noclegi")}, parkingi ${policz("parkingi")}`);
}
