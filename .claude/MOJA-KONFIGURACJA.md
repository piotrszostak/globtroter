# Mapa konfiguracji projektu globtroter

Założony z centrali. Dopasowany przez `/nowy-projekt` 2026-12-12. Następny przegląd (`/przeglad-zasad`): 2027-01-12.

| Co | Gdzie leży | Co robi | Jak wyłączyć |
| -- | ---------- | ------- | ------------ |
| Zasady pracy z agentem | `CLAUDE.md` | styl rozmowy, karty decyzji, źródła i licencje, małe kroki z commitem, granice pracy | usuń linię |
| Notatka dla następnej sesji | `HANDOVER.md` (poza gitem), wczytywana przez `@HANDOVER.md` w `CLAUDE.md` | nowa sesja zaczyna tam, gdzie skończyła poprzednia | usuń linię `@HANDOVER.md` |
| Skille ogólne | `~/.claude/skills/` (wspólne dla projektów, kopiuje je `./wgraj-ogolne` centrali) | procedury na `/nazwa` albo same, gdy pasują; spis w centrali (`KATALOG.md`) | w tym projekcie: `"<nazwa>": "off"` w `skillOverrides` w `.claude/settings.json` |
| Skille obsługi centrali | `.claude/skills/` | `/nowy-projekt`, `/aktualizuj-projekt`, `/sprawdz-izolacje` | usuń folder skilla |
| Blokada odczytu i zapisu poza projektem | `.claude/settings.json`, `permissions.block…OutsideWorkingDirectories` | narzędzia plikowe nie wychodzą poza projekt | usuń klucz (osłabia izolację) |
| Sandbox Basha | `.claude/settings.json`, `sandbox` | polecenia powłoki nie widzą `~/` (poza `~/.gitconfig` oraz `~/.claude/skills` i `~/.claude/projects`, otwartymi w `~/.claude/settings.json`) ani dysków w `/mnt`, `/media`, `/run/media`, ani gniazd pulpitu i usług użytkownika (`/run/user`, `/tmp/.X11-unix`), nie dostają zmiennych z tokenami (`sandbox.credentials.envVars`), idą bez pytania o zgodę | `"enabled": false` (osłabia izolację) |
| Dane konta w `~/.claude` | `.claude/settings.json`, `permissions.deny` (`Read(~/.claude/…)`) | narzędzia plikowe nie czytają kopii `.claude.json`, migawek powłoki, historii plików i innych danych sesji (Claude Code sam przepuszcza odczyt `~/.claude`) | usuń wpis (osłabia izolację) |
| Wyjątki spod sandboxa | `.claude/settings.json`, `sandbox.excludedCommands` | domyślnie `git merge`, `git worktree remove`, `git worktree prune`, `git config --remove-section` i `adb` (od 2026-12-01); z kontenerem także `./zbuduj …` i `git commit …` (Podman) działają poza sandboxem | usuń wpis |
| Strażnik wyjątku | `.claude/settings.json`, `permissions.ask` i `sandbox.filesystem.denyWrite` | Bash nie zmieni `zbuduj`, `narzedzia/`, `.githooks/` (a `.claude/hooks` i `.claude/skills` chroni sam Claude Code); Edit i Write pytają o zgodę; plików ustawień agent nie zmienia wcale, zmieniasz je sam | usuń wpis |
| Blokada gita | `.claude/hooks/blokada-gita.js` | zatrzymuje `push`, kasowanie zmian i historii, omijanie bramki | usuń wpis `PreToolUse` w ustawieniach |
| Bez podpisu Claude | `.claude/settings.json`, `attribution` | commity i PR bez `Co-Authored-By` | usuń klucz |
| Bramka przed commitem | `.githooks/pre-commit`, włączona przez `./zaloz-projekt` | od początku zatrzymuje sekrety; sprawdzanie kodu ustawia `/nowy-projekt` | `git config --unset core.hooksPath` |
| Autor commitów | `.git/config` projektu, `user.name` i `user.email` | kopia z `~/.gitconfig`, bo sandbox go nie widzi; wpisują skrypty centrali | `git config --unset user.name` (commit agenta przestanie działać) |
| Wersja centrali | `.claude/centrala-wersja` | commit centrali, z którego pochodzi wzór; od niego `./aktualizuj-projekt` liczy zmiany wzoru | usuń plik (aktualizacje z centrali przestaną działać) |
| Dziennik decyzji | `docs/decyzje.md` | decyzje o aplikacji z powodem i odrzuconymi opcjami | — |
| Opis projektu | `CLAUDE.md`, sekcja „Ten projekt” | komendy, mapa katalogów, pułapki Globtrotera | usuń linie |
| Sprawdzanie w bramce | `.githooks/pre-commit`, `SPRAWDZANE` i `SPRAWDZENIE` | przed commitem `npm run sprawdz`: formatowanie (Oxfmt), lint z typami (Oxlint), typy ekranów (svelte-check), testy (Vitest) | wyczyść obie zmienne |
| Sprawdzanie stylów w bramce | `.githooks/pre-commit` (`STYLE`), `narzedzia/style-zmienne.js`, wyjątki w `narzedzia/style-wyjatki.txt`; `narzedzia/package.json` (`"type": "commonjs"`), bo projekt ma `"type": "module"` | przy commicie ze stylami blokuje nowe kolory, odstępy i zaokrąglenia spoza zmiennych w `:root` | usuń blok `STYLE` z bramki |
| Panel podglądu | `.claude/launch.json` | konfiguracja `globtroter`: `npm run dev` na porcie 5173; `globtroter-wydanie`: `npm run preview` na porcie 4173 (zbudowana wersja, do sprawdzania offline – najpierw `npm run build`); bez automatycznej weryfikacji | usuń plik |
| Schowek npm w projekcie | `.npmrc` (`cache=.npm-cache`, `save-exact=true`) | npm działa w sandboxie bez zapisu do `~/.npm`; wersje bibliotek przypięte | usuń plik (npm w sandboxie przestanie działać) |

## Zmiany z edytora

- 2026-12-13: aktualizacja z centrali 7ce0c3c → 5f42e77, naniesione proste zmiany: 2 (dla agenta zostały: 1)

- 2026-12-13: aktualizacja z centrali 8b3ba66 → 7ce0c3c, naniesione proste zmiany: 3 (dla agenta zostały: 6)

- 2026-12-13: aktualizacja z centrali 8b3ba66 → 113d704, naniesione proste zmiany: 3 (dla agenta zostały: 3)

- 2026-12-12: aktualizacja ze startera 5c21ab9 → 05c79ba, naniesione proste zmiany: 1
- 2026-12-12: aktualizacja ze startera 05c79ba → 8b3ba66: w `CLAUDE.md` nowa sekcja „Źródła i licencje”, kraj pochodzenia na karcie biblioteki

## Zmiany zasad

- 2026-12-13: w `CLAUDE.md` („Jak ze mną pracować”) linia o frazach startu pracy („dalej”, „działaj”, „ruszaj”, „zaczynaj”…) – po post-mortemie; wersja ogólna w `.claude/do-centrali/start-innymi-slowami.md`
- 2026-12-13: w `CLAUDE.md` („Jak ze mną pracować”) linia „Bash bez zbędnych zgód” (Write/Edit zamiast heredoca i `sed -i`, bez `cd` i łańcuchów) – po post-mortemie, zamiast listy dozwolonych; wersja ogólna w `.claude/do-centrali/bash-bez-zgod.md`
