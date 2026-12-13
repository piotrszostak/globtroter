---
rodzaj: zasada
cel: ogólne
sekcja: Jak ze mną pracować
dlaczego: W miesiąc 6 ręcznych zgód na Bash, wszystkie z kontroli bezpieczeństwa przy złożonych komendach (zapis „safetyCheck”, „outsideReadsBlocked”), której lista dozwolonych (`/fewer-permission-prompts`) nie wyłącza – pomaga tylko prostsza forma komend.
---

- Bash bez zbędnych zgód: pliki zapisujesz i zmieniasz narzędziami Write i Edit (nie `cat > … <<EOF`, `sed -i`), komendy w projekcie bez `cd` do niego (powłoka już tam jest), jedna prosta komenda zamiast łańcucha z `;`, `&&` i trudnymi wzorami – takie Claude Code wstrzymuje do ręcznej zgody, a lista dozwolonych tego nie zmienia.

Uwaga dla edytora: w projektach z sandboxem i `autoAllowBashIfSandboxed: true` zwykłe komendy i tak idą bez pytania, więc `/fewer-permission-prompts` nie ma czego dodać. Przyczynę zgody widać w zapisie sesji (`~/.claude/projects/<projekt>/*.jsonl`) w polu `permissionDecision.reasonCode` wpisów z `source: "user_temporary"`.
