<script lang="ts">
  import { katalogMapWPrzegladarce, mapaRegionu, pobierzMapeRegionu } from "../baza/mapy-regionow";
  import { opisPostepu, procentPostepu, rozmiarPliku } from "../logika/postep-pobierania";

  type Wlasciwosci = { regionId: string; bajty: number; onMapa: () => void };
  let { regionId, bajty, onMapa }: Wlasciwosci = $props();

  type Stan =
    | { rodzaj: "sprawdzanie" }
    | { rodzaj: "brak" }
    | { rodzaj: "pobieranie"; pobrane: number; razem?: number }
    | { rodzaj: "blad"; tekst: string }
    | { rodzaj: "pobrana"; rozmiar: number };

  let stan = $state<Stan>({ rodzaj: "sprawdzanie" });

  $effect(() => {
    const id = regionId;
    stan = { rodzaj: "sprawdzanie" };
    void sprawdz(id);
  });

  async function sprawdz(id: string) {
    try {
      const plik = await mapaRegionu(await katalogMapWPrzegladarce(), id);
      if (id !== regionId) return;
      stan = plik ? { rodzaj: "pobrana", rozmiar: plik.size } : { rodzaj: "brak" };
    } catch {
      stan = { rodzaj: "blad", tekst: "Ta przeglądarka nie pozwala zapisać mapy w telefonie." };
    }
  }

  async function pobierz() {
    const id = regionId;
    stan = { rodzaj: "pobieranie", pobrane: 0, razem: bajty };
    try {
      const katalog = await katalogMapWPrzegladarce();
      await pobierzMapeRegionu(katalog, id, `${import.meta.env.BASE_URL}mapy/${id}.pmtiles`, {
        naPostep: (pobrane, razem) => (stan = { rodzaj: "pobieranie", pobrane, razem: razem ?? bajty }),
      });
      await sprawdz(id);
    } catch (blad) {
      stan = { rodzaj: "blad", tekst: blad instanceof Error ? blad.message : "Nie udało się pobrać mapy." };
    }
  }
</script>

{#if stan.rodzaj !== "sprawdzanie"}
  <section class="mapa" aria-label="Mapa regionu offline">
    {#if stan.rodzaj === "pobrana"}
      <div class="tekst">
        <p class="tytul">Mapa regionu w telefonie</p>
        <p class="opis">{rozmiarPliku(stan.rozmiar)} · działa bez internetu</p>
      </div>
      <button type="button" class="pobierz" onclick={onMapa}>Mapa dnia</button>
    {:else if stan.rodzaj === "pobieranie"}
      <p class="tytul">Pobieram mapę regionu…</p>
      <progress max="100" value={procentPostepu(stan.pobrane, stan.razem) ?? null}></progress>
      <p class="opis" role="status">{opisPostepu(stan.pobrane, stan.razem)}</p>
    {:else}
      <div class="tekst">
        <p class="tytul">Mapa regionu offline</p>
        {#if stan.rodzaj === "blad"}
          <p class="komunikat" role="alert">{stan.tekst}</p>
        {:else}
          <p class="opis">Pobierz raz, potem działa bez internetu.</p>
        {/if}
      </div>
      <button type="button" class="pobierz" onclick={pobierz}>
        {stan.rodzaj === "blad" ? "Spróbuj ponownie" : `Pobierz · ${rozmiarPliku(bajty)}`}
      </button>
    {/if}
  </section>
{/if}

<style>
  .mapa {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--odstep-s) var(--odstep-m);
    padding: var(--odstep-m);
    border-radius: var(--promien-ramki);
    background: var(--tlo-uwagi);
  }

  .tekst {
    flex: 1 1 160px;
  }

  p {
    margin: 0;
    font-size: 14px;
    line-height: 1.45;
  }

  .tytul {
    flex-basis: 100%;
    font-weight: 600;
    color: var(--granat);
  }

  .tekst .tytul {
    flex-basis: auto;
  }

  .opis {
    color: var(--tekst-cichy);
  }

  .komunikat {
    color: var(--tekst-bledu);
  }

  progress {
    flex-basis: 100%;
    block-size: 8px;
    accent-color: var(--granat);
  }

  .pobierz {
    flex: none;
    min-block-size: 44px;
    padding: 0 var(--odstep-przycisku);
    border: 1px solid var(--granat);
    border-radius: var(--promien-przycisku);
    background: transparent;
    color: var(--granat);
    font: 600 13px var(--font-tekst);
    cursor: pointer;
  }

  .pobierz:focus-visible {
    outline: 3px solid var(--akcent);
    outline-offset: 2px;
  }
</style>
