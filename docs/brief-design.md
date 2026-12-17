# Implementation Brief: Design-Feinschliff nach Audit Dezember 2026

Kommando: `[BRIEF]` (Phase 2). Es wird kein App-Code geändert.
Grundlage: `docs/audit-design-2026-12.md` (Befunde L1–L10), Entscheide vom 16.12.2026 in `docs/entscheidungen.md` (L1 ↧ in die rechte Spalte, L3 Kartentitel als Text, L7 Felder neutral), `docs/backlog.md`, `docs/ui-standards.md`, Code auf `main` (Commit `cd2f813`).

Wie beim ersten Brief (`docs/brief-umbau.md`) gilt die Übersetzung der Compose-Vorlage auf die Web-App: Tokens = CSS-Variablen in `src/style.css` und Paletten `THEMES` in `src/main.js`, Komponenten = JavaScript-Funktionen, die HTML liefern.

Legende: **Fakt** = im Code belegt (Datei:Zeile, Stand `cd2f813`). `[ASSUMPTION]` = Annahme. `[VERIFY IN CODE]` = beim Bau-Schritt zuerst prüfen. `[OFFEN n]` = Punkt aus Abschnitt 6, am 16.12.2026 nach Empfehlung entschieden. Zahlen in Skizzen sind **erfunden**.

**Rahmen für alle Schritte:** Keine Änderung an Datenmodell, Firestore oder Rechenregeln. Keine neuen Hinweistexte, keine neuen Felder, keine neue Dependency. Kein neues Navigationsziel.

---

## 1. Leitplanken

### 1.1 Betroffene Dateien

| Datei | Was ändert sich |
|---|---|
| `src/style.css` | Tokens, Tageszeile, Kartentitel, Felder, Schriftgrössen, Tabelle Abgleich |
| `src/main.js` | Tageszeile (`updateMonat()`), Karte Arbeitszeit, Abgleich-Markup, Einstellungen (`renderParam()` ab `:735`), `THEMES` (Gelb raus) |
| `src/rechnen.js` | eine neue reine Funktion `kontoBis()` (Schritt 3) |
| `index.html` | Reihenfolge der Karten in den Einstellungen (Schritt 9), `class="dark"` an zwei `h2` |
| `test/rechnen.test.js` | Test für `kontoBis()` |

### 1.2 Zustand und Datenfluss
Unverändert (siehe `docs/brief-umbau.md` 1.2). Alle Schritte ändern nur, **wie** `updateMonat()` und die `render*()`-Funktionen schreiben, nicht wann.

### 1.3 Zahlen, Farben, Erreichbarkeit
- Beträge und Stunden weiter mit `tabular-nums` und Format `5'294.05` (`chf()`, `std()`, `sgn()`).
- Farbsemantik nach diesem Brief (ersetzt die Mehrfachbelegung von Orange, L5):

| Farbe | Bedeutung | Wo |
|---|---|---|
| Rot `--bad` | Fehler oder Abweichung: «Prüfen», «Unvollständig», Differenz im Abgleich | Text, Balken links, Wochenkopf «n prüfen» |
| Orange `--warn` | nur «offen» (Tag bis heute ohne Eintrag) | Balken links, Wochenkopf «n offen», Erfassungsstand, Sync-Punkt |
| Grün `--ok` | stimmt mit Abrechnung | ✓ im Abgleich |
| Akzent `--accent` | Zuschlag in CHF in der Tageszeile | wie heute |
| Gedämpft `--muted` | Feiertag-Badge, Sonntag in «Nächste Einsätze» | neu, statt Orange |

  Farbe nie allein: «Prüfen», «Ende fehlt», «offen», ✓ oder Vorzeichen stehen immer als Text daneben.
- Touch-Ziele bleiben 48 px (`--touch`). Kein Schritt darf ein Feld oder einen Knopf kleiner machen.

---

## 2. Design-Tokens

### 2.1 Schrift (L8): 5 Stufen

Fakt: heute 14 `font-size`-Werte in `src/style.css`. Ziel:

| Token | Wert | Verwendung |
|---|---|---|
| `--t1` | 12px | Details, Kachel-Notiz, Badge, Tabellenkopf, Wochenzähler |
| `--t2` | 13.5px | Datum in der Tageszeile, Stunden in der Tageszeile, Wochenkopf, Jahrestabelle, Rechenzeile `.p/.s` |
| `--t3` | 15px | Fliesstext, Kartentitel, Rechenzeilen, Knöpfe |
| `--t4` | 16px | Eingabefelder (verhindert Zoom), Kopfzeile |
| `--t5` | 22px | Kachelwert, Titel Anmeldung |

- Die alten Tokens `--fs-xs … --fs-xl` zeigen in Schritt 1 auf die neuen Stufen **nicht** um (wäre sichtbar). Sie werden in Schritt 8 ersetzt und dann entfernt.
- Erlaubte Ausnahmen (bleiben als feste Werte): Pfeile ‹ › in der Kopfzeile (22/26 px), ✕ im Sheet (24 px). Es sind Symbole, keine Schrift.
- Abweichung `docs/ui-standards.md`: keine. Kleinste Schrift 12 px (heute 10.5 px).

### 2.2 Kartentitel (L3)

```css
--titel-farbe: var(--text);
--titel-fs: var(--t3);          /* 15px, fett, normale Schreibweise */
```
Kein Hintergrund, keine Grossbuchstaben, kein Buchstabenabstand. Abstand zum Inhalt `--sp-3` oben, 0 unten (der `.body` hat schon `--sp-3`).

### 2.3 Eingabefelder (L7)

```css
--feld-bg: var(--surface);
--feld-line: var(--line);
--feld-fokus: var(--accent);    /* 2px Rand bei :focus-visible */
```
- `--input` und `--inputline` entfallen in `:root`, in beiden Dark-Blöcken und in allen 12 Paletten von `THEMES` (`src/main.js:15–33`). Das ist nur Code, kein gespeicherter Wert. Fakt: `UI.theme` speichert nur den Namen der Farbwelt (`src/main.js:79`, `uiSave()` `:44`), die Farben kommen bei jedem Start aus `THEMES`.
- Fehlerzustand bleibt: `.bad` = roter Rand und rote Schrift.

---

## 3. Screen-Spezifikationen

### 3.1 Monat – Tageszeile (L1, L5, L6)

Ziel: eine Zeile pro Tag, auch bei leeren Tagen, bei 360 px ohne Umbruch.

```
360 px, offene Woche (erfundene Werte)
┌──────────────────────────────────────────┐
│ 14.12 [06:00][--:--][Arbeit]  Unvollst.  │ rot, Balken rot
│ Mo                             Ende fehlt│
│ 15.12 [--:--][--:--][Arbeit] [↧ 14:00–  ]│ ↧ in der rechten Spalte, 48 px hoch
│ Di                           [  22:30   ]│ (zwei Zeilen Text im Knopf, siehe unten)
│ 16.12 [14:00][22:30][Arbeit]    8.00 h   │
│ Mi                             + 12.40   │ Zuschlag, Akzent
│ 17.12 [--:--][--:--][Frei  ]       Frei  │
│ 25.12 [--:--][--:--][Arbeit]   Weihn…    │ Badge gedämpft in der Tag-Zeile darunter (wie heute)
└──────────────────────────────────────────┘
```

**Masse bei ≤ 430 px** (Fakt heute: Zeitfeld 60 px, Art 80 px, Datum 46 px, Lücke 6 px, `src/style.css` `@media (max-width:430px)`):
- Zeitfeld 56 px, Art 72 px, Datum 46 px, Lücken 6 px, Innenabstand 9 px.
- Rechte Spalte bei 360 px: 360 − 24 (Rand `.wrap`) − 2 (Kartenrand) − 18 − 46 − 56 − 56 − 72 − 4 × 6 = **62 px** `[VERIFY IN CODE]` mit Screenshot.
- 62 px reichen nicht für «↧ 14:00–22:30» in einer Zeile. Darum zeigt der ↧-Knopf **zwei Zeilen**: oben «↧ 14:00», unten «22:30», je `--t1` 12 px, Knopf 48 px hoch, Breite = rechte Spalte (min. 56 px). Ab 430 px eine Zeile «↧ 14:00–22:30» in `--t2`.
- `aria-label` bleibt «Schicht 14:00 bis 22:30 übernehmen».

**Inhalt der rechten Spalte** (`updateMonat()`, `src/main.js:409–452`):

| Zustand | Heute | Neu |
|---|---|---|
| Schicht vollständig | Stunden fett 11.5 px, N/Ab/Na 10.5 px, Zuschlag | Stunden fett `--t2`, darunter Zuschlag `+ 12.40` in `--t1` Akzent. **Ohne** N/Ab/Na-Aufteilung `[OFFEN 2]` |
| Sonntag/Feiertag | «x So/FT» | Stunden + Zuschlag wie oben |
| Unvollständig | `warnc` orange | `neg` rot, Text «Unvollständig» / «Ende fehlt» bzw. «Beginn fehlt» |
| Endzeit zu früh | rot «Prüfen» | unverändert |
| Leer, mit Vorschlag | ↧ in eigener Zeile (`.out.vs`) | ↧ in der rechten Spalte, Klasse `.vs` und CSS-Regel `.day .out.vs{flex:0 0 100%…}` entfallen |
| Leer, ohne Vorschlag (gesperrt, historisch) | leer | leer |
| Frei / Ferien / Krank / Unbez. | unverändert | unverändert, Schriftgrössen nach 2.1 |

- Feiertag-Badge `.badge.ft`: Rand und Text `--muted`, nicht fett. Sonntag in «Nächste Einsätze» (`src/main.js:588`, Klasse `warnc`): ohne Farbklasse.
- Wochenkopf: «n prüfen» rot (heute schon, `.ws i.e`), «n offen» orange (heute schon). Keine Änderung.

**Edge Cases**
- Dunkelmodus: gestrichelter Rand des ↧-Knopfs `--line` ist im Dunkeln schwach. Neu `--muted` als Randfarbe, in allen Farbwelten prüfen.
- Querformat und ≥ 760 px: `.day .out` bleibt in einer Reihe (`@media (min-width:760px)`), ↧ einzeilig.
- Grosse Systemschrift (130 %): Knopftext darf nicht abgeschnitten werden, `white-space:normal` im zweizeiligen Modus. Rest von L9 erst in Schritt 10.
- Fokus: Tap auf ↧ füllt Beginn und Ende wie heute (Handler `button[data-c]`, `src/main.js:307`).

### 3.2 Monat – Karte Arbeitszeit (L2)

Fakt: Die Kachel zeigt im laufenden, unvollständigen Monat `saldoBis()` mit Notiz «bis heute» (`saldoKachel()`, `src/rechnen.js:316–324`). Die Karte zeigt immer `M.saldo` als «Zeitsaldo Monat» und `zeitkonto()` inkl. Soll des ganzen Monats (`src/main.js:531–538`).

Neu, nur wenn `saldoKachel(...).notiz === 'bis heute'`:

```
Arbeitszeit
Sollstunden                 162.80     ← unverändert (ganzer Monat)
Ist-Stunden                  96.00
Zeitgutschrift Nacht         +1.20
─────────────────────────────────────
Zeitsaldo bis heute          −6.72     ← gleicher Wert wie die Kachel
Zeitkonto bis heute         +32.80     ← Konto Ende Vormonat + Saldo bis heute
```

In allen anderen Fällen (vergangener, vollständiger oder künftiger Monat) bleibt die Karte wie heute.

- Neue reine Funktion in `src/rechnen.js`:
  ```js
  /** Zeitkonto bis und mit heute im laufenden Monat: Konto Ende Vormonat + Saldo bis heute. */
  export function kontoBis(jahr, mi, bisIso){
    return zeitkonto(jahr, mi) - monatsDaten(jahr, mi).saldo + saldoBis(jahr, mi, bisIso);
  }
  ```
  Keine Änderung an `zeitkonto()`, `saldoBis()` oder den Rechenregeln.
- **Abgleich bleibt beim ganzen Monat:** `abgleich()` vergleicht `konto` weiter mit `zeitkonto()`, weil die Abrechnung den ganzen Monat zeigt.
- `[OFFEN 1]`: entschieden 16.12.2026 für Variante «bis heute» (oben).

### 3.3 Monat – Abrechnung prüfen (L4)

Fakt heute: `label.f` für Abs.Entsch. plus 7 `.row` mit «App: …» klein unter dem Namen, Feld 104 px, Differenz unter dem Feld (`src/main.js:221–237`, `:540–555`).

Neu: eine Tabelle, eine Zeile pro Posten.

```
360 px
┌ Abrechnung prüfen ─────────────────────┐
│ Posten          App   Abrechnung       │  Kopf --t1 muted
│ Abs.Entsch.      –    [  120.00 ]      │  (Eingabe ohne App-Wert, wie heute)
│ Abendstunden  12.50   [   12.50 ]  ✓   │  ✓ grün
│ Nachtstunden   8.00   [    7.50 ] −0.50│  rot, mit Vorzeichen
│ Sonntagsstd.   0.00   [         ]      │  leer: keine Markierung
│ Bruttolohn  3'612.40  [3'612.40 ]  ✓   │
│ …                                      │
└────────────────────────────────────────┘
```

- Markup: `<table class="abr">` mit `<th scope="row">` für den Posten, Spalten App (rechtsbündig, `--t2`), Feld (88 px breit, 48 px hoch, `--t4`), Status (min. 44 px, rechtsbündig).
- Bei 360 px reicht die Breite nicht für «Sonntagsstunden» in voller Länge `[ASSUMPTION]`. Lösung: Text darf in der ersten Spalte umbrechen (`hyphens:auto`), keine Abkürzung im Code.
- Status: leer (kein Wert), `✓` mit Klasse `pos`, oder `+0.50` / `−0.50` mit Klasse `neg`. Formatierung wie heute (`fmt()`, Minus U+2212).
- IDs `ac-*` und `ad-*`, `data-abr`, `#fent` und `inputmode` bleiben, damit `updateMonat()` und die Speicherlogik unverändert weiterlaufen. Nur das Markup und CSS ändern sich.
- Einklappen (`klapp('abr', …)`, `ABR_ZU`) unverändert.
- Edge Cases: historischer Monat und vor Anstellungsbeginn zeigen «–» in der App-Spalte (wie heute); lange Beträge `99'999.95` passen in 88 px bei 16 px `[VERIFY IN CODE]` mit Screenshot.

### 3.4 Ganze App – Kartentitel (L3, entschieden)

- `.card > h2`: Titel als Text nach 2.2. `.card > h2.dark` verliert seine Wirkung; die Klasse `dark` wird aus `src/main.js` und `index.html` entfernt.
- **Lohnparameter-Kopf mit Jahrwahl** (`src/main.js:738–740`): `.card > h2 .yearpick{color:var(--on-navy)}` wird zu `color:var(--text)`, die Pfeile bleiben 48 × 48 px. Negative Ränder `margin:-14px -10px -14px 0` an den neuen Innenabstand anpassen.
- Farbe bleibt nur in: Kopfzeile (`header.top`), Navigation, `.btn`, `.seg button.on`.
- `--mid` wird danach nur noch vom Badge-Standard (`.badge`, `src/style.css:226`) gebraucht. Die Variable bleibt in `THEMES`.

### 3.5 Ganze App – Eingabefelder (L7, entschieden)

- Eine Regel für alle Felder: `input[type=…], select{background:var(--feld-bg);border:1px solid var(--feld-line)}`.
- `input.inp` verliert den eigenen Hintergrund; die Klasse bleibt als Haken für `.bad` und Breiten.
- Fokus sichtbar: `:focus-visible{outline:2px solid var(--feld-fokus);outline-offset:1px}`.
- Textarea Export (`#io`) hat schon den neutralen Stil (inline), keine Änderung.

### 3.6 Einstellungen (L10)

Heute (Fakt, `index.html:23–37`, `src/main.js:735–811`): Darstellung, Konto, Lohnparameter, Daten.

```
Neu
Lohnparameter  ‹ 2026 ›
  Änderungen gelten ab 2026.
  › Lohn und Pensum  …
Daten
  [ Daten exportieren          ]   volle Breite, 48 px, je eine Zeile
  [ Daten importieren          ]
  [ Datei wählen               ]
  [ Sicherung zurückholen      ]   deaktiviert: --muted Text + Rand, nicht nur opacity
  [ Parameter 2026 zurücksetzen]   nur wenn eigene Werte
  Letzte Sicherung   15.12. 21:04
  [ Jahr 2026 leeren           ]   rot, abgesetzt (wie heute)
Darstellung
Konto
```

- Reihenfolge der Karten: Lohnparameter, Daten, Darstellung, Konto `[OFFEN 3]`. Umsetzung: `#einst-param` in `index.html` vor die Karte Darstellung verschieben. Keine Änderung an Ereignissen.
- Zeile «Eigene Werte 2026» (`src/main.js:743–744`) entfällt `[OFFEN 3]`. Die Information steckt schon im Knopf «Parameter 2026 zurücksetzen», der nur bei eigenen Werten erscheint.
- `.actions` in der Karte Daten: `flex-direction:column`, Knöpfe `width:100%`, Text links.

### 3.7 Grosse Systemschrift (L9)

Erst nach einem Test auf dem Handy mit grösster Systemschrift. Vorgesehen: Wochenkopf blendet das Datum «14.–20.12.» unter einer Containerbreite aus, Zähler «1 prüfen» bleibt. Kein Schritt vor diesem Test.

---

## 4. Funktionen und State-Verträge

| Funktion | Datei | Änderung |
|---|---|---|
| `kontoBis(jahr, mi, bisIso)` | `src/rechnen.js` | neu (3.2), reine Funktion, Test mit erfundenen Werten |
| `updateMonat()` | `src/main.js` | rechte Spalte nach 3.1, Karte Arbeitszeit nach 3.2, Status-Spalte nach 3.3 |
| `renderMonat()` | `src/main.js` | Abgleich-Markup nach 3.3, `h2` ohne `dark` |
| `renderNaechste()` | `src/main.js` | Sonntag ohne `warnc` |
| `renderJahr()`, Ferien | `src/main.js` | `h2` ohne `dark` |
| `renderParam()` (Lohnparameter, Daten) | `src/main.js`, `index.html` | 3.4, 3.6 |
| `THEMES`, `applyTheme()` | `src/main.js` | Schlüssel `input`, `inputline` entfernen (3.5) |

Signatur des Vorschlags (`vorschlagSchicht`, `src/tage.js`) und das Speichern (`saveTag`) ändern sich nicht.

---

## 5. Umsetzungspaket

Reihenfolge nach Nutzen pro Aufwand, wie im Audit (Abschnitt 4). Jeder Schritt ist ein PR mit Release.

| # | Schritt | Befund | Entscheid nötig? |
|---|---|---|---|
| 1 | Tokens einführen | L3, L7, L8 | nein |
| 2 | ↧ in die rechte Spalte | L1 | entschieden |
| 3 | Ein Zeitsaldo im laufenden Monat | L2 | entschieden (a) |
| 4 | Tageszeile: Farben und Schrift | L5, L6 | entschieden (a) |
| 5 | Abrechnung prüfen als Tabelle | L4 | nein (Audit-Lösung) |
| 6 | Kartentitel als Text | L3 | entschieden |
| 7 | Eingabefelder neutral | L7 | entschieden |
| 8 | Schriftgrössen auf 5 Stufen | L8 | nein |
| 9 | Einstellungen aufräumen | L10 | entschieden (a) |
| 10 | Grosse Systemschrift | L9 | übersprungen (17.12.2026) |

### Schritt 1 – Tokens einführen
- **Ziel:** Tokens aus Abschnitt 2 (`--t1`–`--t5`, `--titel-*`, `--feld-*`) in `:root` von `src/style.css`, noch nirgends verwendet. Keine sichtbare Änderung.
- **Dateien:** `src/style.css`.
- **Akzeptanz:** Screenshot Monat/Jahr/Einstellungen hell und dunkel vorher = nachher. Build grün.
- **Risiko:** keins. Kein Datenmodell.

### Schritt 2 – ↧ in die rechte Spalte (L1)
- **Ziel:** 3.1, Zeile «Leer, mit Vorschlag». Dazu Zeitfeld 56 px und Art 72 px bei ≤ 430 px, damit die Spalte Platz hat.
- **Dateien:** `src/main.js` (`updateMonat()`, Klasse `vs` entfernen), `src/style.css` (`.day .out.vs`, `.copy` zweizeilig, Masse ≤ 430 px).
- **Akzeptanz:** Leerer Arbeitstag bei 360 und 393 px eine Zeile hoch (ca. 64 px statt 115 px). Offene Woche mit 7 Tagen passt bei 393 × 851 auf einen Bildschirm ohne Kacheln. Tap auf ↧ füllt beide Zeiten, Fokus wie heute. «Arbeit» und «Unbez.» passen in 72 px. Test `test/vorschlag.test.js` bleibt grün.
- **Risiko:** Überlauf bei 360 px. Prüfen mit Screenshot 360 × 740.

### Schritt 3 – Ein Zeitsaldo im laufenden Monat (L2)
- **Ziel:** 3.2 nach `[OFFEN 1]`.
- **Dateien:** `src/rechnen.js` (`kontoBis`), `test/rechnen.test.js`, `src/main.js` (Karte Arbeitszeit).
- **Akzeptanz:** Im laufenden Monat zeigen Kachel und Karte denselben Zeitsaldo. Vergangene Monate unverändert (Vergleich mit Werten vor dem PR, erfundene Testdaten). Abgleich «Zeitsaldo» unverändert. Test: `kontoBis` = Konto Ende Vormonat + `saldoBis`, auch im Januar (Vormonat im Vorjahr).
- **Risiko:** Keine Rechenregel betroffen. Nur Anzeige.

### Schritt 4 – Tageszeile: Farben und Schrift (L5, L6)
- **Ziel:** 3.1 (Farbtabelle 1.3, Inhalte, Badge neutral, Mindestschrift 12/13.5 px).
- **Dateien:** `src/main.js` (`updateMonat()`, `renderNaechste()`), `src/style.css` (`.day .out`, `.badge.ft`, ≤ 430 px).
- **Akzeptanz:** Kein Text in der Tageszeile unter 12 px. «Unvollständig» rot. Orange nur noch bei «offen» und Sync-Punkt (`grep -n "warnc\|--warn"`). Feiertag gedämpft. Zeile bei 360 px ohne Überlauf.
- **Risiko:** gering. Keine Daten.

### Schritt 5 – Abrechnung prüfen als Tabelle (L4)
- **Ziel:** 3.3.
- **Dateien:** `src/main.js` (Markup Abgleich, Status in `updateMonat()`), `src/style.css` (`table.abr`).
- **Akzeptanz:** Höhe des geöffneten Blocks bei 360 px um mindestens ein Drittel kleiner (heute über 700 px). ✓ grün bei Gleichheit, Differenz rot mit Vorzeichen. «12.60-» wird weiter verstanden (`test/betrag.test.js` grün). Eingaben bleiben nach Neuaufbau erhalten.
- **Risiko:** gering. `A[mk]` und Speichern unverändert, nur Markup.

### Schritt 6 – Kartentitel als Text (L3)
- **Ziel:** 3.4.
- **Dateien:** `src/style.css`, `src/main.js`, `index.html`.
- **Akzeptanz:** Keine farbigen Balken mehr in Monat, Jahr, Einstellungen, in allen 6 Farbwelten hell und dunkel. Jahrwahl in Lohnparameter lesbar und 48 px. Kartentitel 15 px fett.
- **Risiko:** gering. Farbschema (entschieden).

### Schritt 7 – Eingabefelder neutral (L7)
- **Ziel:** 3.5.
- **Dateien:** `src/style.css`, `src/main.js` (`THEMES`).
- **Akzeptanz:** Kein gelbes Feld mehr (Parameter, Abgleich, Abs.Entsch.). Fokus sichtbar. `.bad` weiter rot. Farbwahl auf dem Handy bleibt nach dem Update erhalten.
- **Risiko:** keins für Daten: `UI.theme` speichert nur den Namen der Farbwelt (siehe 2.3).

### Schritt 8 – Schriftgrössen auf 5 Stufen (L8)
- **Ziel:** Alle `font-size` in `src/style.css` und Inline-Stile in `src/main.js` auf `--t1`–`--t5` (Ausnahmen 2.1). Alte `--fs-*` entfernen.
- **Akzeptanz:** `grep -o "font-size:[^;}]*" src/style.css | sort -u` zeigt nur die Tokens und die 3 Ausnahmen. Screenshots ohne Bruch bei 360, 393 px und Querformat.
- **Risiko:** gering, aber viele Stellen. Darum eigener PR nach 4 und 6.

### Schritt 9 – Einstellungen aufräumen (L10)
- **Ziel:** 3.6 nach `[OFFEN 3]`.
- **Dateien:** `index.html`, `src/main.js`, `src/style.css`.
- **Akzeptanz:** Reihenfolge wie entschieden. Daten-Knöpfe je eine Zeile, 48 px. Alle Knöpfe funktionieren wie vorher (Export, Import, Datei, Sicherung, Zurücksetzen, Jahr leeren mit Sheet).
- **Risiko:** Navigation innerhalb des Screens ändert sich. Darum Entscheid nötig.

### Schritt 10 – Grosse Systemschrift (L9)
- **Übersprungen am 17.12.2026:** grosse Systemschrift wird nicht genutzt. Der Brief ist damit abgeschlossen.
- Erst nach Test auf dem Handy (Einstellungen › Anzeige › Schriftgrösse maximal). Dann eigener `[FIX]`.

### Nicht in diesem Brief
- Prüfung 75 %/35 % für Sonntage und Nächte (F5) und Debug-Build `ch.payday.app.debug`: bleiben im Backlog, eigene Schritte.

### Prüf-Checkliste für jeden PR
- [ ] Hell und dunkel, Standard und eine zweite Farbwelt
- [ ] 360 × 740, 393 × 851, Querformat 851 × 393
- [ ] Beträge und Stunden rechtsbündig, `tabular-nums`, Format `5'294.05`
- [ ] Farbe nie allein (Text oder Vorzeichen daneben)
- [ ] Touch-Ziele ≥ 48 px, nichts kleiner als vorher
- [ ] Keine neuen Hinweistexte, keine neuen Felder
- [ ] `npm test` grün, Build in Actions grün
- [ ] Update über die Vorgängerversion: Monate, Zeitkonto und Farbwahl unverändert

---

## 6. Entscheide (16.12.2026: alle nach Empfehlung a)

1. **Zeitsaldo im laufenden Monat (Schritt 3, L2):**
   a) Karte zeigt «Zeitsaldo bis heute» und «Zeitkonto bis heute», gleich wie die Kachel (**Empfehlung**, **entschieden 16.12.2026**).
   b) Zeile «Zeitsaldo Monat» im laufenden Monat weglassen, Zeitkonto wie heute.
2. **Details in der Tageszeile (Schritt 4, L6):**
   a) Nur Stunden und Zuschlag in CHF, die Aufteilung N/Ab/Na entfällt (steht in der Lohnberechnung) (**Empfehlung**, **entschieden 16.12.2026**).
   b) Aufteilung behalten, nur grösser (dann wird die Zeile bei 360 px zweizeilig).
3. **Einstellungen (Schritt 9, L10):**
   a) Reihenfolge Lohnparameter, Daten, Darstellung, Konto; Zeile «Eigene Werte» weg (**Empfehlung**, **entschieden 16.12.2026**).
   b) Reihenfolge wie heute, nur Daten-Knöpfe als Liste und «Eigene Werte» weg.
