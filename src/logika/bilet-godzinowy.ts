export type BiletGodzinowy = {
  /** Pełna godzina z biletu, np. 9 dla wejścia 9:00–9:59. */
  godzinaWejscia: number;
};

export type StanBiletuGodzinowego = "za-wczesnie" | "wejscie" | "tylko-przez-kase" | "przepadl";

const FORMAT_GODZINY = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function minutyOdPolnocy(godzina: string): number {
  const dopasowanie = FORMAT_GODZINY.exec(godzina);
  if (!dopasowanie) {
    throw new Error(`Godzina musi mieć format GG:MM, dostałem: ${godzina}`);
  }
  return Number(dopasowanie[1]) * 60 + Number(dopasowanie[2]);
}

export function stanBiletuGodzinowego(bilet: BiletGodzinowy, teraz: string): StanBiletuGodzinowego {
  const poczatek = bilet.godzinaWejscia * 60;
  const minuty = minutyOdPolnocy(teraz);
  if (minuty < poczatek) return "za-wczesnie";
  if (minuty < poczatek + 60) return "wejscie";
  if (minuty < poczatek + 120) return "tylko-przez-kase";
  return "przepadl";
}
