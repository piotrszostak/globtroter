import type { Data, Godzina } from "./region";

export type Punkt = {
  id: string;
  /** Odwołanie do atrakcji z pliku regionu; brak dla własnych punktów, np. „Obiad”. */
  atrakcjaId?: string;
  nazwa: string;
  godzina: Godzina;
  czasMinut: number;
  /** Dla atrakcji z biletem godzinowym: pełna godzina z biletu. */
  godzinaBiletu?: number;
};

export type Dzien = { data: Data; punkty: Punkt[] };

export type Podroz = {
  id: string;
  nazwa: string;
  regionId: string;
  dni: Dzien[];
};
