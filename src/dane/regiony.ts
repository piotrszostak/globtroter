import type { Region } from "../logika/region";
import { dolinaKlodzka } from "./dolina-klodzka";

/**
 * `mapaBajty`: rozmiar pliku `mapy/<id>.pmtiles` pobieranego do telefonu (opis odtworzenia pliku
 * w docs/plany/mapa.md); bez pola region nie ma jeszcze mapy offline.
 */
export type OpisRegionu = { id: string; nazwa: string; dane?: Region; mapaBajty?: number };

/** Regiony do wyboru w nowej podróży; `dane` tylko tam, gdzie jest przygotowany plik regionu. */
export const REGIONY: OpisRegionu[] = [
  { id: dolinaKlodzka.id, nazwa: dolinaKlodzka.nazwa, dane: dolinaKlodzka, mapaBajty: 24_130_563 },
  { id: "polwysep-helski", nazwa: "Półwysep Helski" },
  { id: "puszcza-kampinoska", nazwa: "Puszcza Kampinoska" },
];

export function opisRegionu(id: string): OpisRegionu | undefined {
  return REGIONY.find((region) => region.id === id);
}
