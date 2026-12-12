<script lang="ts">
  import { onMount } from "svelte";
  import { wczytajPodroze, zapiszPodroz } from "./baza/baza-podrozy";
  import ListaPodrozy from "./ekrany/ListaPodrozy.svelte";
  import PlanDnia from "./ekrany/PlanDnia.svelte";
  import type { Podroz } from "./logika/podroz";

  let podroze = $state.raw<Podroz[]>([]);
  let otwartaId = $state<string | null>(null);
  let bladZapisu = $state<string | null>(null);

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

  async function zapisz(podroz: Podroz) {
    try {
      await zapiszPodroz(podroz);
      bladZapisu = null;
      const istnieje = podroze.some((zapisana) => zapisana.id === podroz.id);
      podroze = istnieje
        ? podroze.map((zapisana) => (zapisana.id === podroz.id ? podroz : zapisana))
        : [...podroze, podroz];
    } catch (blad) {
      bladZapisu = `Nie udało się zapisać zmian: ${String(blad)}`;
    }
  }

  async function utworz(podroz: Podroz) {
    await zapisz(podroz);
    otwartaId = podroz.id;
  }
</script>

{#if bladZapisu}
  <p class="blad" role="alert">{bladZapisu}</p>
{/if}

{#if otwarta}
  <PlanDnia podroz={otwarta} onZmiana={zapisz} onWroc={() => (otwartaId = null)} />
{:else}
  <ListaPodrozy {podroze} onOtworz={(id) => (otwartaId = id)} onUtworz={utworz} />
{/if}

<style>
  .blad {
    position: fixed;
    inset-block-start: 8px;
    inset-inline: 8px;
    z-index: 10;
    margin: 0;
    padding: 10px 12px;
    border-radius: 12px;
    background: #fde2df;
    color: #7a1d12;
    font-size: 14px;
  }
</style>
