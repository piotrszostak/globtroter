<script lang="ts">
  import "maplibre-gl/dist/maplibre-gl.css";
  import * as maplibregl from "maplibre-gl";
  // Vite przenosi bibliotekę, więc wątek roboczy MapLibre (ES module) budujemy osobno i podajemy jego adres.
  import adresWatku from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
  import { FileSource, PMTiles, Protocol } from "pmtiles";
  import { onDestroy } from "svelte";
  import { katalogMapWPrzegladarce, mapaRegionu } from "../baza/mapy-regionow";
  import { dataPolska, etykietaDnia } from "../logika/daty";
  import { czytajMiejsca, type RodzajMiejsca } from "../logika/miejsca-osm";
  import { adresInnejAplikacji, obszarPinezek, pinezkiDnia, type Pinezka } from "../logika/mapa-dnia";
  import type { Dzien } from "../logika/podroz";
  import type { Region } from "../logika/region";
  import { stylMapy } from "./styl-mapy";

  type Wlasciwosci = {
    regionId: string;
    dzien: Dzien;
    dane: Region | undefined;
    onWroc: () => void;
  };
  let { regionId, dzien, dane, onWroc }: Wlasciwosci = $props();

  const { pinezki, bezPolozenia } = $derived(pinezkiDnia(dzien, dane?.atrakcje ?? []));

  /** Filtry z makiety „Mapa dnia”; kolory w zmiennych CSS z `styl.css`. */
  const FILTRY_MIEJSC: { rodzaj: RodzajMiejsca; etykieta: string; zmienna: string; bezNazwy: string }[] = [
    { rodzaj: "jedzenie", etykieta: "Jedzenie", zmienna: "--kolor-jedzenia", bezNazwy: "Lokal bez nazwy" },
    { rodzaj: "noclegi", etykieta: "Noclegi", zmienna: "--kolor-noclegow", bezNazwy: "Nocleg bez nazwy" },
    { rodzaj: "parkingi", etykieta: "Parkingi", zmienna: "--kolor-parkingow", bezNazwy: "Parking" },
  ];
  let widoczne = $state({ atrakcje: true, jedzenie: true, noclegi: false, parkingi: true });
  let miejscaGotowe = $state(false);
  let pobranoMiejsca = "";

  let kontener = $state<HTMLDivElement>();
  let blad = $state<string | null>(null);
  let mapa: maplibregl.Map | undefined;
  let znaczniki = $state.raw<{ pinezka: Pinezka; znacznik: maplibregl.Marker }[]>([]);

  // Protokół „pmtiles://” rejestrujemy raz na całą aplikację (wymóg biblioteki pmtiles).
  const protokol = new Protocol();
  let zarejestrowany = false;

  $effect(() => {
    const element = kontener;
    if (!element || mapa) return;
    void otworz(element);
  });

  // Ekran zamknięty, zanim mapa powstała: otworz() nie może jej już tworzyć.
  let zamkniety = false;
  onDestroy(() => {
    zamkniety = true;
    mapa?.remove();
  });

  async function otworz(element: HTMLDivElement) {
    const plik = await mapaRegionu(await katalogMapWPrzegladarce(), regionId).catch(() => undefined);
    if (zamkniety) return;
    if (!plik) {
      blad = "Mapy tego regionu nie ma w telefonie. Wróć do planu i ją pobierz.";
      return;
    }
    const archiwum = new PMTiles(new FileSource(plik));
    if (!zarejestrowany) {
      maplibregl.setWorkerUrl(adresWatku);
      maplibregl.addProtocol("pmtiles", protokol.tile);
      zarejestrowany = true;
    }
    protokol.add(archiwum);
    const naglowek = await archiwum.getHeader();
    if (zamkniety) return;
    const region: [[number, number], [number, number]] = [
      [naglowek.minLon, naglowek.minLat],
      [naglowek.maxLon, naglowek.maxLat],
    ];
    const zasoby = new URL(`${import.meta.env.BASE_URL}mapa-zasoby/`, location.href).href;

    mapa = new maplibregl.Map({
      container: element,
      style: stylMapy(zasoby, archiwum.source.getKey()),
      bounds: obszarPinezek(pinezki) ?? region,
      fitBoundsOptions: { padding: { top: 90, bottom: 70, left: 70, right: 80 }, maxZoom: 14 },
      maxBounds: region,
      attributionControl: false,
      locale: {
        "GeolocateControl.FindMyLocation": "Moja pozycja",
        "GeolocateControl.LocationNotAvailable": "Położenie niedostępne",
        "NavigationControl.ResetBearing": "Północ u góry",
        "NavigationControl.ZoomIn": "Przybliż",
        "NavigationControl.ZoomOut": "Oddal",
      },
    });
    mapa.addControl(
      new maplibregl.AttributionControl({
        compact: false,
        customAttribution: '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>',
      }),
      "bottom-left",
    );
    mapa.addControl(
      new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true }, trackUserLocation: true }),
      "top-right",
    );
    mapa.addControl(new maplibregl.NavigationControl({ showZoom: false }), "top-right");

    znaczniki = pinezki.map((pinezka) => {
      const znacznik = new maplibregl.Marker({ element: elementPinezki(pinezka) })
        .setLngLat([pinezka.polozenie.lon, pinezka.polozenie.lat])
        .setPopup(new maplibregl.Popup({ offset: 20, closeButton: false }).setDOMContent(dymek(pinezka)))
        .addTo(mapa as maplibregl.Map);
      return { pinezka, znacznik };
    });

    const gotowa = mapa;
    gotowa.on("load", () => void dodajMiejsca(gotowa));
  }

  /** Lokale, noclegi i parkingi z wycinka OSM jako kółka; region bez pliku zostaje z samymi atrakcjami. */
  async function dodajMiejsca(m: maplibregl.Map) {
    const odpowiedz = await fetch(`${import.meta.env.BASE_URL}miejsca/${regionId}.json`).catch(() => undefined);
    if (zamkniety || !odpowiedz?.ok) return;
    const plik = czytajMiejsca(await odpowiedz.json().catch(() => null));
    if (zamkniety || plik.miejsca.length === 0) return;
    pobranoMiejsca = plik.pobrano;
    m.addSource("miejsca", {
      type: "geojson",
      data: {
        type: "FeatureCollection",
        features: plik.miejsca.map((miejsce) => ({
          type: "Feature",
          geometry: { type: "Point", coordinates: [miejsce.lon, miejsce.lat] },
          properties: miejsce,
        })),
      },
    });
    const css = getComputedStyle(document.documentElement);
    for (const filtr of FILTRY_MIEJSC) {
      m.addLayer({
        id: `miejsca-${filtr.rodzaj}`,
        type: "circle",
        source: "miejsca",
        minzoom: 11,
        filter: ["==", ["get", "rodzaj"], filtr.rodzaj],
        layout: { visibility: widoczne[filtr.rodzaj] ? "visible" : "none" },
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 11, 4, 15, 8],
          "circle-color": css.getPropertyValue(filtr.zmienna).trim(),
          "circle-stroke-color": css.getPropertyValue("--bialy").trim(),
          "circle-stroke-width": 1.5,
        },
      });
    }
    // Jedna obsługa dla wszystkich warstw: schronisko jest i lokalem, i noclegiem, a dymek ma być jeden.
    const warstwy = FILTRY_MIEJSC.map((filtr) => `miejsca-${filtr.rodzaj}`);
    m.on("click", warstwy, (zdarzenie) => {
      // Stuknięcie w pinezkę atrakcji otwiera jej dymek; kółko pod spodem ma wtedy milczeć.
      if ((zdarzenie.originalEvent.target as Element).closest(".maplibregl-marker")) return;
      const cecha = zdarzenie.features?.[0];
      const filtr = FILTRY_MIEJSC.find((f) => f.rodzaj === cecha?.properties.rodzaj);
      if (!cecha || !filtr || cecha.geometry.type !== "Point") return;
      const [lon, lat] = cecha.geometry.coordinates as [number, number];
      const nazwa = typeof cecha.properties.nazwa === "string" ? cecha.properties.nazwa : filtr.bezNazwy;
      new maplibregl.Popup({ closeButton: false })
        .setLngLat([lon, lat])
        .setDOMContent(dymekMiejsca(nazwa, filtr.etykieta, { lat, lon }))
        .addTo(m);
    });
    miejscaGotowe = true;
  }

  $effect(() => {
    if (!miejscaGotowe || !mapa) return;
    for (const filtr of FILTRY_MIEJSC) {
      mapa.setLayoutProperty(`miejsca-${filtr.rodzaj}`, "visibility", widoczne[filtr.rodzaj] ? "visible" : "none");
    }
  });

  // Osobno od miejsc: przełącznik „Atrakcje” działa też w regionie bez pliku miejsc.
  $effect(() => {
    const pokazane = widoczne.atrakcje;
    for (const { znacznik } of znaczniki) {
      znacznik.getElement().hidden = !pokazane;
      if (!pokazane && znacznik.getPopup()?.isOpen()) znacznik.togglePopup();
    }
  });

  function dymekMiejsca(nazwa: string, rodzaj: string, polozenie: { lat: number; lon: number }): HTMLElement {
    const calosc = document.createElement("div");
    calosc.className = "dymek";
    const tytul = document.createElement("p");
    tytul.className = "dymek-nazwa";
    tytul.textContent = nazwa;
    const opis = document.createElement("p");
    opis.className = "dymek-godzina";
    opis.textContent = `${rodzaj} · dane OSM z ${dataPolska(pobranoMiejsca)}`;
    const link = document.createElement("a");
    link.className = "dymek-link";
    link.href = adresInnejAplikacji(polozenie, nazwa);
    link.textContent = "Otwórz w innej aplikacji";
    calosc.append(tytul, opis, link);
    return calosc;
  }

  function elementPinezki(pinezka: Pinezka): HTMLElement {
    const przycisk = document.createElement("button");
    przycisk.type = "button";
    przycisk.className = "pinezka";
    przycisk.textContent = String(pinezka.numer);
    przycisk.setAttribute("aria-label", `${pinezka.numer}. ${pinezka.nazwa}, ${pinezka.godzina}`);
    return przycisk;
  }

  function dymek(pinezka: Pinezka): HTMLElement {
    const calosc = document.createElement("div");
    calosc.className = "dymek";
    const nazwa = document.createElement("p");
    nazwa.className = "dymek-nazwa";
    nazwa.textContent = `${pinezka.numer}. ${pinezka.nazwa}`;
    const godzina = document.createElement("p");
    godzina.className = "dymek-godzina";
    godzina.textContent = pinezka.godzina;
    const link = document.createElement("a");
    link.className = "dymek-link";
    link.href = adresInnejAplikacji(pinezka.polozenie, pinezka.nazwa);
    link.textContent = "Otwórz w innej aplikacji";
    calosc.append(nazwa, godzina, link);
    return calosc;
  }

  function pokaz(pinezka: Pinezka) {
    const wpis = znaczniki.find((z) => z.pinezka.punktId === pinezka.punktId);
    if (!mapa || !wpis) return;
    widoczne.atrakcje = true;
    mapa.flyTo({ center: [pinezka.polozenie.lon, pinezka.polozenie.lat], zoom: Math.max(mapa.getZoom(), 14) });
    if (!wpis.znacznik.getPopup()?.isOpen()) wpis.znacznik.togglePopup();
  }
</script>

<main class="ekran">
  <div class="mapa" bind:this={kontener} role="region" aria-label="Mapa regionu"></div>

  <button type="button" class="okragly" aria-label="Wróć do planu dnia" onclick={onWroc}>
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
  </button>

  <div class="filtry" role="group" aria-label="Co pokazać na mapie">
    <button type="button" class="filtr" aria-pressed={widoczne.atrakcje} onclick={() => (widoczne.atrakcje = !widoczne.atrakcje)}>
      <span class="kropka atrakcje"></span>Atrakcje
    </button>
    {#if miejscaGotowe}
      {#each FILTRY_MIEJSC as filtr (filtr.rodzaj)}
        <button
          type="button"
          class="filtr"
          aria-pressed={widoczne[filtr.rodzaj]}
          onclick={() => (widoczne[filtr.rodzaj] = !widoczne[filtr.rodzaj])}
        >
          <span class="kropka {filtr.rodzaj}"></span>{filtr.etykieta}
        </button>
      {/each}
    {/if}
  </div>

  <section class="panel" aria-labelledby="tytul-mapy">
    <p class="nadtytul">Mapa dnia</p>
    <h1 id="tytul-mapy">{etykietaDnia(dzien.data)}</h1>

    {#if blad}
      <p class="blad" role="alert">{blad}</p>
    {:else if pinezki.length > 0}
      <ul class="przystanki">
        {#each pinezki as pinezka (pinezka.punktId)}
          <li>
            <button type="button" class="przystanek" onclick={() => pokaz(pinezka)}>
              <b>{pinezka.numer}</b>
              {pinezka.nazwa}
            </button>
          </li>
        {/each}
      </ul>
    {:else}
      <p class="opis">Ten dzień nie ma jeszcze atrakcji z położeniem na mapie.</p>
    {/if}
    {#if bezPolozenia.length > 0}
      <p class="opis">Bez położenia na mapie: {bezPolozenia.join(", ")}.</p>
    {/if}
    <p class="opis offline">
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5" /></svg>
      Mapa działa bez internetu
    </p>
    <button type="button" class="przycisk-drugi" onclick={onWroc}>Plan</button>
  </section>
</main>

<style>
  .ekran {
    position: relative;
    block-size: 100dvh;
    max-inline-size: 480px;
    margin-inline: auto;
    display: flex;
    flex-direction: column;
    background: var(--tlo);
    overflow: hidden;
  }

  .mapa {
    position: relative;
    flex: 1;
    min-block-size: 0;
  }

  .okragly {
    position: absolute;
    inset-block-start: var(--odstep-l);
    inset-inline-start: var(--odstep-l);
    inline-size: 44px;
    block-size: 44px;
    border: 0;
    border-radius: var(--promien-okragly);
    background: var(--bialy);
    color: var(--granat);
    box-shadow: var(--cien-nad-mapa);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .filtry {
    position: absolute;
    inset-block-start: var(--odstep-l);
    inset-inline: var(--obok-przycisku-mapy);
    display: flex;
    flex-wrap: wrap;
    gap: var(--odstep-s);
  }

  .filtr {
    min-block-size: 36px;
    padding: 0 var(--odstep-m);
    border: 1px solid var(--ramka-pola);
    border-radius: var(--promien-przycisku);
    background: var(--bialy);
    color: var(--tekst);
    font: 500 13px var(--font-tekst);
    display: flex;
    align-items: center;
    gap: var(--odstep-s);
    box-shadow: var(--cien-nad-mapa);
    cursor: pointer;
  }

  .filtr[aria-pressed="true"] {
    border-color: var(--granat);
    background: var(--granat);
    color: var(--bialy);
    font-weight: 600;
  }

  .kropka {
    inline-size: 10px;
    block-size: 10px;
    border: 1.5px solid var(--bialy);
    border-radius: 50%;
  }

  .kropka.atrakcje {
    background: var(--granat);
  }

  .kropka.jedzenie {
    background: var(--kolor-jedzenia);
  }

  .kropka.noclegi {
    background: var(--kolor-noclegow);
  }

  .kropka.parkingi {
    background: var(--kolor-parkingow);
  }

  .panel {
    position: relative;
    margin-block-start: calc(-1 * var(--promien-panelu));
    padding: var(--odstep-xl);
    background: var(--panel);
    border-start-start-radius: var(--promien-panelu);
    border-start-end-radius: var(--promien-panelu);
    box-shadow: var(--cien-panelu);
    display: flex;
    flex-direction: column;
    gap: var(--odstep-m);
  }

  .nadtytul {
    margin: 0;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--tekst-cichy);
  }

  h1 {
    margin: calc(-1 * var(--odstep-s)) 0 0;
    font-size: 24px;
    font-weight: 600;
    color: var(--granat);
  }

  .przystanki {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    gap: var(--odstep-s);
    overflow-x: auto;
  }

  .przystanek {
    flex: none;
    min-block-size: 44px;
    padding: 0 var(--odstep-m);
    border: 1px solid var(--ramka-chipa);
    border-radius: var(--promien-ramki);
    background: var(--bialy);
    color: var(--tekst);
    font: 13px var(--font-tekst);
    cursor: pointer;
  }

  .opis {
    margin: 0;
    font-size: 13px;
    line-height: 1.45;
    color: var(--tekst-cichy);
  }

  .offline {
    display: flex;
    align-items: center;
    gap: var(--odstep-s);
  }

  .offline svg {
    color: var(--granat);
  }

  .blad {
    margin: 0;
    padding: var(--odstep-m);
    border-radius: var(--promien-ramki);
    background: var(--tlo-bledu);
    color: var(--tekst-bledu);
    font-size: 14px;
  }

  .przycisk-drugi {
    block-size: 52px;
    border: 1px solid var(--granat);
    border-radius: var(--promien-przycisku-duzego);
    background: transparent;
    color: var(--granat);
    font: 600 15px var(--font-tekst);
    cursor: pointer;
  }

  button:focus-visible {
    outline: 3px solid var(--akcent);
    outline-offset: 2px;
  }

  /* Elementy tworzone przez MapLibre (pinezki, dymki, przyciski) leżą poza szablonem komponentu. */
  .mapa :global(.pinezka) {
    inline-size: 30px;
    block-size: 30px;
    border: 2px solid var(--bialy);
    border-radius: 50%;
    background: var(--granat);
    color: var(--akcent);
    font: 700 13px var(--font-tekst);
    box-shadow: var(--cien-nad-mapa);
    cursor: pointer;
  }

  .mapa :global(.dymek) {
    font-family: var(--font-tekst);
  }

  .mapa :global(.dymek p) {
    margin: 0;
  }

  .mapa :global(.dymek-nazwa) {
    font-weight: 600;
    color: var(--granat);
  }

  .mapa :global(.dymek-godzina) {
    color: var(--tekst-cichy);
  }

  .mapa :global(.dymek-link) {
    display: inline-block;
    margin-block-start: var(--odstep-s);
    color: var(--granat);
    font-weight: 600;
  }

  .mapa :global(.maplibregl-ctrl-top-right) {
    inset-block-start: var(--odstep-l);
    inset-inline-end: var(--odstep-l);
  }

  .mapa :global(.maplibregl-ctrl-top-right .maplibregl-ctrl) {
    margin: 0 0 var(--odstep-s);
  }

  .mapa :global(.maplibregl-ctrl-group) {
    border-radius: var(--promien-ramki);
    box-shadow: var(--cien-nad-mapa);
  }

  .mapa :global(.maplibregl-ctrl-group button) {
    inline-size: 44px;
    block-size: 44px;
  }

  .mapa :global(.maplibregl-ctrl-attrib) {
    margin-block-end: calc(var(--promien-panelu) + var(--odstep-s));
  }
</style>
