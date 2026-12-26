# Backlog

Nach Priorität sortiert. Details und Begründungen: `docs/audit-2026-12.md` (Befund-Nummer in Klammern).
Reihenfolge der Umsetzung: `docs/brief-umbau.md`, Abschnitt 5 (Schritte 1–12, erledigt). Design-Audit: `docs/audit-design-2026-12.md` (L-Nummern), Umsetzung nach `docs/brief-design.md` (Schritte 1–9 erledigt, Schritt 10 übersprungen). Schlussprüfung: `docs/audit-2026-12-final.md` (S-, R- und N-Nummern).
Gesamtaudit 23.12.2026: `docs/audit-2026-12-gesamt.md` (G- und F-Nummern); Entscheid 23.12.2026: nichts umsetzen, darum keine neuen Backlog-Einträge.

## High
- [ ] Lohnparameter 2027 vor dem 1. Januar prüfen (N2). Quellensteuer Januar 2027 mit der ersten Abrechnung 2027 abgleichen.

## Medium
- [ ] Prüfen: 75 % für die ersten 6 Sonn-/Feiertage und 35 % bar bis 24 Nächte; Parameter `grenzeNaechte`/`grenzeSonntage` werden nicht gerechnet (F5).
- [ ] Debug-Build mit eigener App-ID `ch.payday.app.debug` (Vorlage Phase 0).

## Low
- [ ] Samstag-Feiertag 26.12.2026 mit Monatsjournal Dezember bestätigen (R3).
- [ ] Schnellerer Start: Firebase erst nach dem ersten Bild laden (O5, `docs/optimierung-2026-12-25.md`), zuerst Startzeit auf dem Handy messen.
- [ ] Kleine Updates von Firebase, Capacitor 8 und Vite (O6).
- [ ] Kurze Bewegung beim Monatswechsel (O7, Geschmack).

## Erledigt
- [x] ↧ schlägt die Schicht vom Vortag vor statt der häufigsten des Wochentags (PR 40).
- [x] Leeres oder ungültiges Lohnparameter-Feld wird nicht gespeichert (O3/G1, PR 41).
- [x] Nur der sichtbare Screen wird neu aufgebaut, ein aktives Feld bleibt aktiv (O2, O4, PR 42).
- [x] Zurück-Taste und -Geste: Fenster schliessen, zu «Monat», dann App verlassen (O1, PR 43).
- [x] Feinschliff Schlussprüfung: `--muted` in den 6 hellen Paletten und `--warn` (#94600b) dunkler, Kontrast ≥ 4.6 auf Weiss, Hintergrund und grauen Kopfzeilen; Nebenknöpfe in Textfarbe, nur deaktivierte grau; Lohnparameter-Felder und Schalter System/Hell/Dunkel 48 px; Stunden, Saldi und Ferienrest mit echtem Minus «−» (S1–S4).
- [x] Quellensteuer-Tabelle pro Jahr, Bern 2026 und 2027, je bis 10'000 Brutto (N1).
- [x] Grosse Systemschrift (L9, Design-Brief Schritt 10): bewusst verzichtet, siehe `docs/entscheidungen.md`.
- [x] Einstellungen in der Reihenfolge Lohnparameter, Daten, Darstellung, Konto; Daten-Knöpfe als Liste (je eine Zeile, volle Breite, 48 px, Text links); Zeile «Eigene Werte» entfernt (L10, Design-Brief Schritt 9).
- [x] Schrift überall in 5 Stufen (12 / 13.5 / 15 / 16 / 22 px), alte Tokens `--fs-*` und alle festen Werte ausser den Symbolen ‹ › ✕ entfernt; kleinste Schrift 12 px statt 10.5 px; Kachelwert auch unter 400 px Breite 22 px; Eingabefelder 16 px, Art-Auswahl in der Tageszeile bis 430 px 13.5 px (L8, Design-Brief Schritt 8).
- [x] Alle Eingabefelder neutral (Kartenfarbe mit Rand), gelber Hintergrund in Lohnparametern, Abs.Entsch. und Abgleich entfernt; Fokus mit 2-px-Rand in der Akzentfarbe; `.bad` bleibt rot; Farben `--input`/`--inputline` aus CSS und allen 12 Paletten gestrichen (L7, Design-Brief Schritt 7).
- [x] Kartentitel als Text (15 px fett, normale Schreibweise) statt farbiger Balken in Monat, Jahr und Einstellungen; Jahrwahl ‹ › in Lohnparameter in Textfarbe, Pfeile 48 px; Klasse `dark` entfernt (D5, L3, Design-Brief Schritt 6).
- [x] «Abrechnung prüfen» als Tabelle Posten | App | Abrechnung | Status: ✓ grün bei Gleichheit, sonst Differenz rot mit Vorzeichen; Feld 88 px, Block bei 360 px rund ein Drittel niedriger (831 → 539 px); Speichern unverändert (L4, Design-Brief Schritt 5).
- [x] Tageszeile: «Unvollständig» rot statt orange, Feiertag-Badge und Sonntag in «Nächste Einsätze» gedämpft, Schrift mind. 12 px (Datum und Stunden 13.5 px), nur noch Stunden und Zuschlag ohne N/Ab/Na; Orange bleibt für «offen», Sync-Punkt und Balken über 100 % im Jahr (L5, L6, Design-Brief Schritt 4).
- [x] Nur ein Zeitsaldo im laufenden Monat: Karte Arbeitszeit zeigt «Zeitsaldo bis heute» (gleich wie die Kachel) und «Zeitkonto bis heute»; vergangene und vollständige Monate sowie der Abgleich unverändert (L2, Design-Brief Schritt 3).
- [x] ↧-Vorschlag in der rechten Spalte statt auf eigener Zeile, leere Tage eine Zeile hoch (63 statt 115 px); bis 430 px Breite Knopf zweizeilig, Zeitfelder 56 px, Art 72 px mit 14 px Schrift, damit «Unbez.» ganz sichtbar ist (L1, Design-Brief Schritt 2).
- [x] Design-Tokens für Schrift (5 Stufen), Kartentitel und Eingabefelder angelegt, noch nicht verwendet, keine sichtbare Änderung (L3, L7, L8 Vorbereitung, Design-Brief Schritt 1).
- [x] Feinschliff: offene Wochen und Scrollposition bleiben beim Neuaufbau erhalten; «Nächste Einsätze» höchstens 3 und nur, wenn die nächste Schicht nicht in einer offenen Woche liegt; Screenreader-Labels für Zeitfelder, Art, ↧ und Abgleichfelder, Navigationsleiste als Tabs (F2, D7, Brief Schritt 12).
- [x] Einstellungen › Daten: Sicherung vor Parameteränderungen (höchstens alle 10 Minuten), «Sicherung zurückholen» immer sichtbar (ohne Sicherung deaktiviert), «Jahr leeren» rot und zuunterst, Bestätigungen im Sheet statt `confirm()`, Knöpfe 48 px. Export bleibt Textfeld, siehe `docs/entscheidungen.md` (F3, F4, D1 Einstellungen, Brief Schritt 11).
- [x] «Abrechnung prüfen» als einklappbarer Block mit Abs.Entsch. und Abgleich, Felder 48 px; Beträge verstehen «12.60-» und «-12.60», ±-Knopf entfernt; Eingaben nach Verlassen mit 2 Stellen (D2, C4, D6, D1 Abgleich, Brief Schritt 10).
- [x] Schneller erfassen: Zeitfelder, Typ-Auswahl und ↧-Knopf 48 px hoch, Schrift 16 px; nach dem Beginn springt der Fokus ins Ende, nach dem Ende schliesst die Tastatur; ↧ schlägt die übliche Schicht des Wochentags vor (D1 im Monat, C1, C2, Brief Schritt 9).
- [x] Kacheln im Monat: Netto mit Auszahlung am 25. und 10., Zeitsaldo im laufenden Monat «bis heute», Brutto-Kachel entfernt, Zeitsaldo überall neutral mit Vorzeichen (D3, D4, E1, Brief Schritt 8).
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
