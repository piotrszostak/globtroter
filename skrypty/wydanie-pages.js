#!/usr/bin/env node
// Składa zbudowaną aplikację z dist/ (razem z plikami map) w commit na gałęzi gh-pages,
// bez przełączania gałęzi i bez dotykania plików roboczych. Wypycha użytkownik: git push origin gh-pages.
// Użycie: npm run wydanie (najpierw buduje).
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const GALAZ = "refs/heads/gh-pages";
const MAPY = ["dolina-klodzka.pmtiles"];

function git(argumenty, srodowisko = {}) {
  return execFileSync("git", argumenty, { encoding: "utf8", env: { ...process.env, ...srodowisko } }).trim();
}

for (const mapa of MAPY) {
  if (!existsSync(join("dist", "mapy", mapa))) {
    console.error(`Brak dist/mapy/${mapa}. Plik mapy odtworzysz według docs/plany/mapa.md, potem npm run build.`);
    process.exit(1);
  }
}
// Bez tego GitHub Pages przepuszcza stronę przez Jekylla, który pomija część plików.
writeFileSync(join("dist", ".nojekyll"), "");

const katalog = mkdtempSync(join(process.env.TMPDIR ?? tmpdir(), "wydanie-"));
const indeks = { GIT_INDEX_FILE: join(katalog, "indeks") };
try {
  git(["--work-tree=dist", "add", "--all", "--force", "."], indeks);
  const drzewo = git(["write-tree"], indeks);
  let poprzedni = "";
  try {
    poprzedni = git(["rev-parse", "--verify", "--quiet", GALAZ]);
  } catch {
    // Pierwsze wydanie: gałęzi jeszcze nie ma.
  }
  if (poprzedni && git(["rev-parse", `${poprzedni}^{tree}`]) === drzewo) {
    console.log("Wydanie bez zmian względem gh-pages.");
    process.exit(0);
  }
  const zrodlo = git(["rev-parse", "--short", "HEAD"]);
  const rodzic = poprzedni ? ["-p", poprzedni] : [];
  const commit = git(["commit-tree", drzewo, ...rodzic, "-m", `Wydanie z ${zrodlo}`]);
  git(["update-ref", GALAZ, commit]);
  console.log(`gh-pages → ${commit.slice(0, 7)} (wydanie z ${zrodlo}). Wyślij: git push origin gh-pages`);
} finally {
  rmSync(katalog, { recursive: true, force: true });
}
