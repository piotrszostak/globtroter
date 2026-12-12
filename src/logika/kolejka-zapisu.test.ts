import { describe, expect, it } from "vitest";
import { kolejkaZapisu } from "./kolejka-zapisu";

function odroczone() {
  let rozwiaz!: () => void;
  let odrzuc!: (blad: Error) => void;
  const obietnica = new Promise<void>((ok, nie) => {
    rozwiaz = ok;
    odrzuc = nie;
  });
  return { obietnica, rozwiaz, odrzuc };
}

describe("kolejkaZapisu", () => {
  it("drugi zapis zaczyna się dopiero po zakończeniu pierwszego", async () => {
    const zdarzenia: string[] = [];
    const pierwszy = odroczone();
    const zapisz = kolejkaZapisu(async (wartosc: string) => {
      zdarzenia.push(`start ${wartosc}`);
      if (wartosc === "godzina 10:00") await pierwszy.obietnica;
      zdarzenia.push(`koniec ${wartosc}`);
    });

    const zapisGodziny = zapisz("godzina 10:00");
    const zapisUsuniecia = zapisz("bez obiadu");
    await Promise.resolve();
    expect(zdarzenia).toEqual(["start godzina 10:00"]);

    pierwszy.rozwiaz();
    await zapisGodziny;
    await zapisUsuniecia;
    expect(zdarzenia).toEqual([
      "start godzina 10:00",
      "koniec godzina 10:00",
      "start bez obiadu",
      "koniec bez obiadu",
    ]);
  });

  it("nieudany zapis zgłasza błąd, a kolejne zapisy dalej idą", async () => {
    const zapisane: string[] = [];
    const zapisz = kolejkaZapisu(async (wartosc: string) => {
      if (wartosc === "zepsuty") throw new Error("Brak miejsca");
      zapisane.push(wartosc);
    });

    await expect(zapisz("zepsuty")).rejects.toThrow("Brak miejsca");
    await zapisz("dobry");
    expect(zapisane).toEqual(["dobry"]);
  });
});
