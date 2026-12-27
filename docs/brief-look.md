# Implementation Brief: Look «Warm & persönlich» (Richtung B)

Kommando: `[BRIEF]` (Phase 2), kein App-Code. Grundlage: `docs/audit-2026-12-look.md`, Entscheide vom 27.12.2026, Code auf `main` (`99e4e2f`).
Entwürfe mit erfundenen Werten: Projektdateien `coop-android/audit-look/`, Bilder 3 bis 7. Bild 1 und 2 sind überholt (bunte Schichten, Balken im Jahr).

**Rahmen:** Keine Änderung an Datenmodell, Firestore oder Rechenregeln, darum keine Migration. Navigation bleibt. Keine neuen Hinweistexte, keine neue npm-Abhängigkeit. Touch-Ziele mindestens 48 px, auch wo die Pille kleiner aussieht.

## 1. Tokens

Eine Palette statt sechs. `THEMES` in `src/main.js` schrumpft auf hell und dunkel.

| Rolle | Hell | Dunkel |
|---|---|---|
| `--bg` | `#f7f4ef` | `#17140f` |
| `--surface` | `#ffffff` | `#221e18` |
| `--surface2` (Felder, ruhige Knöpfe) | `#f3eee7` | `#312b23` |
| `--line` (nur Feldrand) | `#e7e1d8` | `#4a4237` |
| `--muted` | `#6f6a62` | `#a59d91` |
| `--text` | wie heute | `#f1ebe2` |
| `--navy`, `--accent`, `--ok`, `--warn`, `--bad` | wie heute | wie heute |
| Netto-Kachel | Verlauf `#2c4f7c` nach `#3b6c9e` | `#2b4f74` nach `#3b6c9e` |

- Schrift: Nunito, variable Schriftdatei (rund 42 KB, Lizenz OFL) in `src/fonts/`, Lizenztext daneben. Zahlen weiterhin `tabular-nums`; beim Bau prüfen, dass Beträge untereinander fluchten.
- Rundung Karten 22 px, Felder 14 px, Knöpfe rund. Karten mit weichem Schatten statt Rand.
- Kontrast beim Bau messen: Text 4.5 : 1, hell und dunkel, auch auf der Netto-Kachel.

## 2. Seiten

**Alle:** Kein blauer Balken oben, Titel gross auf der Fläche. Statusleiste in `--bg` (`applyTheme()`); Farbe der Statusleisten-Symbole auf dem Handy `[VERIFY IN CODE]`. Aktiver Menüpunkt mit Pille. Trennlinien fallen weg.

**Monat, Tagesliste (B1):**
- Eingetragene Schicht: gefüllte Pille, für alle Schichten dieselbe Farbe. Frei, Ferien usw.: ruhiger Text ohne Pille.
- Leerer Tag: gestrichelte Pille «+ 13:30–22:00» (Vorschlag aus `letzteSchicht()`, unverändert), daneben «Frei», rechts Pfeil ›. Der Pfeil ↧ und der Knopf ⋯ entfallen. Ohne Vorschlag: «+ Eintragen» öffnet die Auswahl.
- «Offen» als Punkt beim Datum plus Text «1 offen» in der Woche. «Fehler» behält roten Text. Für Vorlesehilfen steht «offen» im `aria-label`.

**Auswahl für den Tag (neu, Fenster von unten):**

```
Dienstag, 22. Dezember        8.00 h
[13:30–22:00]   [06:00–14:30]
[15:00–23:30]   [Andere Zeit]
[Frei] [Ferien] [Krank] [Unbez.]
```

- Öffnet beim Tippen auf einen Tag, auch auf eingetragene Tage; der heutige Wert ist markiert. Ersetzt das Aufklappen in der Liste.
- Bis zu 3 Schichten: die häufigsten der letzten 8 Wochen, bei Gleichstand die jüngste. Der Vorschlag der Zeile steht zuerst. Neue reine Funktion in `src/tage.js`, mit Tests. Weniger als 3 Schichten: weniger Kacheln.
- Ein Tipp trägt ein, schliesst das Fenster und zeigt «Rückgängig» wie heute (`tagSetzen()`).
- «Andere Zeit» zeigt die beiden vorhandenen Felder Beginn und Ende mit heutigem Verhalten (`felderVerbinden()`). Beide leeren löscht den Eintrag, wie heute.
- Der Zuschlag, der heute im offenen Tag steht, erscheint neben den Stunden.
- Zurück-Taste und Tippen daneben schliessen (`zurueckZiel()`, `dialog()`; `dialog()` setzt heute immer einen Knopf unten voraus). Tastatur darf die Felder nicht verdecken.
- Im Nur-Lesen-Modus öffnet nichts.

**Monat, unterer Teil:** Lohnberechnung, Arbeitszeit und Abrechnung mit kleinem Symbol vor dem Titel, Auf-/Zu-Pfeil rechts. Nettolohn und Zeitkonto als getönte Zeile statt Doppellinie. Grün und Rot in «Abrechnung prüfen» bleiben, mit Text.

**Jahr:** Gleicher Stil. Die Balken unter dem Netto aus dem Audit entfallen: Die Monatslöhne liegen so nahe beieinander, dass die Balken nichts zeigen.

**Einstellungen:** Symbol pro Gruppe. Unter «Darstellung» bleibt nur System / Hell / Dunkel; die sechs Farbwelten und «Auf Standard zurücksetzen» entfallen. Ein auf dem Handy gespeichertes `UI.theme` wird ignoriert.

**Eingabefelder:** leicht getönt mit feinem Rand. Bleiben neutral (Entscheid L7).

**Anmeldung und Dialoge:** ohne Kasten, grösseres Icon, runde Knöpfe.

## 3. Schritte

| Schritt | Inhalt | Dateien | Fertig, wenn |
|---|---|---|---|
| 1 | Schrift, eine Palette, Farbwelten weg, Kopf, Karten, Kacheln, Navigation | `style.css`, `main.js`, `index.html`, `src/fonts/` | Hell/Dunkel stimmen, Kontrast gemessen, vorher gewählte Farbwelt stört nicht |
| 2 | Zeilen ohne Linien, getönte Summen, Symbole, Felder, Knöpfe, Anmeldung, Dialoge | `style.css`, `main.js`, `index.html` | alle Beträge unverändert, 360 px ohne Überlauf |
| 3 | Tagesliste mit Pillen, ↧ und ⋯ ersetzt | `main.js`, `style.css` | ein Tipp trägt ein, Rückgängig geht |
| 4 | Auswahl für den Tag | `main.js`, `tage.js`, `index.html`, `style.css`, Test | Eintragen, Ändern, Löschen, Zurück-Taste und Tastatur geprüft |

Schritt 3 öffnet über › bis Schritt 4 noch das heutige Aufklappen. Risiko für Daten: keines in 1 bis 3; in 4 bleibt der Schreibweg `tagSetzen()` gleich.

Prüfung pro Schritt: hell und dunkel, 320, 360 und 390 px, Querformat, leerer Monat, Feiertag, Nur-Lesen, Update über die Vorgängerversion.
