<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { dataLokalna } from "../logika/daty";
  import {
    NOWE_ZAMKNIECIE,
    cenyZFormularza,
    godzinyDoFormularza,
    godzinyZFormularza,
    tekstyZFormularza,
    zrodloZFormularza,
    type GodzinyFormularza,
    type RodzajZrodla,
    type WierszCeny,
  } from "../logika/formularz-poprawki";
  import type { PolePoprawki, Poprawka } from "../logika/poprawki";
  import type { Atrakcja, Bilet } from "../logika/region";

  type Wlasciwosci = {
    atrakcja: Atrakcja;
    regionId: string;
    pole: PolePoprawki;
    onZapisz: (poprawka: Poprawka) => void;
    onAnuluj: () => void;
  };

  let { atrakcja, regionId, pole, onZapisz, onAnuluj }: Wlasciwosci = $props();

  const DNI_TYGODNIA = [
    ["1", "Poniedziałek"],
    ["2", "Wtorek"],
    ["3", "Środa"],
    ["4", "Czwartek"],
    ["5", "Piątek"],
    ["6", "Sobota"],
    ["7", "Niedziela"],
  ] as const;

  const TYTULY: Record<PolePoprawki, string> = {
    godziny: "Godziny",
    ceny: "Bilety",
    wejscie: "Wejście",
    parking: "Dojazd",
    zasady: "Zasady",
  };

  // Formularz startuje od danych widocznych na karcie; dalej żyje własnym stanem.
  const poczatek = untrack(() => atrakcja);
  let ceny = $state<WierszCeny[]>(
    (poczatek.ceny.wartosc ?? []).map(({ nazwa, zl }) => ({ nazwa, zl: String(zl) })),
  );
  let rodzajBiletu = $state<Bilet["rodzaj"]>(poczatek.bilet.wartosc?.rodzaj ?? "wolne-wejscie");
  let rezerwacja = $state<Bilet["rezerwacja"]>(poczatek.bilet.wartosc?.rezerwacja ?? "brak");
  let limit = $state(poczatek.limit.wartosc ?? "");
  let parking = $state(poczatek.parking.wartosc ?? "");
  let zasady = $state<string[]>(
    poczatek.zasady.map((zasada) => zasada.wartosc).filter((zasada) => zasada !== null),
  );
  let godziny = $state<GodzinyFormularza>(
    godzinyDoFormularza({
      okna: poczatek.godziny.wartosc ?? [],
      zamkniecia: poczatek.zamkniecia.wartosc ?? [],
      pozaSezonem: poczatek.pozaSezonem?.wartosc ?? null,
    }),
  );
  let rodzajZrodla = $state<RodzajZrodla>("na-miejscu");
  let link = $state("");
  let blad = $state<string | null>(null);
  let formularz: HTMLFormElement | undefined;

  if (ceny.length === 0) ceny.push({ nazwa: "Normalny", zl: "" });
  if (zasady.length === 0) zasady.push("");

  onMount(() => formularz?.scrollIntoView({ block: "start", behavior: "smooth" }));

  function poprawka(zrodlo: string): Poprawka {
    const wspolne = {
      regionId,
      atrakcjaId: atrakcja.id,
      zrodlo,
      sprawdzono: dataLokalna(new Date()),
    };
    switch (pole) {
      case "godziny":
        return { ...wspolne, pole, wartosc: godzinyZFormularza(godziny) };
      case "ceny":
        return { ...wspolne, pole, wartosc: cenyZFormularza(ceny) };
      case "wejscie":
        return {
          ...wspolne,
          pole,
          wartosc: {
            bilet: { rodzaj: rodzajBiletu, rezerwacja },
            limit: limit.trim() === "" ? null : limit.trim(),
          },
        };
      case "parking":
        if (parking.trim() === "") throw new Error("Opisz dojazd albo parking");
        return { ...wspolne, pole, wartosc: parking.trim() };
      case "zasady":
        return { ...wspolne, pole, wartosc: tekstyZFormularza(zasady) };
    }
  }

  function zapisz(zdarzenie: SubmitEvent) {
    zdarzenie.preventDefault();
    try {
      onZapisz(poprawka(zrodloZFormularza(rodzajZrodla, link)));
    } catch (wyjatek) {
      blad = wyjatek instanceof Error ? wyjatek.message : String(wyjatek);
    }
  }
</script>

<form class="formularz" bind:this={formularz} onsubmit={zapisz} aria-labelledby="tytul-poprawki">
  <h2 id="tytul-poprawki">Popraw: {TYTULY[pole]}</h2>
  <p class="podtytul">{atrakcja.nazwa}</p>

  {#if pole === "godziny"}
    <h3>Okresy otwarcia</h3>
    {#each godziny.okna as okno, numer (numer)}
      <div class="grupa">
        <div class="pola">
          <label>
            Od (dzień.miesiąc)
            <input bind:value={okno.od} inputmode="decimal" placeholder="15.06" />
          </label>
          <label>
            Do
            <input bind:value={okno.do} inputmode="decimal" placeholder="31.07" />
          </label>
        </div>
        <div class="pola">
          <label>
            Otwarcie
            <input type="time" bind:value={okno.otwarcie} />
          </label>
          <label>
            Zamknięcie
            <input type="time" bind:value={okno.zamkniecie} />
          </label>
        </div>
        <label>
          Ostatnie wejście (jeśli podane)
          <input type="time" bind:value={okno.ostatnieWejscie} />
        </label>
        <button type="button" class="usun-grupe" onclick={() => godziny.okna.splice(numer, 1)}>Usuń okres</button>
      </div>
    {/each}
    <button
      type="button"
      class="dodaj-wiersz"
      onclick={() => godziny.okna.push({ od: "", do: "", otwarcie: "09:00", zamkniecie: "17:00", ostatnieWejscie: "" })}
    >+ Dodaj okres</button>

    <h3>Dni zamknięcia</h3>
    {#each godziny.zamkniecia as zamkniecie, numer (numer)}
      <div class="grupa">
        <label>
          Rodzaj
          <select bind:value={zamkniecie.rodzaj}>
            <option value="dzien-tygodnia">Co tydzień</option>
            <option value="daty">Zakres dat</option>
            <option value="dzien-roku">Co roku w dniu</option>
          </select>
        </label>
        {#if zamkniecie.rodzaj === "dzien-tygodnia"}
          <label>
            Dzień
            <select bind:value={zamkniecie.dzienTygodnia}>
              {#each DNI_TYGODNIA as [wartosc, nazwa] (wartosc)}
                <option value={wartosc}>{nazwa}</option>
              {/each}
            </select>
          </label>
          <div class="pola">
            <label>
              W okresie od (opcjonalnie)
              <input bind:value={zamkniecie.od} inputmode="decimal" placeholder="1.11" />
            </label>
            <label>
              do
              <input bind:value={zamkniecie.do} inputmode="decimal" placeholder="31.03" />
            </label>
          </div>
        {:else if zamkniecie.rodzaj === "daty"}
          <div class="pola">
            <label>
              Od
              <input type="date" bind:value={zamkniecie.od} />
            </label>
            <label>
              Do
              <input type="date" bind:value={zamkniecie.do} />
            </label>
          </div>
        {:else}
          <label>
            Dzień (dzień.miesiąc)
            <input bind:value={zamkniecie.dzienRoku} inputmode="decimal" placeholder="24.12" />
          </label>
        {/if}
        {#if zamkniecie.rodzaj !== "dzien-tygodnia"}
          <label>
            Powód (opcjonalnie)
            <input bind:value={zamkniecie.powod} placeholder="np. Wigilia" />
          </label>
        {/if}
        <button type="button" class="usun-grupe" onclick={() => godziny.zamkniecia.splice(numer, 1)}>Usuń dzień zamknięcia</button>
      </div>
    {/each}
    <button type="button" class="dodaj-wiersz" onclick={() => godziny.zamkniecia.push({ ...NOWE_ZAMKNIECIE })}>+ Dodaj dzień zamknięcia</button>

    <h3>Poza sezonem</h3>
    <label class="pole-wyboru">
      <input type="checkbox" bind:checked={godziny.pozaSezonem.wlaczony} />
      Okres bez obsługi i biletów
    </label>
    {#if godziny.pozaSezonem.wlaczony}
      <div class="pola">
        <label>
          Od
          <input bind:value={godziny.pozaSezonem.od} inputmode="decimal" placeholder="12.11" />
        </label>
        <label>
          Do
          <input bind:value={godziny.pozaSezonem.do} inputmode="decimal" placeholder="30.04" />
        </label>
      </div>
      <label class="pole-wyboru">
        <input type="checkbox" bind:checked={godziny.pozaSezonem.dojazdZamkniety} />
        Droga dojazdowa zamknięta
      </label>
    {/if}
  {:else if pole === "ceny"}
    {#each ceny as cena, numer (numer)}
      <div class="pola">
        <label>
          Bilet
          <input bind:value={cena.nazwa} placeholder="np. Ulgowy" />
        </label>
        <label class="kwota">
          Zł
          <input bind:value={cena.zl} inputmode="decimal" placeholder="0" />
        </label>
        <button
          type="button"
          class="usun-wiersz"
          aria-label={`Usuń bilet ${cena.nazwa}`}
          onclick={() => ceny.splice(numer, 1)}
        >×</button>
      </div>
    {/each}
    <button type="button" class="dodaj-wiersz" onclick={() => ceny.push({ nazwa: "", zl: "" })}>+ Dodaj cenę</button>
  {:else if pole === "wejscie"}
    <label>
      Bilet
      <select bind:value={rodzajBiletu}>
        <option value="godzinowy">Na pełną godzinę</option>
        <option value="wolne-wejscie">Wolne wejście</option>
        <option value="bez-biletu">Bez biletu</option>
      </select>
    </label>
    <label>
      Rezerwacja
      <select bind:value={rezerwacja}>
        <option value="wymagana">Wymagana</option>
        <option value="zalecana">Zalecana</option>
        <option value="brak">Niepotrzebna</option>
      </select>
    </label>
    <label>
      Limit osób (opcjonalnie)
      <input bind:value={limit} placeholder="np. 400 osób na godzinę" />
    </label>
  {:else if pole === "parking"}
    <label>
      Dojazd i parking
      <textarea bind:value={parking} rows="3" placeholder="np. Parking P2 przy kasie, 20 zł za dzień"></textarea>
    </label>
  {:else}
    {#each zasady as _, numer (numer)}
      <div class="pola">
        <label>
          Zasada
          <input bind:value={zasady[numer]} placeholder="np. Psy na smyczy" />
        </label>
        <button type="button" class="usun-wiersz" aria-label="Usuń zasadę" onclick={() => zasady.splice(numer, 1)}>×</button>
      </div>
    {/each}
    <button type="button" class="dodaj-wiersz" onclick={() => zasady.push("")}>+ Dodaj zasadę</button>
  {/if}

  <fieldset class="zrodlo">
    <legend>Skąd to wiesz?</legend>
    <label class="pole-wyboru">
      <input type="radio" bind:group={rodzajZrodla} value="na-miejscu" />
      Sprawdzone na miejscu
    </label>
    <label class="pole-wyboru">
      <input type="radio" bind:group={rodzajZrodla} value="link" />
      Strona internetowa
    </label>
    {#if rodzajZrodla === "link"}
      <label>
        Link
        <input type="url" bind:value={link} placeholder="https://…" />
      </label>
    {/if}
    <p class="podpowiedz">Data sprawdzenia: dziś. Starsze dane z pliku regionu przestaną obowiązywać.</p>
  </fieldset>

  {#if blad}
    <p class="blad" role="alert">{blad}</p>
  {/if}

  <div class="przyciski">
    <button type="button" class="przycisk-drugi" onclick={onAnuluj}>Anuluj</button>
    <button type="submit" class="przycisk-glowny">Zapisz</button>
  </div>
</form>

<style>
  .formularz {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 16px;
    border-radius: 20px;
    background: #fff;
    box-shadow: 0 1px 4px rgb(31 59 74 / 14%);
    scroll-margin-block-start: 16px;
  }

  h2 {
    margin: 0;
    font: 600 20px var(--font-tytul);
    color: var(--granat);
  }

  .podtytul {
    margin: -10px 0 0;
    font-size: 14px;
    color: var(--tekst-cichy);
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
  select,
  textarea {
    min-block-size: 44px;
    box-sizing: border-box;
    padding: 0 12px;
    border: 1px solid #d5dcda;
    border-radius: 12px;
    background: #fff;
    font: 400 15px var(--font-tekst);
    color: var(--tekst);
  }

  textarea {
    padding: 10px 12px;
    resize: vertical;
  }

  .pola {
    display: flex;
    gap: 8px;
    align-items: flex-end;
  }

  .pola label {
    flex: 1 1 auto;
    min-inline-size: 0;
  }

  .pola .kwota {
    flex: 0 0 80px;
  }

  h3 {
    margin: 4px 0 -4px;
    font-size: 12px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--tekst-cichy);
  }

  .grupa {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
    border-radius: 14px;
    background: #f7f5ef;
  }

  .grupa .pola label {
    flex: 1 1 0;
  }

  .usun-grupe {
    align-self: flex-start;
    min-block-size: 40px;
    padding: 0 4px;
    border: 0;
    background: transparent;
    color: #7a1d12;
    font: 600 13px var(--font-tekst);
    cursor: pointer;
  }

  .usun-wiersz {
    flex: none;
    inline-size: 44px;
    block-size: 44px;
    border: 0;
    border-radius: 12px;
    background: #f1eee6;
    color: var(--tekst-cichy);
    font-size: 20px;
    cursor: pointer;
  }

  .dodaj-wiersz {
    align-self: flex-start;
    min-block-size: 44px;
    padding: 0 4px;
    border: 0;
    background: transparent;
    color: var(--granat);
    font: 600 14px var(--font-tekst);
    cursor: pointer;
  }

  .zrodlo {
    margin: 0;
    padding: 12px;
    border: 1px solid #ece8de;
    border-radius: 14px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  legend {
    padding: 0 4px;
    font-size: 13px;
    font-weight: 600;
    color: var(--tekst-cichy);
  }

  .pole-wyboru {
    flex-direction: row;
    align-items: center;
    gap: 10px;
    min-block-size: 44px;
    font-weight: 400;
    font-size: 15px;
    color: var(--tekst);
  }

  .pole-wyboru input {
    inline-size: 22px;
    block-size: 22px;
    min-block-size: 0;
  }

  .podpowiedz {
    margin: 4px 0 0;
    font-size: 12px;
    color: var(--tekst-cichy);
  }

  .blad {
    margin: 0;
    padding: 10px 12px;
    border-radius: 14px;
    background: #fde2df;
    color: #7a1d12;
    font-size: 14px;
  }

  .przyciski {
    display: flex;
    gap: 10px;
  }

  .przycisk-glowny,
  .przycisk-drugi {
    block-size: 52px;
    padding: 0 20px;
    border-radius: 26px;
    font: 600 15px var(--font-tekst);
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

  button:focus-visible,
  input:focus-visible,
  select:focus-visible,
  textarea:focus-visible {
    outline: 3px solid var(--akcent);
    outline-offset: 2px;
  }
</style>
