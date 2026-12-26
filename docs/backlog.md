# Backlog

Stand 26.12.2026. Erledigtes steht in `docs/backlog-erledigt.md`. Details zu den Kürzeln: T = `audit-2026-12-alltag.md`, G = `audit-2026-12-gesamt.md`, O = `optimierung-2026-12-25.md`.
Status: **offen** = Yannic entscheidet, **gewählt** = wird gebaut, **nein** = kommt nach `entscheidungen.md`.

## A. Zur Entscheidung

| Nr. | Was sich ändert | Nutzen | Aufwand | Empfehlung | Status |
|---|---|---|---|---|---|
| **Monat** | | | | | |
| 1 | Erfasste Tage als ruhige Textzeile; leere Tage mit Knöpfen «Vortag», «Frei», «⋯» (T2, T3) | gross | mittel | Ja | offen |
| 2 | Heute markiert und beim Öffnen sichtbar; frühere Wochen in einer Zeile (T1) | gross | klein | Ja | offen |
| 3 | Lohnberechnung und Arbeitszeit zugeklappt, Zeitkonto in der Kachel (T4) | mittel | klein | Ja | offen |
| 4 | Arbeitszeit geht beim Nachrechnen auf; keine Minuszahlen in künftigen Monaten (T7) | mittel | klein | Ja | offen |
| 5 | Tippen auf «Monat» springt zu heute; «Nächste Einsätze» nur im laufenden Monat (T8, T9) | mittel | klein | Ja | offen |
| **Jahr und Einstellungen** | | | | | |
| 6 | Jahr ohne doppelte Zahlen; Monat antippen öffnet ihn (T5) | mittel | mittel | Ja | offen |
| 7 | Einstellungen auf einem Bildschirm; Abmelden fragt nach (T6, G10) | mittel | klein | Ja | offen |
| **Daten** | | | | | |
| 8 | Import, «Sicherung zurückholen» und «Jahr leeren» erfassen auch die Abrechnungswerte (G2, Fehler) | gross, aber selten | klein | Ja | offen |
| 9 | Mehrere Sicherungen statt nur der letzten (G3) | gross, aber selten | mittel | Später | offen |
| **Feinschliff** | | | | | |
| 10 | Schnellerer Start (O5); zuerst auf dem Handy messen | klein | klein | Später | offen |
| 11 | Programmpakete aktualisieren (O6) | klein | klein | Später | offen |
| 12 | Kurze Bewegung beim Monatswechsel (O7, Geschmack) | klein | klein | Nein | offen |

Punkte 8 und 9 sowie Teile von 1, 4, 5, 6 und 7 wurden am 23.12.2026 abgelehnt (G-Nummern) und stehen auf Wunsch vom 26.12. wieder zur Wahl.

## B. Zu erledigen, keine Entscheidung nötig

- [ ] **Vor dem 1. Januar:** Lohnparameter 2027 in der App prüfen (N2, Yannic).
- [ ] Quellensteuer Januar 2027 mit der ersten Abrechnung 2027 abgleichen (N2).
- [ ] Samstag-Feiertag 26.12.2026 mit dem Monatsjournal Dezember vergleichen (R3).
- [ ] Zuschläge 75 % (erste 6 Sonn-/Feiertage) und 35 % bar (bis 24 Nächte) prüfen, sobald eine Abrechnung sie zeigt (F5). Die Parameter `grenzeNaechte` und `grenzeSonntage` werden heute nicht gerechnet.
- [ ] Repo wieder auf privat stellen, sobald die Optimierung abgeschlossen ist (Yannic).

## C. Zurückgestellt

- Test-App neben der echten App, ID `ch.payday.app.debug`: nur nützlich, wenn ihr Änderungen vor dem Update ausprobieren wollt.
