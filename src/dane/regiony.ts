import type { Region } from "../logika/region";
import { dolinaKlodzka } from "./dolina-klodzka";

export type OpisRegionu = { id: string; nazwa: string; dane?: Region };

/** Regiony do wyboru w nowej podróży; `dane` tylko tam, gdzie jest przygotowany plik regionu. */
export const REGIONY: OpisRegionu[] = [
  { id: dolinaKlodzka.id, nazwa: dolinaKlodzka.nazwa, dane: dolinaKlodzka },
  { id: "polwysep-helski", nazwa: "Półwysep Helski" },
  { id: "puszcza-kampinoska", nazwa: "Puszcza Kampinoska" },
];

export function opisRegionu(id: string): OpisRegionu | undefined {
  return REGIONY.find((region) => region.id === id);
}
