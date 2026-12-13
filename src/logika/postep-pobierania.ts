const MEGABAJT = 1_000_000;

function megabajty(bajty: number): string {
  const mb = bajty / MEGABAJT;
  // Od 10 MB pełne megabajty; mniejsze z jednym miejscem po przecinku, bez „,0”.
  const tekst = mb >= 10 ? String(Math.round(mb)) : String(Math.round(mb * 10) / 10);
  return tekst.replace(".", ",");
}

/** Rozmiar pliku mapy na przycisku, np. „24 MB”. */
export function rozmiarPliku(bajty: number): string {
  return `${megabajty(bajty)} MB`;
}

/** Postęp pod paskiem, np. „12 z 24 MB”; bez rozmiaru całości same pobrane megabajty. */
export function opisPostepu(bajty: number, razem?: number): string {
  return razem === undefined ? rozmiarPliku(bajty) : `${megabajty(bajty)} z ${rozmiarPliku(razem)}`;
}

/** Procent do paska; w dół, żeby 100 pojawiło się dopiero po całym pliku. */
export function procentPostepu(bajty: number, razem?: number): number | undefined {
  if (!razem) return undefined;
  return Math.min(100, Math.floor((bajty / razem) * 100));
}
