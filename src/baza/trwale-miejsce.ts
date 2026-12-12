export type StanMiejsca = "trwale" | "nietrwale" | "niedostepne";

type MagazynPrzegladarki = Partial<Pick<StorageManager, "persist" | "persisted">>;

/**
 * Prosi przeglądarkę, żeby nie czyściła podróży z IndexedDB przy braku miejsca.
 * Chrome decyduje sam, bez okienka; nigdy nie rzuca.
 */
export async function poprosOTrwaleMiejsce(
  magazyn: MagazynPrzegladarki | undefined = globalThis.navigator?.storage,
): Promise<StanMiejsca> {
  if (typeof magazyn?.persist !== "function") return "niedostepne";
  try {
    if (await magazyn.persisted?.()) return "trwale";
  } catch {
    // Sprawdzenie się nie udało – i tak prosimy.
  }
  try {
    return (await magazyn.persist()) ? "trwale" : "nietrwale";
  } catch {
    return "nietrwale";
  }
}
