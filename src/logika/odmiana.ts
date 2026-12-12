export type FormyRzeczownika = { jeden: string; kilka: string; wiele: string };

/** Polska odmiana: 1 punkt, 2–4 punkty (bez 12–14), 5+ punktów. */
export function liczbaZRzeczownikiem(liczba: number, formy: FormyRzeczownika): string {
  return `${liczba} ${formaDlaLiczby(liczba, formy)}`;
}

function formaDlaLiczby(liczba: number, formy: FormyRzeczownika): string {
  if (liczba === 1) return formy.jeden;
  const jednosci = liczba % 10;
  const dziesiatki = liczba % 100;
  if (jednosci >= 2 && jednosci <= 4 && (dziesiatki < 12 || dziesiatki > 14)) return formy.kilka;
  return formy.wiele;
}
