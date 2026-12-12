/**
 * Zapisy po kolei: następny zaczyna się po zakończeniu poprzedniego (także nieudanego),
 * więc w bazie zostaje zawsze ostatnia zmiana, a nie ta, której zapis skończył się później.
 */
export function kolejkaZapisu<T>(
  zapisz: (wartosc: T) => Promise<void>,
): (wartosc: T) => Promise<void> {
  let ostatni: Promise<void> = Promise.resolve();
  return (wartosc) => {
    const ten = ostatni.then(() => zapisz(wartosc));
    ostatni = ten.catch(() => undefined);
    return ten;
  };
}
