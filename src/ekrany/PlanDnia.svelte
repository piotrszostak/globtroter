<script lang="ts">
  import { untrack } from "svelte";
  import { opisRegionu } from "../dane/regiony";
  import { dataLokalna, dataPolska, etykietaDnia, zakresDat } from "../logika/daty";
  import { nowyIdentyfikator } from "../logika/identyfikator";
  import { ostrzezeniaDlaPunktu, pozaSezonemWDniu } from "../logika/ostrzezenia";
  import { tekstSprawdzenia, wierszeKarty } from "../logika/karta-atrakcji";
  import { dodajPunkt, usunPunkt, zmienGodzinePunktu } from "../logika/plan";
  import type { Podroz, Punkt } from "../logika/podroz";
  import { tekstRokuDanych } from "../logika/rok-danych";
  import {
    ZRODLO_NA_MIEJSCU,
    kluczPoprawki,
    nowaWlasnaAtrakcja,
    type PolePoprawki,
    type Poprawka,
    type WlasnaAtrakcja,
  } from "../logika/poprawki";
  import type { Atrakcja, Region } from "../logika/region";
  import FormularzPoprawki from "./FormularzPoprawki.svelte";
  import WierszMapy from "./WierszMapy.svelte";

  type Wlasciwosci = {
    podroz: Podroz;
    /** Dane regionu z poprawkami i własnymi atrakcjami użytkownika. */
    dane: Region | undefined;
    /** Własne poprawki, które przestały obowiązywać, bo plik ma nowsze dane. */
    zastapione: Poprawka[];
    onZmiana: (podroz: Podroz) => void;
    onPoprawka: (poprawka: Poprawka) => void;
    onNowaAtrakcja: (atrakcja: WlasnaAtrakcja) => void;
    onUsunPoprawke: (klucz: string) => void;
    onWroc: () => void;
    /** Otwiera mapę wybranego dnia. */
    onMapa: (data: string) => void;
    /** Dzień wybrany przy otwarciu (np. po powrocie z mapy). */
    dzienStartowy?: string | null;
  };

  let {
    podroz,
    dane,
    zastapione,
    onZmiana,
    onPoprawka,
    onNowaAtrakcja,
    onUsunPoprawke,
    onWroc,
    onMapa,
    dzienStartowy = null,
  }: Wlasciwosci = $props();

  const region = $derived(opisRegionu(podroz.regionId));
  const atrakcje = $derived(dane?.atrakcje ?? []);

  let wybranaData = $state<string | null>(untrack(() => dzienStartowy));
  const dzien = $derived(podroz.dni.find((kandydat) => kandydat.data === wybranaData) ?? podroz.dni[0]);

  let formularzOtwarty = $state(false);
  /** Wartość listy atrakcji oznaczająca „+ Nowa atrakcja regionu”. */
  const NOWA_ATRAKCJA = "+nowa";
  let nowaAtrakcjaId = $state("");
  let nowaMiejscowosc = $state("");
  let nowaNazwa = $state("");
  let nowaGodzina = $state("09:00");
  let nowyCzas = $state(60);
  let maBilet = $state(false);
  let blad = $state<string | null>(null);
  let rozwinietyPunktId = $state<string | null>(null);
  let otwarteSzczegoly = $state<string | null>(null);
  let poprawiane = $state<{ atrakcjaId: string; pole: PolePoprawki } | null>(null);
  const poprawianaAtrakcja = $derived(
    poprawiane && atrakcje.find((atrakcja) => atrakcja.id === poprawiane?.atrakcjaId),
  );

  function popraw(atrakcjaId: string, pole: PolePoprawki) {
    formularzOtwarty = false;
    poprawiane = { atrakcjaId, pole };
  }

  function zapiszPoprawke(poprawka: Poprawka) {
    onPoprawka(poprawka);
    poprawiane = null;
  }

  function przelaczKarte(punktId: string) {
    rozwinietyPunktId = rozwinietyPunktId === punktId ? null : punktId;
    otwarteSzczegoly = null;
  }

  function nazwaZrodla(adres: string): string {
    try {
      return new URL(adres).hostname.replace(/^www\./, "");
    } catch {
      return adres;
    }
  }



  /** Zmiana planu, która może zostać odrzucona (np. czas 0 min): komunikat zamiast awarii ekranu. */
  function sprobuj(zmiana: () => Podroz): boolean {
    try {
      onZmiana(zmiana());
      blad = null;
      return true;
    } catch (wyjatek) {
      blad = wyjatek instanceof Error ? wyjatek.message : String(wyjatek);
      return false;
    }
  }

  const nowaAtrakcja = $derived(atrakcje.find((atrakcja) => atrakcja.id === nowaAtrakcjaId));
  const nowaMaBiletGodzinowy = $derived(
    nowaAtrakcja?.bilet.wartosc?.rodzaj === "godzinowy" &&
      !(dzien && pozaSezonemWDniu(nowaAtrakcja, dzien.data)),
  );

  function atrakcjaPunktu(punkt: Punkt): Atrakcja | undefined {
    return atrakcje.find((atrakcja) => atrakcja.id === punkt.atrakcjaId);
  }

  function cenaNormalna(atrakcja: Atrakcja | undefined, data: string): string | null {
    if (pozaSezonemWDniu(atrakcja, data)) return null;
    const cena = atrakcja?.ceny.wartosc?.[0];
    return cena ? `${cena.nazwa} ${cena.zl} zł` : null;
  }

  function dodaj(zdarzenie: SubmitEvent) {
    zdarzenie.preventDefault();
    if (!dzien) return;
    const nazwa = nowaAtrakcja?.nazwa ?? nowaNazwa.trim();
    if (!nazwa) return;
    const data = dzien.data;
    let utworzona: WlasnaAtrakcja | undefined;
    const dodany = sprobuj(() => {
      utworzona =
        nowaAtrakcjaId === NOWA_ATRAKCJA
          ? nowaWlasnaAtrakcja(
              { regionId: podroz.regionId, nazwa, miejscowosc: nowaMiejscowosc },
              dataLokalna(new Date()),
              nowyIdentyfikator,
            )
          : undefined;
      const atrakcjaId = utworzona?.id ?? nowaAtrakcja?.id;
      return dodajPunkt(podroz, data, {
        nazwa: utworzona?.nazwa ?? nazwa,
        godzina: nowaGodzina,
        czasMinut: nowyCzas,
        ...(atrakcjaId ? { atrakcjaId } : {}),
        ...(nowaMaBiletGodzinowy && maBilet ? { godzinaBiletu: Number(nowaGodzina.slice(0, 2)) } : {}),
      });
    });
    if (!dodany) return;
    if (utworzona) onNowaAtrakcja(utworzona);
    nowaMiejscowosc = "";
    formularzOtwarty = false;
    nowaAtrakcjaId = "";
    nowaNazwa = "";
    maBilet = false;
  }

  function zmienGodzine(punkt: Punkt, pole: HTMLInputElement) {
    const data = dzien?.data;
    const godzina = pole.value;
    const zmieniona =
      data && godzina ? sprobuj(() => zmienGodzinePunktu(podroz, data, punkt.id, godzina)) : false;
    if (!zmieniona) pole.value = punkt.godzina;
  }

  function usun(punkt: Punkt) {
    const data = dzien?.data;
    if (data) sprobuj(() => usunPunkt(podroz, data, punkt.id));
  }
</script>

<main class="ekran">
  <svg class="ilustracja" aria-hidden="true" viewBox="0 0 390 240" preserveAspectRatio="xMidYMax slice">
    <rect width="390" height="240" fill="#DCE8E4" />
    <circle cx="300" cy="78" r="30" fill="#F2B84B" />
    <path d="M0 150 L40 130 L70 130 L90 112 L170 112 L188 130 L260 130 L280 120 L390 120 L390 240 L0 240Z" fill="#A9C1BB" />
    <path d="M0 185 L30 170 L60 170 L72 148 L150 148 L162 166 L210 166 L228 140 L330 140 L345 160 L390 162 L390 240 L0 240Z" fill="#6F918C" />
    <path d="M0 220 L20 202 L34 216 L50 192 L66 216 L82 200 L100 220 L120 198 L140 220 L170 206 L200 224 L230 202 L256 222 L290 200 L320 220 L350 196 L390 216 L390 240 L0 240Z" fill="#1F3B4A" />
  </svg>

  <div class="gora">
    <button type="button" class="okragly" aria-label="Wróć do listy podróży" onclick={onWroc}>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1F3B4A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
    </button>
  </div>

  <section class="panel" aria-labelledby="tytul-podrozy">
    <p class="nadtytul">
      {region?.nazwa ?? podroz.regionId}
      {#if podroz.dni[0]}· {zakresDat(podroz.dni[0].data, podroz.dni.at(-1)?.data ?? podroz.dni[0].data)}{/if}
    </p>
    <h1 id="tytul-podrozy">{podroz.nazwa}</h1>

    {#if region?.mapaBajty}
      <WierszMapy regionId={region.id} bajty={region.mapaBajty} onMapa={() => dzien && onMapa(dzien.data)} />
    {/if}

    <div class="dni" role="group" aria-label="Dni podróży">
      {#each podroz.dni as kandydat (kandydat.data)}
        <button
          type="button"
          class="dzien"
          aria-pressed={kandydat.data === dzien?.data}
          onclick={() => (wybranaData = kandydat.data)}
        >
          {etykietaDnia(kandydat.data)}
        </button>
      {/each}
    </div>

    {#if blad}
      <p class="blad" role="alert">{blad}</p>
    {/if}

    {#if !region?.dane}
      <p class="uwaga">Dla tego regionu nie ma jeszcze pliku z godzinami i zasadami atrakcji. Możesz dodawać własne punkty.</p>
    {/if}

    {#if dzien && dzien.punkty.length === 0}
      <p class="pusto">Ten dzień jest pusty. Dodaj pierwszy punkt.</p>
    {:else if dzien}
      <ol class="os" aria-label="Plan dnia">
        {#each dzien.punkty as punkt (punkt.id)}
          {@const atrakcja = atrakcjaPunktu(punkt)}
          {@const ostrzezenia = ostrzezeniaDlaPunktu(punkt, dzien.data, atrakcja)}
          {@const cena = cenaNormalna(atrakcja, dzien.data)}
          {@const rokDanych = tekstRokuDanych(atrakcja, dzien.data)}
          <li class="punkt">
            <input
              class="godzina"
              type="time"
              value={punkt.godzina}
              aria-label={`Godzina: ${punkt.nazwa}`}
              onchange={(zdarzenie) => zmienGodzine(punkt, zdarzenie.currentTarget)}
            />
            <span class="kropka" aria-hidden="true"></span>
            <div class="karta">
              {#if atrakcja}
                <button
                  type="button"
                  class="wiersz rozwin"
                  aria-expanded={rozwinietyPunktId === punkt.id}
                  aria-controls={`szczegoly-${punkt.id}`}
                  onclick={() => przelaczKarte(punkt.id)}
                >
                  <span class="nazwa">{punkt.nazwa}</span>
                  <span class="czas">{punkt.czasMinut} min</span>
                </button>
              {:else}
                <div class="wiersz">
                  <span class="nazwa">{punkt.nazwa}</span>
                  <span class="czas">{punkt.czasMinut} min</span>
                </div>
              {/if}
              {#if ostrzezenia.length > 0 || cena || rokDanych}
                <ul class="chipy">
                  {#each ostrzezenia as ostrzezenie (ostrzezenie.rodzaj)}
                    <li class="chip ostrzezenie" data-rodzaj={ostrzezenie.rodzaj}>{ostrzezenie.tekst}</li>
                  {/each}
                  {#if cena}
                    <li class="chip">{cena}</li>
                  {/if}
                  {#if rokDanych}
                    <li class="chip">{rokDanych}</li>
                  {/if}
                </ul>
              {/if}
              {#if atrakcja && rozwinietyPunktId === punkt.id}
                <div class="dane" id={`szczegoly-${punkt.id}`}>
                  {#each wierszeKarty(atrakcja, dzien.data) as wiersz (wiersz.etykieta)}
                    {@const klucz = `${punkt.id}:${wiersz.etykieta}`}
                    <div class="dana">
                      <span class="etykieta">{wiersz.etykieta}</span>
                      <span class="tekst-danej">{wiersz.tekst}</span>
                      <button
                        type="button"
                        class="info"
                        aria-label={`Źródło i uwagi: ${wiersz.etykieta}`}
                        aria-expanded={otwarteSzczegoly === klucz}
                        onclick={() => (otwarteSzczegoly = otwarteSzczegoly === klucz ? null : klucz)}
                      >i</button>
                      {#if otwarteSzczegoly === klucz}
                        <div class="szczegol">
                          {#each wiersz.uwagi as uwaga (uwaga)}
                            <p>{uwaga}</p>
                          {/each}
                          {#if wiersz.poprawka}
                            <p class="twoja">Twoja poprawka</p>
                          {/if}
                          {#each wiersz.zrodla as zrodlo (zrodlo.adres)}
                            <p class="zrodlo">
                              {#if zrodlo.adres === ZRODLO_NA_MIEJSCU}
                                Sprawdzone na miejscu
                              {:else}
                                <a href={zrodlo.adres} target="_blank" rel="noopener noreferrer">{nazwaZrodla(zrodlo.adres)}</a>
                              {/if}
                              · {dataPolska(zrodlo.sprawdzono)}
                            </p>
                          {/each}
                          {#each zastapione.filter((stara) => stara.atrakcjaId === atrakcja.id && stara.pole === wiersz.pole) as stara (kluczPoprawki(stara))}
                            <p class="zastapiona">
                              Twoja poprawka z {dataPolska(stara.sprawdzono)} jest zastąpiona nowszymi danymi z pliku.
                            </p>
                            <button type="button" class="popraw" onclick={() => onUsunPoprawke(kluczPoprawki(stara))}>Usuń starą poprawkę</button>
                          {/each}
                          <div class="akcje-wiersza">
                            <button type="button" class="popraw" onclick={() => popraw(atrakcja.id, wiersz.pole)}>Popraw</button>
                            {#if wiersz.poprawka}
                              {@const klucz = wiersz.poprawka}
                              <button type="button" class="popraw drugorzedny" onclick={() => onUsunPoprawke(klucz)}>
                                {atrakcja.wlasna ? "Usuń poprawkę" : "Wróć do danych z pliku"}
                              </button>
                            {/if}
                          </div>
                        </div>
                      {/if}
                    </div>
                  {/each}
                  <p class="sprawdzono">{tekstSprawdzenia(atrakcja)}</p>
                </div>
              {/if}
              <button type="button" class="usun" aria-label={`Usuń: ${punkt.nazwa}`} onclick={() => usun(punkt)}>
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
          </li>
        {/each}
      </ol>
    {/if}

    {#if poprawiane && poprawianaAtrakcja}
      <!-- Nowy formularz przy każdej atrakcji i polu: pola startują od jej danych. -->
      {#key `${poprawiane.atrakcjaId}/${poprawiane.pole}`}
        <FormularzPoprawki
          atrakcja={poprawianaAtrakcja}
          regionId={podroz.regionId}
          pole={poprawiane.pole}
          onZapisz={zapiszPoprawke}
          onAnuluj={() => (poprawiane = null)}
        />
      {/key}
    {/if}

    {#if formularzOtwarty}
      <form class="formularz" onsubmit={dodaj} aria-labelledby="tytul-dodawania">
        <h2 id="tytul-dodawania">Nowy punkt</h2>
        <label>
          Atrakcja
          <select bind:value={nowaAtrakcjaId}>
            <option value="">Własny punkt</option>
            {#each atrakcje as atrakcja (atrakcja.id)}
              <option value={atrakcja.id}>{atrakcja.nazwa}</option>
            {/each}
            <option value={NOWA_ATRAKCJA}>+ Nowa atrakcja regionu</option>
          </select>
        </label>
        {#if nowaAtrakcjaId === NOWA_ATRAKCJA}
          <label>
            Nazwa atrakcji
            <input bind:value={nowaNazwa} required placeholder="np. Zamek Książ" />
          </label>
          <label>
            Miejscowość
            <input bind:value={nowaMiejscowosc} placeholder="np. Wałbrzych" />
          </label>
          <p class="podpowiedz">Godziny, ceny i zasady dopiszesz potem przez „Popraw” w karcie atrakcji.</p>
        {:else if !nowaAtrakcja}
          <label>
            Nazwa
            <input bind:value={nowaNazwa} required placeholder="np. Obiad w Karłowie" />
          </label>
        {/if}
        <div class="pola">
          <label>
            Godzina
            <input type="time" bind:value={nowaGodzina} required />
          </label>
          <label>
            Czas (min)
            <input type="number" min="5" step="5" bind:value={nowyCzas} required />
          </label>
        </div>
        {#if nowaMaBiletGodzinowy}
          <label class="pole-wyboru">
            <input type="checkbox" bind:checked={maBilet} />
            Mam bilet na tę godzinę
          </label>
        {/if}
        <div class="przyciski">
          <button type="button" class="przycisk-drugi" onclick={() => (formularzOtwarty = false)}>Anuluj</button>
          <button type="submit" class="przycisk-glowny">Dodaj</button>
        </div>
      </form>
    {/if}
  </section>

  {#if !formularzOtwarty && !poprawiane}
    <div class="akcja">
      <button type="button" class="przycisk-glowny szeroki" onclick={() => (formularzOtwarty = true)}>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F2B84B" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg>
        Dodaj punkt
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
    block-size: 240px;
    display: block;
  }

  .gora {
    position: relative;
    block-size: 196px;
    padding: 16px;
    box-sizing: border-box;
  }

  .okragly {
    inline-size: 44px;
    block-size: 44px;
    border: 0;
    border-radius: 22px;
    background: rgb(255 255 255 / 90%);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .panel {
    position: relative;
    min-block-size: calc(100dvh - 196px);
    box-sizing: border-box;
    padding: 22px 16px 96px;
    background: var(--panel);
    border-start-start-radius: var(--promien-panelu);
    border-start-end-radius: var(--promien-panelu);
    display: flex;
    flex-direction: column;
    gap: 14px;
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
    margin: -10px 0 0;
    font-size: 28px;
    line-height: 1.15;
    font-weight: 600;
    color: var(--granat);
  }

  h2 {
    margin: 0;
    font-size: 20px;
    color: var(--granat);
  }

  .dni {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding-block-end: 2px;
  }

  .dzien {
    flex: none;
    min-block-size: 44px;
    padding: 0 14px;
    border: 1px solid #d5dcda;
    border-radius: 22px;
    background: #fff;
    color: var(--tekst);
    font: 600 13px var(--font-tekst);
    cursor: pointer;
  }

  .dzien[aria-pressed="true"] {
    border-color: var(--granat);
    background: var(--granat);
    color: #fff;
  }

  .uwaga,
  .pusto {
    margin: 0;
    font-size: 14px;
    line-height: 1.45;
    color: var(--tekst-cichy);
  }

  .podpowiedz {
    margin: -6px 0 0;
    font-size: 13px;
    color: var(--tekst-cichy);
  }

  .blad {
    margin: 0;
    padding: 10px 12px;
    border-radius: 14px;
    background: #fde2df;
    color: #7a1d12;
    font-size: 14px;
    line-height: 1.45;
  }

  .uwaga {
    padding: 10px 12px;
    border-radius: 14px;
    background: #eaf1ee;
  }

  .os {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
  }

  .punkt {
    display: grid;
    grid-template-columns: 96px 12px minmax(0, 1fr);
    column-gap: 10px;
    align-items: start;
    position: relative;
    padding-block: 6px;
  }

  .punkt::before {
    content: "";
    position: absolute;
    inset-block: 0;
    inset-inline-start: calc(96px + 10px + 5px);
    inline-size: 2px;
    background: #d5dcda;
  }

  .punkt:first-child::before {
    inset-block-start: 24px;
  }

  .punkt:last-child::before {
    block-size: 24px;
  }

  .godzina {
    min-block-size: 44px;
    inline-size: 96px;
    box-sizing: border-box;
    padding: 0 4px;
    border: 0;
    background: transparent;
    font: 600 14px var(--font-tekst);
    color: var(--tekst);
  }

  .kropka {
    position: relative;
    margin-block-start: 16px;
    inline-size: 12px;
    block-size: 12px;
    border-radius: 6px;
    background: var(--granat);
  }

  .karta {
    position: relative;
    padding: 10px 44px 10px 12px;
    border-radius: 16px;
    background: #fff;
    box-shadow: 0 1px 3px rgb(31 59 74 / 12%);
  }

  .wiersz {
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }

  .rozwin {
    inline-size: 100%;
    padding: 0;
    border: 0;
    background: transparent;
    font: inherit;
    color: inherit;
    text-align: start;
    cursor: pointer;
  }

  .dane {
    margin: 10px -32px 0 0;
  }

  .dane > .sprawdzono {
    margin-inline-end: 32px;
  }

  .dana {
    display: grid;
    grid-template-columns: 1fr 32px;
    gap: 0 8px;
    align-items: start;
    padding: 8px 0;
    border-block-start: 1px solid #ece8de;
  }

  .etykieta {
    grid-column: 1;
    font-size: 11px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--tekst-cichy);
  }

  .tekst-danej {
    grid-column: 1;
    margin: 0;
    font-size: 14px;
    line-height: 1.4;
  }

  .info {
    grid-column: 2;
    grid-row: 1 / 3;
    align-self: center;
    inline-size: 32px;
    block-size: 32px;
    margin-block: -4px;
    border: 1px solid #c9d3d0;
    border-radius: 50%;
    background: #fff;
    color: var(--granat);
    font: 600 14px var(--font-tytul);
  }

  .info[aria-expanded="true"] {
    background: var(--granat);
    color: #fff;
  }

  .szczegol {
    grid-column: 1 / 3;
    font-size: 13px;
    line-height: 1.45;
    color: var(--tekst-cichy);
  }

  .szczegol p {
    margin: 4px 0 0;
  }

  .zastapiona {
    color: #7a4b00;
  }

  .akcje-wiersza {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .drugorzedny {
    border-color: #c9d3d0;
    color: var(--tekst-cichy);
  }

  .twoja {
    font-weight: 600;
    color: var(--granat);
  }

  .popraw {
    min-block-size: 36px;
    margin-block-start: 6px;
    padding: 0 14px;
    border: 1px solid var(--granat);
    border-radius: 18px;
    background: transparent;
    color: var(--granat);
    font: 600 13px var(--font-tekst);
    cursor: pointer;
  }

  .zrodlo a {
    color: var(--granat);
  }

  .sprawdzono {
    margin: 0;
    padding-block-start: 8px;
    border-block-start: 1px solid #ece8de;
    font-size: 12px;
    color: var(--tekst-cichy);
  }

  .nazwa {
    font-size: 15px;
    font-weight: 600;
  }

  .czas {
    flex: none;
    font-size: 12px;
    color: var(--tekst-cichy);
  }

  .chipy {
    list-style: none;
    margin: 6px 0 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .chip {
    padding: 3px 8px;
    border-radius: 10px;
    background: #eaf1ee;
    font-size: 11px;
  }

  .ostrzezenie {
    background: #fce9c4;
    color: #5c3d00;
    font-weight: 600;
  }

  .ostrzezenie[data-rodzaj="bilet-godzinowy"],
  .ostrzezenie[data-rodzaj="rezerwacja"] {
    background: var(--akcent);
    color: var(--granat);
  }

  .usun {
    position: absolute;
    inset-block-start: 0;
    inset-inline-end: 0;
    inline-size: 44px;
    block-size: 44px;
    border: 0;
    background: transparent;
    color: var(--tekst-cichy);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .formularz {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 16px;
    border-radius: 20px;
    background: #fff;
    box-shadow: 0 1px 4px rgb(31 59 74 / 14%);
  }

  label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 13px;
    font-weight: 600;
    color: var(--tekst-cichy);
  }

  .pole-wyboru {
    flex-direction: row;
    align-items: center;
    gap: 10px;
    min-block-size: 44px;
    color: var(--tekst);
  }

  .pole-wyboru input {
    inline-size: 22px;
    block-size: 22px;
    min-block-size: 0;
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

  .pola {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }

  .pola label {
    flex: 1 1 120px;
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
