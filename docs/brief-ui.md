# Implementation Brief: UI-Umbau nach Audit vom 27.12.2026

Kommando: `[BRIEF]` (Phase 2). Es wird kein App-Code geändert.
Grundlage: `docs/audit-2026-12-ui.md` (Befunde UI1–UI16), Entscheide vom 27.12.2026 in `docs/entscheidungen.md`, `docs/ui-standards.md`, Code auf `main` (Commit `06c94e4`).

Wie bei den früheren Briefs gilt die Übersetzung der Compose-Vorlage auf die Web-App: Tokens = CSS-Variablen in `src/style.css` und Paletten `THEMES` in `src/main.js`, Komponenten = JavaScript-Funktionen, die HTML liefern.

Legende: **Fakt** = im Code belegt (Datei:Zeile, Stand `06c94e4`). `[ASSUMPTION]` = Annahme. `[VERIFY IN CODE]` = beim Bau-Schritt zuerst prüfen. Zahlen in Skizzen sind **erfunden**.

**Rahmen für alle Schritte:** Keine Änderung an Datenmodell, Firestore oder Rechenregeln, darum keine Migration. Keine neuen Hinweistexte, keine neuen Eingabefelder, keine neue Dependency, kein neues Navigationsziel.

---

## 1. Leitplanken

### 1.1 Betroffene Dateien

| Datei | Was ändert sich |
|---|---|
| `src/style.css` | Tokens, Knöpfe, gedrückter Zustand, Übergänge, Dialog, Summenlinien, Tabellen, Daten-Liste |
| `src/main.js` | `bestaetigen()` (Dialog mit Inhalt), `tagOeffnen()`, `tagZeichnen()`, `renderMonat()` (Wochen offen, Abrechnung), `renderNaechste()`, `updateMonat()` (leere Wochen), `kachelNetto()`, `renderJahr()`, `renderParam()` (Felder, Daten), `renderDarstellung()`, `snackbar()` |
| `src/parameter.js` | `leseParameter()` liest auch `4'500.00` (Schritt 11) |
| `index.html` | Dialog bekommt Platz für Inhalt (Schritt 10), Anmeldeseite mit Icon (Schritt 12) |
| `test/parameter.test.js` | Tests für Apostroph und Komma in `leseParameter()` |
| neu `src/wochen.js` + `test/wochen.test.js` | reine Funktion, welche Wochen standardmässig offen sind (Schritt 7) |

### 1.2 Zustand und Datenfluss
Unverändert. Die Schritte ändern, **wie** gezeichnet wird, nicht wann. Ausnahme: Schritt 7 und 8 ändern den **Standard**-Zustand von Wochen und «Abrechnung prüfen». Von Hand auf- oder zugeklappte Blöcke bleiben wie heute gemerkt (`ANSICHT.wochen`, `OFFENE_KLAPP`, `ABR_ZU`).

### 1.3 Zahlen, Farben, Erreichbarkeit
- Beträge und Stunden bleiben bei `tabular-nums`, Format `5'294.05`.
- Farbsemantik bleibt (Brief Design 1.3). Neu: Im Dunkelmodus ist die Füllfarbe von Hauptknopf und Auswahl `--accent`, nicht `--navy`.
- Touch-Ziele bleiben 48 px. Kein Schritt macht ein Ziel kleiner.
- Kontrast: Text und Knopfflächen mindestens 4.5 : 1 bzw. 3 : 1 gegen ihre Umgebung, in allen sechs Farbwelten, hell und dunkel. Prüfung mit einem kleinen Skript beim Bau (nicht im Repo).

---

## 2. Design-Tokens (neu)

In `src/style.css`, Block «Design-Tokens». Schritt 1 führt sie ein, ohne sie zu benutzen.

| Token | Hell | Dunkel | Zweck |
|---|---|---|---|
| `--fuell` | `var(--navy)` | `var(--accent)` | Fläche von Hauptknopf, gewähltem Segment, gewählter Art |
| `--fuell-on` | `#fff` | `var(--bg)` | Schrift darauf |
| `--kopf-bg` | `var(--navy)` | `var(--surface)` | Kopfzeile |
| `--kopf-linie` | `transparent` | `var(--line)` | Linie unter der Kopfzeile |
| `--druck` | `color-mix(in srgb, var(--text) 8%, transparent)` | gleich | Tönung beim Antippen |
| `--snack-akt` | `color-mix(in srgb, var(--accent) 55%, #fff)` | `var(--mid)` | «Rückgängig» |
| `--gefahr-bg` / `--gefahr-on` | `var(--bad)` / `#fff` | `var(--bad)` / `var(--bg)` | gefährliche Aktion im Dialog |
| `--dauer-s` / `--dauer-m` | `120ms` / `200ms` | gleich | Übergänge |
| `--kurve` | `cubic-bezier(.2,0,0,1)` | gleich | Übergänge |

`@media (prefers-reduced-motion: reduce)` setzt `--dauer-s` und `--dauer-m` auf `0ms`.

`[VERIFY IN CODE]` `applyTheme()` (`src/main.js`) setzt `--navy` usw. als Inline-Stil auf `:root`. Die abgeleiteten Tokens müssen deshalb unter `:root[data-theme="dark"]` stehen, nicht im `@media (prefers-color-scheme: dark)`-Block.

---

## 3. Bausteine

### 3.1 Knöpfe (UI1, UI2, UI5)

| Sorte | Klasse | Aussehen |
|---|---|---|
| Haupt | `.btn` | Fläche `--fuell`, Schrift `--fuell-on` |
| Neben | `.btn.ghost` | Umriss `--line`, Schrift `--text` |
| Gefahr im Dialog | `.sheet .btn.danger` | Fläche `--gefahr-bg`, Schrift `--gefahr-on` |
| Gefahr in Liste | `#rst` | rote Textzeile (siehe 3.4) |

Alle antippbaren Flächen (`button`, `summary`, `.zeile`, `tr[data-m]`, `.th`): `-webkit-tap-highlight-color: transparent`, bei `:active` Hintergrund `--druck`, Knöpfe mit Fläche zusätzlich `filter: brightness(.92)`, `transition: background-color var(--dauer-s)`.

### 3.2 Dialog (UI4, UI5, UI9)

```
┌──────────────────────────────┐
│            ────              │  Griff 36 × 4 px
│ Jahr 2026 leeren             │  16 px fett, keine Linie
│ Alle Einträge für 2026 …     │
│ [ Abbrechen ] [  Leeren  ]   │  je halbe Breite, 48 px
└──────────────────────────────┘
```

- `bestaetigen(titel, text, okLabel, gefaehrlich)` bleibt gleich aufrufbar.
- Neu `dialog({titel, inhalt, knoepfe})` für Import und Export (Schritt 10): `inhalt` ist ein DOM-Element, `knoepfe` eine Liste `{label, art, fn}`. `bestaetigen()` nutzt intern `dialog()`.
- Öffnen: Hintergrund `opacity 0→1` in `--dauer-s`, Kachel `translateY(100%)→0` in `--dauer-m`. Schliessen umgekehrt, `hidden` erst nach `transitionend` (Fallback-Timer 250 ms).
- Zurück-Taste schliesst wie heute (`zurueckZiel()` unverändert).

### 3.3 Kurzmeldung (UI4, UI11)
- Einblenden: `opacity 0→1`, `translateY(8px)→0` in `--dauer-m`. Ausblenden in `--dauer-s`.
- «Rückgängig» in `--snack-akt`.
- Beim Monats- und Tabwechsel bleibt sie stehen (heute auch so).

### 3.4 Listenzeile (UI9, UI14)
Ein Baustein `.lz` für Daten-Aktionen: 48 px, Text links 15 px normal, Pfeil rechts wie bei `table.yr.mon .pf`. Trennlinie wie bei `.liste details.klapp`. «Jahr leeren» als letzte Zeile in `--bad`, ohne Pfeil.

### 3.5 Klappblöcke und Tabwechsel (UI4)
- Inhalt von `details.klapp` und `details.wk` blendet beim Öffnen in `--dauer-s` ein (`@keyframes einblenden { from { opacity: 0 } }` auf `details[open] > :not(summary)`). Keine Höhenanimation.
- Tabwechsel in `zeigeTab()`: neue Sektion bekommt kurz die Klasse `.ein` mit derselben Einblendung.
- Monatswechsel: keine Bewegung (Backlog 12).

### 3.6 Summenzeilen (UI7)
In `.rows`: `.row.sum` hat die dicke Linie nur, wenn die Zeile davor **keine** Summe ist und sie nicht die erste Zeile ist. CSS:
```
.rows > .row.sum:first-child > *,
.row.sum + .row.sum > * { border-top: 0; margin-top: 0; padding-top: 6px }
```
`[VERIFY IN CODE]` In «Ferien» (`ferienHtml()`) ist «Rest» die einzige Summe und steht nach «Bezogen»: bleibt mit Linie, die Linie wird aber 1 px (`--line`), weil es kein Endergebnis einer Rechnung ist.

---

## 4. Seiten

### 4.1 Monat

**Offener Tag (UI3)**
```
│ So 27.12.                         ˄ │  Kopf antippbar, Pfeil rechts
│ [ Arbeit ][ Frei ][Ferien][Krank][Unbez.] │
```
- Zeitfelder (`.zeiten`) nur bei Art «Arbeit», sonst `hidden`.
- Nach dem Öffnen und nach jedem Wechsel der Art: Zeile so scrollen, dass ihr unterer Rand 8 px über der Navigationsleiste liegt (gleiche Rechnung wie `heuteZeigen()`). Bei offener Tastatur zusätzlich `visualViewport` berücksichtigen. `[ASSUMPTION]` Capacitor verkleinert die WebView bei offener Tastatur nicht; das prüft Schritt 6 auf dem Handy.

**Wochen standardmässig offen (Entscheid 3)**
Neue reine Funktion `offeneWochen(wochen, heuteIso)` in `src/wochen.js`:
- Laufender Monat: Woche mit heute; ab Freitag zusätzlich die Folgewoche, soweit sie in diesem Monat liegt.
- Andere Monate: keine.
- Von Hand gemerkte Wochen (`ANSICHT.wochen[mk]`) gehen vor.
Test: Mo–Do nur eine Woche, Fr/Sa/So zwei, letzte Woche des Monats nur eine, Februar mit 4 Wochen.

**Nächste Einsätze (UI6)**
- Bleibt nur, wenn die nächste Schicht nicht in einer offenen Woche steht (Logik heute schon so).
- Zeile im Aufbau der Tageszeile: `Di 29.12.  13:30–22:00 ......... 8.00 h`.

**Leere Wochen und Kachel (UI12, UI13)**
- Woche ohne Stunden: «–» statt «0.00 h».
- Kachel Netto: Unterzeile ohne «10.: …», wenn `restNetto` 0 ist.

**Abrechnung prüfen (UI8, Entscheid 3)**
- `table.abr tbody th`: `hyphens: manual`. Beschriftung «Abs.Entsch. Ferien». Platzhalter überall «–». Zeile «Zeitsaldo» heisst «Zeitkonto», App-Wert mit `sgn()`.
- Offen, wenn: Abweichung (heute) **oder** Vormonat von heute und noch kein Wert in `A[mk]` und `S.ferienEntsch[mk]`.
- Künftiger Monat (nach dem laufenden): Block fehlt.
- Von Hand zugeklappt (`ABR_ZU`) geht weiter vor.

### 4.2 Jahr (UI14)
- Kacheltitel: «Netto bis Dez.» bzw. «Netto 2026», wenn alle 12 Monate gezählt sind.
- `table.yr thead th`: kein grauer Hintergrund, nur `--t1` in `--muted`.
- Monatszeilen in `--t3`.

### 4.3 Einstellungen
**Parameterfelder (UI10)**
- `type="text" inputmode="decimal"`. Anzeige: Beträge mit `chf()` (`4'500.00`, `22'680.00`), Prozent mit 2 Stellen, Stunden (`pause`, `wochenstunden`) mit 2 Stellen, ganze Zahlen (`lohnzahlungen`, `dreizehnterMonat`, `ferienTage`) ohne Stellen.
- `leseParameter()` entfernt vorher `'`, `’` und Leerzeichen und liest `,` als `.`. Tests dazu.
- Ergebniszeilen unter den Feldern rechts bündig mit den Feldern (Abstand = Breite der Einheit).

**Daten (UI9)**
```
│ Daten exportieren                 › │
│ Daten importieren                 › │
│ Sicherung zurückholen             › │
│ Parameter 2026 zurücksetzen       › │  (nur wenn vorhanden)
│ Letzte Sicherung   20.12.2026, 09:12 │
│ Jahr 2026 leeren                    │  rot
```
- «Exportieren» öffnet den Dialog mit dem Textfeld (markiert) und «Schliessen».
- «Importieren» öffnet den Dialog mit leerem Textfeld, «Datei wählen» und «Importieren». Danach die heutige Bestätigung mit den Zahlen. Die Import-Logik selbst (Sicherung, Schreiben, `abrechnungsMonate()`) bleibt Zeile für Zeile gleich.
- Das Textfeld unter der Liste und der versteckte Knopf «Datei wählen» fallen weg.

**Darstellung (UI15)**
Vorschau: drei Felder Kopfzeile (`navy`), Akzent, Fläche, jedes mit 1 px Rand `--edge`, auf `bg`.

### 4.4 Anmeldung (UI16)
Icon (`docs/icon.svg` als `src/icon.svg`, über Vite eingebunden, 72 px, Radius 16 px) über «Pesito», Zeile «Anmelden» weg, alles zentriert ausser den Feldbeschriftungen.

### 4.5 Kopfzeile und Dunkelmodus (UI1)
- `header.top` Fläche `--kopf-bg`, unten `1px solid var(--kopf-linie)`. `theme-color` (Statusleiste) folgt `--kopf-bg`.
- `.seg button.on`, `.day .arten button[aria-pressed=true]`, `.btn` nutzen `--fuell` / `--fuell-on`.

---

## 5. Zustände und Randfälle

| Fall | Erwartung |
|---|---|
| Nur-Lesen (`CANWRITE` false) | gedrückter Zustand nur auf Navigation, Wochen, Klappblöcken; Tage nicht antippbar wie heute |
| Animationen aus (Android-Einstellung) | alles ohne Bewegung, Dialog trotzdem sofort bedienbar |
| Dialog offen + Zurück-Taste | schliesst ohne Aktion |
| Zwei Dialoge kurz nacheinander (Import → Bestätigung) | der erste schliesst, bevor der zweite öffnet; kein doppelter Hintergrund |
| Sehr lange Beträge (`99'999.95`) in Parameterfeldern | passt in 112 px Feldbreite bei 360 px Bildschirm |
| Monat mit nur 4 Wochen, Woche über den Monatswechsel | Folgewoche nur, wenn im Monat |
| Quer (Querformat) | Dialog maximal 520 px breit, wie heute |

---

## 6. Umsetzungspaket

Jeder Schritt = ein PR. Bilder «Heute / Neu» zu jedem Schritt in den Projektdateien.

| Schritt | Inhalt | Befunde | Dateien | Akzeptanz |
|---|---|---|---|---|
| 1 | Tokens aus Abschnitt 2 einführen, noch nicht benutzt | – | `style.css` | Screenshots aller Seiten pixelgleich |
| 2 | Dunkelmodus: Knöpfe, Auswahl, Kopfzeile, «Rückgängig» | UI1, UI11 | `style.css`, `main.js` (`applyTheme`) | Kontrast ≥ 3 : 1 für Knopfflächen in allen 6 Farbwelten dunkel; hell unverändert |
| 3 | Tipp-Feedback | UI2 | `style.css` | Jede antippbare Fläche zeigt beim Drücken Tönung; kein blaues Android-Rechteck |
| 4 | Übergänge: Dialog, Kurzmeldung, Klappblöcke, Tabwechsel | UI4 | `style.css`, `main.js` (`bestaetigen`, `snackbar`, `zeigeTab`) | Mit «Animationen entfernen» keine Bewegung; Zurück-Taste schliesst Dialog |
| 5 | Dialog-Aussehen und `dialog()` | UI5 | `style.css`, `main.js`, `index.html` | Gefährliche Aktion rot gefüllt; alle bestehenden Bestätigungen funktionieren gleich |
| 6 | Offener Tag: Felder nur bei Arbeit, Pfeil, Scrollen | UI3 | `main.js` (`tagZeichnen`, `tagOeffnen`, `tagKlick`), `style.css` | Ganze Zeile über der Leiste, auch für den letzten Tag des Monats |
| 7 | Wochen-Standard, Nächste Einsätze, leere Wochen, Kachel Netto | UI6, UI12, UI13 | neu `src/wochen.js`, `test/wochen.test.js`, `main.js` | Tests grün; Fr–So Folgewoche offen |
| 8 | Abrechnung prüfen | UI8 | `main.js` (`renderMonat`, `abgleich`), `style.css` | Kein Wort getrennt bei 360 px; Vormonat offen ohne Werte; künftiger Monat ohne Block |
| 9 | Summenlinien und Jahr | UI7, UI14 | `style.css`, `main.js` (`renderJahr`, `ferienHtml`) | Pro Block höchstens eine dicke Linie |
| 10 | Daten als Liste, Import und Export im Dialog | UI9 | `main.js` (`renderParam`), `style.css` | Import, Export, Zurückholen, Leeren wie vorher (gleiche Sicherungen, gleiche Meldungen) |
| 11 | Parameterfelder im App-Format, Farbvorschau | UI10, UI15 | `main.js` (`fld`, `renderParam`, `renderDarstellung`), `parameter.js`, `test/parameter.test.js` | `4'500.00` wird gespeichert wie `4500`; Tests grün |
| 12 | Anmeldeseite mit Icon | UI16 | `index.html`, `style.css`, `src/icon.svg` | Icon scharf hell und dunkel |

**Review-Checkliste pro Schritt:** hell und dunkel, 360 px und 393 px breit, Querformat, Nur-Lesen, Zahlen bündig, keine neuen Hinweistexte, `npm test` grün, Build grün.

**Risiken:** Kein Schritt berührt Daten oder Rechnung. Schritt 10 fasst die Import-Oberfläche an: die Import-Logik wird nur verschoben, nicht geändert, und vor dem PR mit einem Export → Import auf dem Mock geprüft.
