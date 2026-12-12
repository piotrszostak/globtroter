/** To, co przyjmuje `registerSW` z wtyczki PWA (tylko potrzebne pola). */
export interface OpcjeRejestracji {
  onNeedRefresh?: () => void;
  onRegisteredSW?: (adres: string, rejestracja: ServiceWorkerRegistration | undefined) => void;
}

export type Zarejestruj = (opcje: OpcjeRejestracji) => (przeladuj?: boolean) => Promise<void>;

const GODZINA = 60 * 60 * 1000;

/**
 * Śledzi, czy czeka nowa wersja aplikacji. Nowa wersja włącza się dopiero po „Odśwież”,
 * żeby nic nie zmieniało się w trakcie planowania.
 */
export function obserwujNowaWersje(
  zarejestruj: Zarejestruj,
  pokazPasek: (widoczny: boolean) => void,
  { czySiec = () => globalThis.navigator?.onLine ?? true, coIle = GODZINA } = {},
): { odswiez: () => Promise<void> } {
  const aktualizuj = zarejestruj({
    onNeedRefresh: () => pokazPasek(true),
    // Aplikacja bywa otwarta godzinami; bez tego przeglądarka sprawdza tylko przy otwarciu.
    onRegisteredSW: (_adres, rejestracja) => {
      if (!rejestracja) return;
      setInterval(() => {
        if (czySiec()) rejestracja.update().catch(() => {});
      }, coIle);
    },
  });
  return { odswiez: () => aktualizuj(true) };
}
