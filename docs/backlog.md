# Backlog

Stand 27.12.2026. Erledigtes steht in `docs/backlog-erledigt.md`. Details zu den Kürzeln: UI = `audit-2026-12-ui.md`, T = `audit-2026-12-alltag.md`, G = `audit-2026-12-gesamt.md`, O = `optimierung-2026-12-25.md`.
Status: **offen** = Yannic entscheidet, **gewählt** = wird gebaut, **nein** = kommt nach `entscheidungen.md`.

## A. Zur Entscheidung

| Nr. | Was sich ändert | Nutzen | Aufwand | Empfehlung | Status |
|---|---|---|---|---|---|
| **Look (`brief-look.md`)** | | | | | |
| 24 | Schrift, warme Palette, Farbwelten weg, Kopf und Karten (Schritt 1) | gross | mittel | Ja | gewählt |
| 25 | Zeilen, Summen, Symbole, Felder, Anmeldung (Schritt 2) | mittel | mittel | Ja | gewählt |
| 26 | Tagesliste mit Pillen statt ↧ (Schritt 3) | gross | klein | Ja | gewählt |
| 27 | Auswahl mit üblichen Schichten (Schritt 4) | gross | mittel | Ja | gewählt |
| **Daten** | | | | | |
| 9 | Mehrere Sicherungen statt nur der letzten (G3) | gross, aber selten | mittel | Später | offen |
| **Feinschliff** | | | | | |
| 10 | Schnellerer Start (O5); zuerst auf dem Handy messen | klein | klein | Später | offen |
| 11 | Programmpakete aktualisieren (O6) | klein | klein | Später | offen |
| 12 | Kurze Bewegung beim Monatswechsel (O7, Geschmack) | klein | klein | Nein | offen |

Punkte 1 bis 8 sind am 26.12.2026 gebaut worden. Punkte 13 bis 23 (UI-Audit) sind am 27.12.2026 gebaut worden. Punkt 9 wurde am 23.12.2026 schon einmal abgelehnt (G3).

## B. Zu erledigen, keine Entscheidung nötig

- [ ] **Vor dem 1. Januar:** Lohnparameter 2027 in der App prüfen (N2, Yannic).
- [ ] Quellensteuer Januar 2027 mit der ersten Abrechnung 2027 abgleichen (N2).
- [ ] Samstag-Feiertag 26.12.2026 mit dem Monatsjournal Dezember vergleichen (R3).
- [ ] Zuschläge 75 % (erste 6 Sonn-/Feiertage) und 35 % bar (bis 24 Nächte) prüfen, sobald eine Abrechnung sie zeigt (F5). Die Parameter `grenzeNaechte` und `grenzeSonntage` werden heute nicht gerechnet.
- [ ] Repo wieder auf privat stellen, sobald die Optimierung abgeschlossen ist (Yannic).

## C. Zurückgestellt

- Test-App neben der echten App, ID `ch.payday.app.debug`: nur nützlich, wenn ihr Änderungen vor dem Update ausprobieren wollt.
