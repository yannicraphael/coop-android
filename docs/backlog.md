# Backlog

Stand 27.12.2026. Erledigtes steht in `docs/backlog-erledigt.md`. Details zu den Kürzeln: UI = `audit-2026-12-ui.md`, T = `audit-2026-12-alltag.md`, G = `audit-2026-12-gesamt.md`, O = `optimierung-2026-12-25.md`.
Status: **offen** = Yannic entscheidet, **gewählt** = wird gebaut, **nein** = kommt nach `entscheidungen.md`.

## A. Zur Entscheidung

| Nr. | Was sich ändert | Nutzen | Aufwand | Empfehlung | Status |
|---|---|---|---|---|---|
| **Daten** | | | | | |
| 9 | Mehrere Sicherungen statt nur der letzten (G3) | gross, aber selten | mittel | Später | offen |
| **Feinschliff** | | | | | |
| 10 | Schnellerer Start (O5); zuerst auf dem Handy messen | klein | klein | Später | offen |
| 11 | Programmpakete aktualisieren (O6) | klein | klein | Später | offen |
| 12 | Kurze Bewegung beim Monatswechsel (O7, Geschmack) | klein | klein | Nein | offen |
| **Oberfläche (UI-Audit 27.12.2026)** | | | | | |
| 13 | Dunkelmodus: Knöpfe, Auswahl und Kopfzeile sichtbar machen (UI1, UI11) | gross | klein | Ja | gewählt |
| 14 | Tipp-Feedback auf allen Knöpfen und Zeilen (UI2) | gross | klein | Ja | gewählt |
| 15 | Geöffneter Tag ganz sichtbar, Zeitfelder nur bei «Arbeit», Pfeil zum Schliessen (UI3) | gross | klein | Ja | gewählt |
| 16 | Kurze Einblendungen für Dialog, Kurzmeldung, Klappblöcke, Tabwechsel (UI4) | mittel | klein | Ja | gewählt |
| 17 | Dialog: rot gefüllte gefährliche Aktion, gleich breite Knöpfe, Griff (UI5) | mittel | klein | Ja | gewählt |
| 18 | Folgewoche ab Freitag offen, «Nächste Einsätze» seltener und wie die Tageszeilen (UI6) | mittel | klein | Ja | gewählt |
| 19 | Summenlinien: höchstens eine dicke Linie pro Block (UI7) | klein | klein | Ja | gewählt |
| 20 | Abrechnung prüfen: keine Silbentrennung, Platzhalter «–», «Zeitkonto» mit Vorzeichen, im Vormonat offen, in künftigen Monaten weg (UI8) | mittel | klein | Ja | gewählt |
| 21 | Daten als Listenzeilen, Import und Export im Dialog (UI9) | mittel | mittel | Ja | gewählt |
| 22 | Parameterfelder im App-Zahlenformat und bündig (UI10) | klein | klein | Ja | gewählt |
| 23 | Kleinkram: leere Wochen «–», «10.: 0.00» weg, Kacheltitel Jahr, Tabellenkopf, Farbvorschau, Anmeldeseite mit Icon (UI12–UI16) | klein | klein | Später | gewählt |

Punkte 1 bis 8 sind am 26.12.2026 gebaut worden. Punkte 13 bis 23 sind am 27.12.2026 gewählt, Umsetzung nach `docs/brief-ui.md`. Punkt 9 wurde am 23.12.2026 schon einmal abgelehnt (G3).

## B. Zu erledigen, keine Entscheidung nötig

- [ ] **Vor dem 1. Januar:** Lohnparameter 2027 in der App prüfen (N2, Yannic).
- [ ] Quellensteuer Januar 2027 mit der ersten Abrechnung 2027 abgleichen (N2).
- [ ] Samstag-Feiertag 26.12.2026 mit dem Monatsjournal Dezember vergleichen (R3).
- [ ] Zuschläge 75 % (erste 6 Sonn-/Feiertage) und 35 % bar (bis 24 Nächte) prüfen, sobald eine Abrechnung sie zeigt (F5). Die Parameter `grenzeNaechte` und `grenzeSonntage` werden heute nicht gerechnet.
- [ ] Repo wieder auf privat stellen, sobald die Optimierung abgeschlossen ist (Yannic).

## C. Zurückgestellt

- Test-App neben der echten App, ID `ch.payday.app.debug`: nur nützlich, wenn ihr Änderungen vor dem Update ausprobieren wollt.
