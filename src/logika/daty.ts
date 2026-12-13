import type { Data } from "./region";

const FORMAT_DNIA = new Intl.DateTimeFormat("pl-PL", {
  weekday: "short",
  day: "numeric",
  timeZone: "UTC",
});
const FORMAT_ZAKRESU = new Intl.DateTimeFormat("pl-PL", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

/** "2027-06-13" → "sob. 13" */
export function etykietaDnia(data: Data): string {
  return FORMAT_DNIA.format(new Date(`${data}T00:00:00Z`));
}

/** Zakres dni podróży, np. "12–15 czerwca" albo "30 czerwca – 2 lipca". */
export function zakresDat(od: Data, doDnia: Data): string {
  const poczatek = new Date(`${od}T00:00:00Z`);
  const koniec = new Date(`${doDnia}T00:00:00Z`);
  if (od === doDnia) return FORMAT_ZAKRESU.format(poczatek);
  if (poczatek.getUTCMonth() === koniec.getUTCMonth()) {
    return `${poczatek.getUTCDate()}–${FORMAT_ZAKRESU.format(koniec)}`;
  }
  return `${FORMAT_ZAKRESU.format(poczatek)} – ${FORMAT_ZAKRESU.format(koniec)}`;
}

/** Dzisiejsza data według zegara telefonu (data sprawdzenia poprawki). */
export function dataLokalna(chwila: Date): Data {
  const miesiac = String(chwila.getMonth() + 1).padStart(2, "0");
  const dzien = String(chwila.getDate()).padStart(2, "0");
  return `${chwila.getFullYear()}-${miesiac}-${dzien}`;
}

/** "2026-12-05" → "05.12.2026" */
export function dataPolska(data: Data): string {
  const [rok, miesiac, dzien] = data.split("-");
  return `${dzien}.${miesiac}.${rok}`;
}
