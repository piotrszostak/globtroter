<script lang="ts">
  import { onMount } from "svelte";
  import { wczytajPodroze, zapiszPodroz } from "./baza/baza-podrozy";
  import ListaPodrozy from "./ekrany/ListaPodrozy.svelte";
  import PasekNowejWersji from "./ekrany/PasekNowejWersji.svelte";
  import PlanDnia from "./ekrany/PlanDnia.svelte";
  import { kolejkaZapisu } from "./logika/kolejka-zapisu";
  import { obserwujNowaWersje } from "./logika/nowa-wersja";
  import type { Podroz } from "./logika/podroz";
  import { registerSW } from "virtual:pwa-register";

  let podroze = $state.raw<Podroz[]>([]);
  let otwartaId = $state<string | null>(null);
  let bladZapisu = $state<string | null>(null);
  let jestNowaWersja = $state(false);

  const nowaWersja = obserwujNowaWersje(registerSW, (widoczny) => (jestNowaWersja = widoczny));

  const otwarta = $derived(podroze.find((podroz) => podroz.id === otwartaId));

  onMount(() => {
    wczytajPodroze()
      .then((wczytane) => {
        podroze = wczytane.podroze;
        if (wczytane.uszkodzone > 0) {
          bladZapisu = `Pominięto uszkodzone zapisy podróży: ${wczytane.uszkodzone}`;
        }
      })
      .catch((blad: unknown) => (bladZapisu = `Nie udało się wczytać podróży: ${String(blad)}`));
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

  function utworz(podroz: Podroz) {
    otwartaId = podroz.id;
    void zapisz(podroz);
  }

  function dodajWczytane(wczytane: Podroz[]) {
    for (const podroz of wczytane) void zapisz(podroz);
  }
</script>

{#if bladZapisu || jestNowaWersja}
  <div class="komunikaty">
    {#if bladZapisu}
      <p class="blad" role="alert">{bladZapisu}</p>
    {/if}
    {#if jestNowaWersja}
      <PasekNowejWersji onOdswiez={() => void nowaWersja.odswiez()} />
    {/if}
  </div>
{/if}

{#if otwarta}
  <PlanDnia podroz={otwarta} onZmiana={zapisz} onWroc={() => (otwartaId = null)} />
{:else}
  <ListaPodrozy {podroze} onOtworz={(id) => (otwartaId = id)} onUtworz={utworz} onWczytaj={dodajWczytane} />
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
