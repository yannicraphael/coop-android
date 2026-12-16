# Backlog

Nach Priorität sortiert. Details und Begründungen: `docs/audit-2026-12.md` (Befund-Nummer in Klammern).

## Critical
- [ ] Jahreswechsel: App öffnet immer das heutige Jahr, Monatspfeile laufen über die Jahresgrenze (A1). Vor dem 31.12.2026.
- [ ] Standard-Branch auf `main` umstellen und Branch-Schutz einschalten (A2, braucht Yannic).

## High
- [ ] Persönliche Lohnwerte aus `DEFAULTS` und `migrate()` entfernen, nur noch in Firestore (A3).
- [ ] Rechenkern in eigene Datei auslagern und mit Vitest testen, nur erfundene Testdaten (A4).
- [ ] Angezeigtes Jahr nur lokal speichern, nicht in `settings/main` (A5).
- [ ] Pro Tag speichern statt ganzen Monat, damit gleichzeitige Änderungen nicht verloren gehen (A6).
- [ ] Zeitsaldo im laufenden Monat «bis heute» statt mit dem Soll des ganzen Monats (D4).

## Medium
- [ ] Navigationsleiste unten: Monat, Jahr, Einstellungen; Ferien in «Jahr» (B1, B2, B3).
- [ ] Touch-Targets auf 48 px (D1).
- [ ] Nach dem Beginn automatisch ins Ende-Feld springen (C1).
- [ ] «Schicht übernehmen» grösser, häufigste Schicht des Wochentags (C2).
- [ ] «Abrechnung prüfen» als einklappbarer Block (Abs.Entsch. und Abgleich) (D2).
- [ ] Kacheln: Netto mit Auszahlung 25./10., Zeitsaldo (D3).
- [ ] Sync-Fehler sichtbar machen (Snackbar, Symbol nur bei Problem) (E3).
- [ ] Sicherung vor jeder Parameter-Änderung (F3).
- [ ] Nur `permission-denied` als Nur-Lesen behandeln, Text «Contributor» entfernen (A7).
- [ ] Prüfen: 75 % für die ersten 6 Sonn-/Feiertage und 35 % bar bis 24 Nächte; Parameter `grenzeNaechte`/`grenzeSonntage` werden nicht gerechnet (F5).
- [ ] Debug-Build mit eigener App-ID `ch.payday.app.debug` (Vorlage Phase 0).

## Low
- [ ] Header-Untertitel entfernen (B4).
- [ ] Zeitsaldo-Eingabe versteht «12.60-», ±-Knopf weg (C4).
- [ ] Zeitsaldo neutral mit Vorzeichen statt orange/blau (E1).
- [ ] Kartenköpfe ruhiger (D5, nur nach Rückfrage, Farbschema).
- [ ] Eingaben auf zwei Stellen formatieren (D6).
- [ ] Offene Wochen beim Sync-Neuaufbau beibehalten (F2).
- [ ] «Jahr leeren» ans Ende und rot, Export als Datei (F4).
- [ ] «Bis heute» im Tab Jahr richtig benennen (F1).
- [ ] Labels für Screenreader (D7).
