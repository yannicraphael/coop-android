# Backlog

Nach Priorität sortiert. Details und Begründungen: `docs/audit-2026-12.md` (Befund-Nummer in Klammern).
Reihenfolge der Umsetzung: `docs/brief-umbau.md`, Abschnitt 5 (Schritte 1–12).

## High
- [ ] Zeitsaldo im laufenden Monat «bis heute» statt mit dem Soll des ganzen Monats (D4).

## Medium
- [ ] Touch-Targets auf 48 px (D1).
- [ ] Nach dem Beginn automatisch ins Ende-Feld springen (C1).
- [ ] «Schicht übernehmen» grösser, häufigste Schicht des Wochentags (C2).
- [ ] «Abrechnung prüfen» als einklappbarer Block (Abs.Entsch. und Abgleich) (D2).
- [ ] Kacheln: Netto mit Auszahlung 25./10., Zeitsaldo «bis heute» (D3, D4). Entschieden 16.12.2026.
- [ ] Sicherung vor jeder Parameter-Änderung (F3).
- [ ] Prüfen: 75 % für die ersten 6 Sonn-/Feiertage und 35 % bar bis 24 Nächte; Parameter `grenzeNaechte`/`grenzeSonntage` werden nicht gerechnet (F5).
- [ ] Debug-Build mit eigener App-ID `ch.payday.app.debug` (Vorlage Phase 0).
- [ ] Export als Datei statt Textfeld: braucht `@capacitor/filesystem` und `@capacitor/share`, Entscheid vor Brief-Schritt 11 (F4).

## Low
- [ ] Zeitsaldo-Eingabe versteht «12.60-», ±-Knopf weg (C4).
- [ ] Zeitsaldo neutral mit Vorzeichen statt orange/blau (E1).
- [ ] Kartenköpfe ruhiger (D5, nur nach Rückfrage, Farbschema).
- [ ] Eingaben auf zwei Stellen formatieren (D6).
- [ ] Offene Wochen beim Sync-Neuaufbau beibehalten (F2).
- [ ] «Jahr leeren» ans Ende und rot, Export als Datei (F4).
- [ ] Labels für Screenreader (D7).

## Erledigt
- [x] Kopfzeile ‹ Monat Jahr › mit Wischen, Monatsauswahl entfernt; Screen «Jahr» mit eigenem Jahr, «Netto inkl. {Monat}», Ferien als Zeilen, Zeitsaldo im Jahr neutral (B3, F1, E1 teilweise, Brief Schritt 7).
- [x] Navigationsleiste unten mit Monat, Jahr, Einstellungen; Ferien als Block unten in «Jahr»; Darstellung und Konto in den Einstellungen, Parametergruppen einklappbar; Header-Untertitel und Darstellungs-Knopf entfernt (B1–B4, Brief Schritt 6).
- [x] Meldungen als Kurzmeldung unten statt am Seitenende; Sync-Symbol in der Kopfzeile, solange etwas nicht synchronisiert ist; nur `permission-denied` = Nur-Lesen, Banner «Contributor» entfernt (E3, A7, Brief Schritt 5).
- [x] Schichten werden pro Tag gespeichert statt als ganzer Monat; gleichzeitige Eingaben auf beiden Handys bleiben erhalten. Format in Firestore unverändert, keine Migration (A6, Brief Schritt 4).
- [x] Persönliche Lohnwerte aus dem Code entfernt; `DEFAULTS` und Migration in `src/parameter.js` mit Tests (A3, Brief Schritt 3).
- [x] Rechenkern in `src/rechnen.js` ausgelagert, 26 Tests mit erfundenen Werten in `test/rechnen.test.js`, Tests laufen in GitHub Actions vor dem Build (A4, Brief Schritt 2).
- [x] Design-Tokens (Schrift, Abstände, Höhen, Ebenen, Text auf Navy) in `src/style.css`, ohne sichtbare Änderung (Brief Schritt 1).
- [x] Jahreswechsel: heutiges Jahr beim Start, Monatspfeile über die Jahresgrenze (A1), PR 3, build-24.
- [x] Angezeigtes Jahr nur lokal (A5), PR 3.
- [x] `main` als Standard-Branch, Release nur nach Merge (A2), PR 2.
- [x] Branch-Schutz: bewusst verzichtet (braucht GitHub Pro), siehe `docs/entscheidungen.md`.
