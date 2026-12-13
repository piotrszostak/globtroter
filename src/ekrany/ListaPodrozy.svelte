<script lang="ts">
  import { REGIONY, opisRegionu } from "../dane/regiony";
  import { zakresDat } from "../logika/daty";
  import { nowyIdentyfikator } from "../logika/identyfikator";
  import {
    kopiaZPodrozy,
    nazwaPlikuKopii,
    odczytajKopie,
    opisWczytania,
    type ZawartoscKopii,
  } from "../logika/kopia-podrozy";
  import { liczbaZRzeczownikiem } from "../logika/odmiana";
  import { utworzPodroz } from "../logika/plan";
  import type { Podroz } from "../logika/podroz";
  import type { Poprawka, WlasnaAtrakcja } from "../logika/poprawki";

  type Wlasciwosci = {
    podroze: Podroz[];
    /** Poprawki danych i własne atrakcje: trafiają do tej samej kopii w pliku. */
    poprawki: Poprawka[];
    wlasne: WlasnaAtrakcja[];
    onOtworz: (id: string) => void;
    onUtworz: (podroz: Podroz) => void;
    onWczytaj: (wczytane: ZawartoscKopii) => void;
  };

  let { podroze, poprawki, wlasne, onOtworz, onUtworz, onWczytaj }: Wlasciwosci = $props();

  const DNI = { jeden: "dzień", kilka: "dni", wiele: "dni" };
  const PUNKTY = { jeden: "punkt", kilka: "punkty", wiele: "punktów" };

  let formularzOtwarty = $state(false);
  let regionId = $state(REGIONY[0]?.id ?? "");
  let nazwa = $state("");
  let dataOd = $state("");
  let dataDo = $state("");
  let bladFormularza = $state<string | null>(null);
  let komunikatKopii = $state<{ tekst: string; blad: boolean } | null>(null);
  let wyborPliku = $state<HTMLInputElement>();

  function liczbaPunktow(podroz: Podroz): number {
    return podroz.dni.reduce((suma, dzien) => suma + dzien.punkty.length, 0);
  }

  function zakresPodrozy(podroz: Podroz): string {
    const pierwszy = podroz.dni[0];
    const ostatni = podroz.dni.at(-1);
    return pierwszy && ostatni ? zakresDat(pierwszy.data, ostatni.data) : "bez dat";
  }

  function zapiszKopie() {
    const teraz = new Date();
    const plik = new Blob([JSON.stringify(kopiaZPodrozy({ podroze, poprawki, wlasne }, teraz), null, 2)], {
      type: "application/json",
    });
    const adres = URL.createObjectURL(plik);
    const link = document.createElement("a");
    link.href = adres;
    link.download = nazwaPlikuKopii(teraz);
    link.click();
    // Zwolnienie od razu po kliknięciu potrafi przerwać pobieranie w części przeglądarek.
    setTimeout(() => URL.revokeObjectURL(adres), 1000);
    komunikatKopii = null;
  }

  async function wczytajPlik(zdarzenie: Event & { currentTarget: HTMLInputElement }) {
    const pole = zdarzenie.currentTarget;
    const plik = pole.files?.[0];
    // Bez czyszczenia ponowny wybór tego samego pliku nie wywołałby zdarzenia.
    pole.value = "";
    if (!plik) return;
    let tekst: string;
    try {
      tekst = await plik.text();
    } catch {
      komunikatKopii = { tekst: "Nie udało się odczytać pliku.", blad: true };
      return;
    }
    const wynik = odczytajKopie(
      tekst,
      { idPodrozy: podroze.map(({ id }) => id), poprawki, idWlasnych: wlasne.map(({ id }) => id) },
      nowyIdentyfikator,
    );
    if ("blad" in wynik) {
      komunikatKopii = { tekst: wynik.blad, blad: true };
      return;
    }
    onWczytaj({ podroze: wynik.podroze, poprawki: wynik.poprawki, wlasne: wynik.wlasne });
    komunikatKopii = {
      tekst: opisWczytania({
        dodane: wynik.podroze.length,
        uszkodzone: wynik.uszkodzone,
        poprawki: wynik.poprawki.length,
        wlasne: wynik.wlasne.length,
        uszkodzoneDane: wynik.uszkodzoneDane,
        pominietePoprawki: wynik.pominietePoprawki,
        pominieteWlasne: wynik.pominieteWlasne,
      }),
      blad: false,
    };
  }

  function utworz(zdarzenie: SubmitEvent) {
    zdarzenie.preventDefault();
    try {
      const podroz = utworzPodroz({
        nazwa: nazwa.trim() || (opisRegionu(regionId)?.nazwa ?? "Podróż"),
        regionId,
        dataOd,
        dataDo,
      });
      bladFormularza = null;
      formularzOtwarty = false;
      onUtworz(podroz);
    } catch (blad) {
      bladFormularza = blad instanceof Error ? blad.message : String(blad);
    }
  }
</script>

<main class="ekran">
  <svg class="ilustracja" aria-hidden="true" viewBox="0 0 390 200" preserveAspectRatio="xMidYMax slice">
    <rect width="390" height="200" fill="#1F3B4A" />
    <circle cx="320" cy="60" r="22" fill="#F2B84B" />
    <path d="M0 150 C60 130 120 160 190 140 S320 120 390 140 L390 200 L0 200Z" fill="#2B5163" />
    <path d="M0 175 C80 160 150 185 230 170 S340 160 390 172 L390 200 L0 200Z" fill="#36667B" />
  </svg>

  <header class="naglowek">
    <p class="marka">Globtroter</p>
    <h1>Twoje podróże</h1>
  </header>

  <section class="panel" aria-label="Lista podróży">
    {#if formularzOtwarty}
      <form class="formularz" onsubmit={utworz} aria-labelledby="tytul-nowej">
        <h2 id="tytul-nowej">Nowa podróż</h2>
        <label>
          Region
          <select bind:value={regionId}>
            {#each REGIONY as region (region.id)}
              <option value={region.id}>{region.nazwa}{region.dane ? "" : " (bez danych atrakcji)"}</option>
            {/each}
          </select>
        </label>
        <label>
          Nazwa
          <input bind:value={nazwa} placeholder={opisRegionu(regionId)?.nazwa} />
        </label>
        <div class="daty">
          <label>
            Od
            <input type="date" bind:value={dataOd} required aria-describedby="blad-formularza" />
          </label>
          <label>
            Do
            <input type="date" bind:value={dataDo} required aria-describedby="blad-formularza" />
          </label>
        </div>
        <p id="blad-formularza" class="blad" role="alert">{bladFormularza ?? ""}</p>
        <div class="przyciski">
          <button type="button" class="przycisk-drugi" onclick={() => (formularzOtwarty = false)}>Anuluj</button>
          <button type="submit" class="przycisk-glowny">Utwórz</button>
        </div>
      </form>
    {:else if podroze.length === 0}
      <div class="pusto">
        <h2>Nie masz jeszcze podróży</h2>
        <p>Zaplanuj pierwszą: Dolinę Kłodzką, Półwysep Helski albo Puszczę Kampinoską.</p>
      </div>
    {:else}
      <ul class="lista">
        {#each podroze as podroz (podroz.id)}
          <li>
            <button type="button" class="karta" onclick={() => onOtworz(podroz.id)}>
              <span class="tytul">{podroz.nazwa}</span>
              <span class="opis">
                {zakresPodrozy(podroz)} · {liczbaZRzeczownikiem(podroz.dni.length, DNI)} · {liczbaZRzeczownikiem(liczbaPunktow(podroz), PUNKTY)}
              </span>
              <span class="chip">{opisRegionu(podroz.regionId)?.nazwa ?? podroz.regionId}</span>
            </button>
          </li>
        {/each}
      </ul>
    {/if}

    {#if !formularzOtwarty}
      <section class="kopia" aria-labelledby="tytul-kopii">
        <h2 id="tytul-kopii" class="tytul-kopii">Kopia w pliku</h2>
        <div class="przyciski-kopii">
          {#if podroze.length + poprawki.length + wlasne.length > 0}
            <button type="button" class="przycisk-drugi" onclick={zapiszKopie}>Zapisz kopię do pliku</button>
          {/if}
          <button type="button" class="przycisk-drugi" onclick={() => wyborPliku?.click()}>Wczytaj z pliku</button>
          <input
            bind:this={wyborPliku}
            class="schowany"
            type="file"
            accept=".json,application/json"
            tabindex="-1"
            aria-hidden="true"
            onchange={wczytajPlik}
          />
        </div>
        <p class="komunikat-kopii" class:blad-kopii={komunikatKopii?.blad} role="status">{komunikatKopii?.tekst ?? ""}</p>
      </section>
    {/if}
  </section>

  {#if !formularzOtwarty}
    <div class="akcja">
      <button type="button" class="przycisk-glowny szeroki" onclick={() => (formularzOtwarty = true)}>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F2B84B" stroke-width="2.4" stroke-linecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
        Nowa podróż
      </button>
    </div>
  {/if}
</main>

<style>
  .ekran {
    position: relative;
    min-block-size: 100dvh;
    max-inline-size: 480px;
    margin-inline: auto;
    background: var(--tlo);
  }

  .ilustracja {
    position: absolute;
    inset: 0 0 auto;
    inline-size: 100%;
    block-size: 200px;
    display: block;
  }

  .naglowek {
    position: relative;
    padding: 44px 20px 0;
    block-size: 116px;
    color: #fff;
  }

  .marka {
    margin: 0;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--akcent);
  }

  h1 {
    margin: 6px 0 0;
    font-size: 32px;
    font-weight: 600;
  }

  .panel {
    position: relative;
    min-block-size: calc(100dvh - 160px);
    box-sizing: border-box;
    padding: 24px 16px 96px;
    background: var(--panel);
    border-start-start-radius: var(--promien-panelu);
    border-start-end-radius: var(--promien-panelu);
  }

  h2 {
    margin: 0;
    font-size: 22px;
    color: var(--granat);
  }

  .pusto p {
    margin: 8px 0 0;
    font-size: 15px;
    line-height: 1.45;
    color: var(--tekst-cichy);
  }

  .lista {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .karta {
    inline-size: 100%;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    padding: 14px 16px;
    border: 0;
    border-radius: 20px;
    background: #fff;
    box-shadow: 0 1px 4px rgb(31 59 74 / 14%);
    text-align: start;
    font: inherit;
    color: inherit;
    cursor: pointer;
  }

  .tytul {
    font-family: var(--font-tytul);
    font-size: 19px;
    font-weight: 600;
    color: var(--granat);
  }

  .opis {
    font-size: 13px;
    color: var(--tekst-cichy);
  }

  .chip {
    margin-block-start: 4px;
    padding: 3px 8px;
    border-radius: 10px;
    background: #e1efe9;
    color: #22574f;
    font-size: 11px;
    font-weight: 600;
  }

  .kopia {
    margin-block-start: 28px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .tytul-kopii {
    font-size: 15px;
    color: var(--tekst-cichy);
  }

  .przyciski-kopii {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .przyciski-kopii .przycisk-drugi {
    flex: 1 1 160px;
    block-size: auto;
    min-block-size: 48px;
    padding-block: 8px;
  }

  .schowany {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .komunikat-kopii {
    margin: 0;
    font-size: 14px;
    color: var(--tekst);
  }

  .komunikat-kopii.blad-kopii {
    color: #9b2c1f;
  }

  .formularz {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 13px;
    font-weight: 600;
    color: var(--tekst-cichy);
  }

  input,
  select {
    min-block-size: 44px;
    box-sizing: border-box;
    padding: 0 12px;
    border: 1px solid #d5dcda;
    border-radius: 12px;
    background: #fff;
    font: 400 15px var(--font-tekst);
    color: var(--tekst);
  }

  .daty {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }

  .daty label {
    flex: 1 1 140px;
  }

  .blad {
    margin: 0;
    min-block-size: 1em;
    font-size: 13px;
    color: #9b2c1f;
  }

  .przyciski {
    display: flex;
    gap: 10px;
  }

  .akcja {
    position: fixed;
    inset-inline: 0;
    inset-block-end: 0;
    max-inline-size: 480px;
    margin-inline: auto;
    box-sizing: border-box;
    padding: 12px 16px calc(16px + env(safe-area-inset-bottom));
  }

  .przycisk-glowny,
  .przycisk-drugi {
    block-size: 52px;
    padding: 0 20px;
    border-radius: 26px;
    font: 600 15px var(--font-tekst);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    cursor: pointer;
  }

  .przycisk-glowny {
    flex: 1;
    border: 0;
    background: var(--granat);
    color: #fff;
  }

  .przycisk-drugi {
    border: 1px solid var(--granat);
    background: transparent;
    color: var(--granat);
  }

  .szeroki {
    inline-size: 100%;
  }

  button:focus-visible,
  input:focus-visible,
  select:focus-visible {
    outline: 3px solid var(--akcent);
    outline-offset: 2px;
  }
</style>
