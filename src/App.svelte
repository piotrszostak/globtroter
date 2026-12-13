<script lang="ts">
  import { onMount } from "svelte";
  import {
    wczytajPodroze,
    wczytajPoprawki,
    wczytajWlasne,
    zapiszPodroz,
    usunPoprawke,
    zapiszPoprawke,
    zapiszWlasna,
  } from "./baza/baza-podrozy";
  import { opisRegionu } from "./dane/regiony";
  import EkranMapy from "./ekrany/EkranMapy.svelte";
  import ListaPodrozy from "./ekrany/ListaPodrozy.svelte";
  import PasekCofnij from "./ekrany/PasekCofnij.svelte";
  import PasekNowejWersji from "./ekrany/PasekNowejWersji.svelte";
  import PlanDnia from "./ekrany/PlanDnia.svelte";
  import type { ZawartoscKopii } from "./logika/kopia-podrozy";
  import { kolejkaZapisu } from "./logika/kolejka-zapisu";
  import { obserwujNowaWersje } from "./logika/nowa-wersja";
  import type { Podroz } from "./logika/podroz";
  import {
    czyZastapiona,
    kluczPoprawki,
    zastosujPoprawki,
    type Poprawka,
    type WlasnaAtrakcja,
  } from "./logika/poprawki";
  import { registerSW } from "virtual:pwa-register";

  let podroze = $state.raw<Podroz[]>([]);
  let poprawki = $state.raw<Poprawka[]>([]);
  let wlasne = $state.raw<WlasnaAtrakcja[]>([]);
  let otwartaId = $state<string | null>(null);
  let bladZapisu = $state<string | null>(null);
  let jestNowaWersja = $state(false);

  const nowaWersja = obserwujNowaWersje(registerSW, (widoczny) => (jestNowaWersja = widoczny));

  /** Dzień, którego mapa jest otwarta; ostatni zostaje, żeby plan wrócił na ten sam dzień. */
  let dataMapy = $state<string | null>(null);
  let ostatniaDataMapy = $state<string | null>(null);

  const otwarta = $derived(podroze.find((podroz) => podroz.id === otwartaId));
  const dzienMapy = $derived(otwarta?.dni.find((dzien) => dzien.data === dataMapy));
  const daneOtwartej = $derived.by(() => {
    if (!otwarta) return undefined;
    const opis = opisRegionu(otwarta.regionId);
    // Region bez pliku też przyjmuje własne atrakcje użytkownika.
    const dane = opis?.dane ?? {
      id: otwarta.regionId,
      nazwa: opis?.nazwa ?? otwarta.regionId,
      sprawdzono: "",
      atrakcje: [],
    };
    return { bezPoprawek: zastosujPoprawki(dane, [], wlasne), zPoprawkami: zastosujPoprawki(dane, poprawki, wlasne) };
  });
  const zastapioneOtwartej = $derived.by(() => {
    const bezPoprawek = daneOtwartej?.bezPoprawek;
    return bezPoprawek ? poprawki.filter((poprawka) => czyZastapiona(bezPoprawek, poprawka)) : [];
  });

  onMount(() => {
    wczytajPodroze()
      .then((wczytane) => {
        podroze = wczytane.podroze;
        if (wczytane.uszkodzone > 0) {
          bladZapisu = `Pominięto uszkodzone zapisy podróży: ${wczytane.uszkodzone}`;
        }
      })
      .catch((blad: unknown) => (bladZapisu = `Nie udało się wczytać podróży: ${String(blad)}`));
    Promise.all([wczytajPoprawki(), wczytajWlasne()])
      .then(([wczytanePoprawki, wczytaneWlasne]) => {
        poprawki = wczytanePoprawki.lista;
        wlasne = wczytaneWlasne.lista;
        const uszkodzone = wczytanePoprawki.uszkodzone + wczytaneWlasne.uszkodzone;
        if (uszkodzone > 0) bladZapisu = `Pominięto uszkodzone poprawki danych: ${uszkodzone}`;
      })
      .catch((blad: unknown) => (bladZapisu = `Nie udało się wczytać poprawek danych: ${String(blad)}`));
  });

  const zapiszPoKolei = kolejkaZapisu(zapiszPodroz);

  // Stan zmienia się od razu, żeby następna zmiana liczyła się od tej, a nie od wersji sprzed zapisu.
  async function zapisz(podroz: Podroz) {
    const istnieje = podroze.some((zapisana) => zapisana.id === podroz.id);
    podroze = istnieje
      ? podroze.map((zapisana) => (zapisana.id === podroz.id ? podroz : zapisana))
      : [...podroze, podroz];
    try {
      await zapiszPoKolei(podroz);
      bladZapisu = null;
    } catch (blad) {
      bladZapisu = `Nie udało się zapisać zmian: ${String(blad)}`;
    }
  }

  // Zapis i usunięcie w jednej kolejce, żeby szybkie „Cofnij” nie wyprzedziło usunięcia.
  const zmienPoprawkePoKolei = kolejkaZapisu(
    (zmiana: { poprawka: Poprawka } | { usunKlucz: string }) =>
      "poprawka" in zmiana ? zapiszPoprawke(zmiana.poprawka) : usunPoprawke(zmiana.usunKlucz),
  );

  async function zapiszPoprawkeDanych(poprawka: Poprawka) {
    const klucz = kluczPoprawki(poprawka);
    poprawki = [...poprawki.filter((znana) => kluczPoprawki(znana) !== klucz), poprawka];
    try {
      await zmienPoprawkePoKolei({ poprawka });
      bladZapisu = null;
    } catch (blad) {
      bladZapisu = `Nie udało się zapisać poprawki: ${String(blad)}`;
    }
  }

  let cofniecie = $state<{ tekst: string; cofnij: () => void } | null>(null);
  let zegarCofniecia: ReturnType<typeof setTimeout> | undefined;

  function pokazCofniecie(tekst: string, cofnij: () => void) {
    clearTimeout(zegarCofniecia);
    cofniecie = { tekst, cofnij };
    zegarCofniecia = setTimeout(() => (cofniecie = null), 6000);
  }

  async function usunPoprawkeDanych(klucz: string) {
    const usunieta = poprawki.find((znana) => kluczPoprawki(znana) === klucz);
    if (!usunieta) return;
    poprawki = poprawki.filter((znana) => znana !== usunieta);
    pokazCofniecie("Usunięto poprawkę", () => {
      cofniecie = null;
      void zapiszPoprawkeDanych(usunieta);
    });
    try {
      await zmienPoprawkePoKolei({ usunKlucz: klucz });
      bladZapisu = null;
    } catch (blad) {
      bladZapisu = `Nie udało się usunąć poprawki: ${String(blad)}`;
    }
  }

  const zapiszWlasnaPoKolei = kolejkaZapisu(zapiszWlasna);

  async function zapiszWlasnaAtrakcje(atrakcja: WlasnaAtrakcja) {
    wlasne = [...wlasne.filter((znana) => znana.id !== atrakcja.id), atrakcja];
    try {
      await zapiszWlasnaPoKolei(atrakcja);
      bladZapisu = null;
    } catch (blad) {
      bladZapisu = `Nie udało się zapisać atrakcji: ${String(blad)}`;
    }
  }

  function utworz(podroz: Podroz) {
    otwartaId = podroz.id;
    void zapisz(podroz);
  }

  function dodajWczytane(wczytane: ZawartoscKopii) {
    for (const podroz of wczytane.podroze) void zapisz(podroz);
    for (const poprawka of wczytane.poprawki) void zapiszPoprawkeDanych(poprawka);
    for (const atrakcja of wczytane.wlasne) void zapiszWlasnaAtrakcje(atrakcja);
  }
</script>

{#if bladZapisu || jestNowaWersja || cofniecie}
  <div class="komunikaty">
    {#if bladZapisu}
      <p class="blad" role="alert">{bladZapisu}</p>
    {/if}
    {#if cofniecie}
      <PasekCofnij tekst={cofniecie.tekst} onCofnij={cofniecie.cofnij} />
    {/if}
    {#if jestNowaWersja}
      <PasekNowejWersji onOdswiez={() => void nowaWersja.odswiez()} />
    {/if}
  </div>
{/if}

{#if otwarta && dzienMapy}
  <EkranMapy regionId={otwarta.regionId} dzien={dzienMapy} dane={daneOtwartej?.zPoprawkami} onWroc={() => (dataMapy = null)} />
{:else if otwarta}
  <PlanDnia podroz={otwarta} dzienStartowy={ostatniaDataMapy} onMapa={(data) => (dataMapy = ostatniaDataMapy = data)} dane={daneOtwartej?.zPoprawkami} zastapione={zastapioneOtwartej} onZmiana={zapisz} onPoprawka={(poprawka) => void zapiszPoprawkeDanych(poprawka)}
    onNowaAtrakcja={(atrakcja) => void zapiszWlasnaAtrakcje(atrakcja)}
    onUsunPoprawke={(klucz) => void usunPoprawkeDanych(klucz)} onWroc={() => {
      otwartaId = null;
      ostatniaDataMapy = null;
    }} />
{:else}
  <ListaPodrozy {podroze} {poprawki} {wlasne} onOtworz={(id) => (otwartaId = id)} onUtworz={utworz} onWczytaj={dodajWczytane} />
{/if}

<style>
  .komunikaty {
    position: fixed;
    inset-block-start: calc(8px + env(safe-area-inset-top));
    inset-inline: 8px;
    z-index: 10;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .blad {
    margin: 0;
    padding: 10px 12px;
    border-radius: 12px;
    background: #fde2df;
    color: #7a1d12;
    font-size: 14px;
  }
</style>
