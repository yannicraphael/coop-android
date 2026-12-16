# Implementation Brief: Umbau Payday nach Audit Dezember 2026

Kommando: `[BRIEF]` (Phase 2). Es wird kein App-Code geändert.
Grundlage: `docs/audit-2026-12.md` (alle Empfehlungen aus Abschnitt 5 am 16.12.2026 angenommen), `docs/entscheidungen.md`, `docs/backlog.md`, `docs/ui-standards.md`, Code auf `main` (Commit `fa06cc9`).

**Übersetzung der Vorlage:** Die Vorlage verlangt Kotlin/Compose. Payday bleibt eine Web-App (Entscheid 16.12.2026). Daraus folgt:

| Vorlage (Compose) | Payday (Web) |
|---|---|
| `ColorScheme`, `Typography`, `Dp`-Tokens | CSS-Variablen in `src/style.css` (`:root`) und die Paletten `THEMES` in `src/main.js` |
| Composable | JavaScript-Funktion, die einen HTML-String liefert (wie heute `kpi()`, `row()`) |
| `StateFlow` / UI-State | Modulvariablen `S`, `E`, `A` (Daten) plus neues Objekt `ANSICHT` (nur lokal) |
| `ModalBottomSheet` | vorhandenes `.sheet` in `index.html` |
| `NavigationBar` | neue `<nav class="bnav">` unten, fixiert |
| `48.dp` | `48px` (CSS-Pixel entsprechen auf Android dp) |

Legende: **Fakt** = im Code belegt (Datei:Zeile, Stand `fa06cc9`). `[ASSUMPTION]` = Annahme. `[VERIFY IN CODE]` = beim Bau-Schritt zuerst prüfen. Zahlen in Skizzen sind **erfunden**.

---

## 1. Leitplanken

### 1.1 Dateistruktur (Ziel nach allen Schritten)

```
index.html            Gerüst: Kopfzeile, 3 Sektionen, Navigationsleiste, Sheet, Snackbar, Login
src/
  main.js             Start, Darstellung, Rendering, Ereignisse, Sync
  rechnen.js          Rechenkern (neu, Schritt 2): Feiertage, Soll, Zuschläge, Abzüge, Monat, Jahr
  firebase.js         Firebase-Hülle (+ Schreiben pro Tag, Schritt 4)
  style.css           Tokens + Komponenten
test/
  rechnen.test.js     Vitest, nur erfundene Werte (neu, Schritt 2)
```

- `main.js` bleibt eine Datei. Nur der Rechenkern wird ausgelagert, weil nur er Tests braucht. Weitere Aufteilung bringt zwei Nutzern keinen Vorteil.
- **Fakt:** Heute hängen Rechenfunktionen an den Modulvariablen `S`, `E`, `P` (`src/main.js:231–266`, Rechenkern ab `:273`). `rechnen.js` erhält darum einen eigenen Zustand mit einer Ladefunktion (siehe Abschnitt 4.1), damit die Funktionen ohne Umbau wandern können.

### 1.2 Zustand und Datenfluss

Ein Weg, immer in derselben Richtung:

```
Eingabe ─▶ E/S/A ändern ─▶ save*() (lokal + Firestore) ─▶ updateMonat()/render*()
Firestore-Snapshot ─▶ E/S/A ersetzen ─▶ refresh() ─▶ render*()
```

- **Daten (gemeinsam, Firestore):** `S` (Parameter), `E` (Tage), `A` (Abrechnung). Unverändert.
- **Ansicht (nur dieses Handy, neu):**
  ```js
  /** @typedef {{tab:'monat'|'jahr'|'einst', monat:number, jahr:number, jahrTab:number, offeneWochen:Set<number>}} Ansicht */
  const ANSICHT = { tab:'monat', monat: heute.getMonth(), jahr: heute.getFullYear(),
                    jahrTab: heute.getFullYear(), offeneWochen: new Set() };
  ```
  Ersetzt `curMonth` und `ansichtJahr` (`src/main.js:234–242`). `ANSICHT` wird **nicht** gespeichert: Beim Start gilt immer heute (A1). `S.jahr` bleibt als Feld bestehen (Datenmodell), wird aber nur noch aus `ANSICHT` gesetzt wie heute über `jahrAnsicht()`.
- `refresh()` (`src/main.js:1439`) baut nicht neu auf, solange ein Eingabefeld im Monat den Fokus hat (Fakt, bleibt so). Neu: offene Wochen und Scrollposition kommen aus `ANSICHT` (F2).

### 1.3 Fokus und Tastatur

- Zeitfelder: `type="text" inputmode="numeric" maxlength="5"` wie heute, `autoFormat()` bleibt.
- Beginn vollständig (5 Zeichen, gültig) ▶ Fokus springt ins Ende-Feld derselben Zeile.
- Ende vollständig und gültig ▶ `blur()`, Tastatur schliesst.
- Ungültige Zeit ▶ Feld rot (`.bad`, gibt es schon), kein Sprung.
- Abgleich-Felder: `type="text" inputmode="decimal"`; `12.60-` und `-12.60` gelten beide als negativ (C4).
- Enter im Zeitfeld = nächstes Feld bzw. schliessen.

### 1.4 Zahlen, Farben, Erreichbarkeit

- **Beträge:** `chf()` (`src/main.js:155`) bleibt einzige Formatierung, `5'294.05`. Kacheln mit kleinem `CHF` davor (`kpi()`), Listen ohne `CHF`. **Abweichung von `docs/ui-standards.md`:** dort «CHF» überall verlangt; bewusst nur in Kacheln (Audit D6).
- **Stunden:** `std()`, `sgn()` für Salden. Abzüge mit Minuszeichen.
- Alle Zahlen: `font-variant-numeric: tabular-nums; white-space: nowrap`.
- **Farbe nie allein:** grün `--ok` nur «stimmt mit Abrechnung» (mit ✓ oder Text), rot `--bad` nur Abweichung/Fehler (mit Vorzeichen oder Text), orange `--warn` nur «offen/unvollständig» (mit Text). Zeitsaldo **neutral** in `--text` mit Vorzeichen (E1). `--cool` wird danach nicht mehr verwendet, bleibt aber in den Paletten (kein Eingriff ins Farbschema).
- **Touch:** jedes Bedienelement mindestens 48 × 48 px (Token `--touch`).
- **Daumenzone:** Navigation unten. Monatswechsel in der fixierten Kopfzeile plus Wischen links/rechts. Häufigste Aktion (Zeit erfassen) liegt in der Liste, kein FAB.
- **Aufgeräumt:** keine neuen Hinweistexte, keine neuen Eingabefelder. Neue Elemente nur: Navigationsleiste, Snackbar, Sync-Symbol (nur bei Problem).

---

## 2. Design-System-Tokens (CSS)

### 2.1 Farben

Die Farbrollen existieren schon und werden **nicht verändert** (Farbschema = Rückfrage-Pflicht):
`--navy --mid --accent --bg --surface --surface2 --text --muted --line --input --inputline --ok --warn --bad --cool --rule --edge` (`src/style.css:1–30`, gesetzt durch `applyTheme()` aus `THEMES`, `src/main.js:6–48`).

Neu sind nur abgeleitete Rollen, damit Komponenten keine Rohfarben verwenden:

```css
:root{
  --on-navy:#fff;                    /* Text auf --navy (heute hart #fff in .btn, nav.tabs) */
  --nav-bg:var(--surface);           /* Navigationsleiste */
  --nav-on:var(--navy);              /* aktives Ziel, hell */
  --snack-bg:var(--text);            /* Snackbar: invertiert */
  --snack-on:var(--surface);
}
:root[data-theme="dark"]{ --nav-on:var(--accent); }
```

### 2.2 Typografie

```css
:root{
  --fs-xs:11px;    /* Kachel-Label, Badges */
  --fs-s:12.5px;   /* Nebenwerte, Wochen-Infos */
  --fs-m:14px;     /* Standardtext, Eingaben */
  --fs-l:16px;     /* Kopfzeile Monat, Kartentitel */
  --fs-xl:22px;    /* Kachelwert */
  --fw-b:650;
}
.num{font-variant-numeric:tabular-nums;white-space:nowrap}
```
Eingabefelder mindestens `16px`, sonst zoomt Android-WebView beim Fokus `[VERIFY ON DEVICE]` (heute `14px`, `src/style.css:171`).

### 2.3 Abstände, Formen, Höhen (4-px-Raster)

```css
:root{
  --sp-1:4px; --sp-2:8px; --sp-3:12px; --sp-4:16px; --sp-6:24px;
  --touch:48px;
  --radius:14px;  /* besteht */  --radius-s:9px;  /* Knöpfe, Felder */
  --kopf-h:56px;  /* fixierte Kopfzeile */
  --nav-h:64px;   /* Navigationsleiste ohne Safe-Area */
  --z-kopf:20; --z-nav:30; --z-snack:40; --z-sheet:50;
}
```
`.wrap` erhält unten `padding-bottom: calc(var(--nav-h) + env(safe-area-inset-bottom) + var(--sp-4))`, damit die Leiste nichts verdeckt.

### 2.4 Komponenten-Richtlinien

| Komponente | Regel |
|---|---|
| Karte `.card` | wie heute; Kopf (`h2`) bleibt farbig (D5 nur nach Rückfrage) |
| Kachel `.kpi` | Label `--fs-xs` gross, Wert `--fs-xl`, Unterzeile `--fs-s` `--muted`, max. 2 Kacheln pro Zeile |
| Knopf `.btn` | `min-height:var(--touch)`, `--radius-s`; gefährlich: `.btn.danger` (Text `--bad`, Rahmen `--bad`) |
| Eingabe `input.t`, `input.inp`, `select` | `min-height:var(--touch)`, `font-size:16px` |
| Einklappblock | `<details class="klapp">`, Kopf 48 px wie `details.wk` |
| Sheet | vorhandenes `.sheet`; nur noch für Bestätigungen (ersetzt `confirm()`), Darstellung wandert in Einstellungen |
| Navigationsleiste | 3 Ziele, Icon + Text, aktives Ziel `--nav-on` + fett (nicht nur Farbe) |
| Snackbar | unten über der Leiste, 1 Zeile, 4 s, optional 1 Aktion |

---

## 3. Screen-Spezifikationen

### 3.0 Rahmen (alle Screens)

```
┌──────────────────────────────────┐
│ Kopfzeile (je Screen, fixiert)   │ 56 px
├──────────────────────────────────┤
│                                  │
│ Inhalt (scrollt)                 │
│                                  │
│          ┌──────────────────┐    │
│          │ Snackbar         │    │ nur bei Meldung
├──────────┴──────────────────┴────┤
│  ▣ Monat     ▤ Jahr     ⚙ Einst. │ 64 px + Safe-Area
└──────────────────────────────────┘
```

- Header «Payday» mit Untertitel, Jahrauswahl und Darstellungs-Knopf entfällt (B3, B4). `index.html:10–23` und `nav.tabs` `:25–30` werden ersetzt.
- Tab «Ferien» entfällt, `#tab-ferien` wird zu einem Block in «Jahr».
- `#tab-param` heisst neu `#tab-einst`.
- Sync-Symbol (●, `--warn`) erscheint rechts in der Kopfzeile **nur**, solange `PENDING.size > 0` und der letzte Schreibversuch fehlschlug. Tap darauf zeigt die Snackbar «Nicht synchronisiert – lokal gesichert».

### 3.1 Monat

**Ziel:** Schicht in 1 Tap + 8 Ziffern erfassen; sehen, was am 25. und am 10. kommt.

```
┌──────────────────────────────────┐
│  ‹      Dezember 2026       › ●  │ fixiert
├──────────────────────────────────┤
│ NETTO              ZEITSALDO     │
│ CHF 3'456.70       −2.15 h       │
│ 25.: 3'400.00 · 10.: 56.70       │
│                    bis heute     │
├──────────────────────────────────┤
│ 18 von 31 Tagen erfasst · 2 offen│
│ › KW 49   1.–7.12.       37.00 h │
│ ⌄ KW 50   8.–14.12. 2 offen 22 h │
│  Mo 8.  [06:00][13:00] [Arbeit ▾]│ 48 px
│         6.50 h  Ab 0.50   + 2.45 │
│  Di 9.  [--:--][--:--] [Arbeit ▾]│
│         [ ↧ 14:00–22:30        ] │ 48 px, häufigste Di-Schicht
│ › KW 51 …                        │
├──────────────────────────────────┤
│ Nächste Einsätze (max. 3)        │ nur wenn nicht in offener Woche
├──────────────────────────────────┤
│ Lohnberechnung                   │
│ Arbeitszeit                      │
│ › Abrechnung prüfen              │ zu; Abs.Entsch. + 7 Abgleichfelder
└──────────────────────────────────┘
```

**Interaktionen und Tap-Budget**

| Aktion | Taps |
|---|---|
| Schicht neu | Tap Beginn + 4 Ziffern + 4 Ziffern = **1 Tap** |
| Wiederkehrende Schicht | Tap auf ↧-Knopf = **1 Tap** |
| Ferien/Krank/Frei | Tap Auswahl + Tap Typ = 2 Taps |
| Monat wechseln | Tap ‹ › oder Wischen |
| Abrechnung erfassen | Tap «Abrechnung prüfen» + Felder |

- ‹ › laufen über den Jahreswechsel (Fakt seit PR 3, `src/main.js:633–641`). Grenze unten: `S.minJahr` Januar; ‹ dort deaktiviert (nicht ausgeblendet).
- Tap auf «Dezember 2026» öffnet keine Auswahl mehr (`<select id="msel">` entfällt); [ASSUMPTION] Wischen + Pfeile genügen, weil fast nur der aktuelle und der Vormonat gebraucht werden.
- Wischen: horizontale Bewegung > 60 px und mehr horizontal als vertikal, nicht wenn ein Feld Fokus hat, nicht über `.scrollx`.
- **↧-Knopf:** zeigt die häufigste vollständige Schicht (`v`–`b`) desselben Wochentags in den letzten 8 Wochen; bei Gleichstand die jüngste; ohne Treffer die letzte Schicht darüber (heutiges Verhalten, `src/main.js:762`, `:805–809`). Nur an leeren Arbeitstagen, nicht bei `gesperrt`.

**Kachel Netto:** Wert `M.netto`; Unterzeile `25.: chf(M.vorNetto) · 10.: chf(M.restNetto)` (Felder existieren, `monatsDaten`). Bei `M.leer`/`M.historisch`: «–», keine Unterzeile. Brutto nur noch in der Lohnberechnung.

**Kachel Zeitsaldo:**

| Monat | Wert | Unterzeile |
|---|---|---|
| vergangen | `M.saldo` | Monatsende |
| laufend, alle Tage erfasst (`vollstaendig()`) | `M.saldo` | Monatsende |
| laufend, nicht alle erfasst | `saldoBis(jahr, mi, heute)` | bis heute |
| zukünftig | `M.saldo` falls Einträge, sonst «–» | Plan |

Farbe neutral, Vorzeichen immer (E1).

**Zustände**

| Zustand | Darstellung |
|---|---|
| Laden | keiner nötig: lokale Daten sofort (Fakt, `localLoad()`) |
| Leer (0 Einträge) | Wochen geschlossen ausser aktuelle, Zeile «0 von 31 Tagen erfasst» (besteht) |
| Vor Anstellung (`M.leer`) | Kacheln «–», Felder gesperrt, Lohnberechnung «Kein Arbeitsverhältnis» (besteht) |
| Historisch (`M.historisch`) | Felder gesperrt, Werte aus `historie` |
| Nur Lesen | Felder gesperrt, Snackbar einmal «Nur Lesezugriff» (ersetzt Banner, A7) |
| Fehler beim Speichern | Sync-Symbol + Snackbar, Daten bleiben lokal |

**Edge Cases**
- Langer Feiertagsname: Badge bricht in eigene Zeile (besteht, `.day .tag`).
- Grosse Beträge (`99'999.95`): Kachelwert darf nicht umbrechen; bei < 360 px Breite Schrift `--fs-l`.
- Grosse Systemschrift: Tageszeile bricht `.out` unter die Felder; Felder selbst nie umbrechen `[VERIFY ON DEVICE]`.
- Querformat: Inhalt max. 980 px (besteht), Leiste bleibt unten.
- Fremde Änderung während Eingabe: kein Neuaufbau (besteht), danach offene Wochen beibehalten.

### 3.2 Jahr

```
┌──────────────────────────────────┐
│  ‹          2026            ›    │ fixiert, eigenes Jahr (ANSICHT.jahrTab)
├──────────────────────────────────┤
│ NETTO inkl. Dez     ZEITKONTO    │
│ CHF 18'765.40       −4.30 h      │
│                     Ende Nov     │
├──────────────────────────────────┤
│ Monate: Monat | Brutto | Netto | Saldo │
├──────────────────────────────────┤
│ Ferien: Anspruch · Bezogen · Rest│ 3 Zeilen + Balken
│ Bezug nach Monat (Tabelle)       │
├──────────────────────────────────┤
│ Jahreswerte – Hochrechnung       │
└──────────────────────────────────┘
```

- Inhalt von `renderJahr()` (`src/main.js:947`) und `renderFerien()` (`:1002`) zusammengeführt; Ferien-Kacheln werden zu `row()`-Zeilen in einer Karte (weniger Kacheln, gleiche Information).
- Label «bis heute» wird «inkl. {Monat}» (F1), Rechenweg unverändert.
- Brutto-Kachel entfällt (Brutto steht in der Tabelle).
- Zeitsaldo-Farben neutral (E1).
- Jahrwechsel hier ändert **nicht** den Monat-Screen (`ANSICHT.jahrTab` getrennt von `ANSICHT.jahr`) `[ASSUMPTION]`: weniger überraschend als die heutige Kopplung.
- Zustände: Zukunftsjahr ohne Einträge → Tabelle mit «–» (besteht); Jahr vor `minJahr` nicht wählbar.
- Edge: Tabelle in `.scrollx` (besteht), erste Spalte fixiert.

### 3.3 Einstellungen

```
┌──────────────────────────────────┐
│ Einstellungen                    │ fixiert
├──────────────────────────────────┤
│ Darstellung                      │
│  [System][Hell][Dunkel]          │
│  ○ ○ ○ ○ ○ ○  Farbwelt           │
├──────────────────────────────────┤
│ Konto   name@beispiel.ch [Abmelden]│
├──────────────────────────────────┤
│ Lohnparameter  ‹ 2026 ›          │
│  › Lohn und Pensum               │ eingeklappt
│  › Zuschläge                     │
│  › Sozialversicherungen          │
│  › Pensionskasse                 │
│  › Ferien                        │
├──────────────────────────────────┤
│ Daten                            │
│  [Export] [Import] [Sicherung zurückholen] │
│  [Jahr leeren] (rot, zuunterst)  │
└──────────────────────────────────┘
```

- Darstellung und Konto kommen aus dem Sheet (`index.html:39–58`) hierher; gleiche IDs `#modus`, `#themes`, `#themereset`, `#konto`, `#logout`, damit `initDarstellung()` weiterläuft `[VERIFY IN CODE]`.
- Parametergruppen sind `<details class="klapp">`, alle zu. Feldlogik `fld()` und Speichern (`src/main.js:1039`, `:1112–1129`) unverändert.
- **Vor jeder Parameteränderung** `sichern('vor Parameteränderung')`, höchstens einmal pro 10 Minuten, damit die Sicherung nicht von jedem Feld überschrieben wird (F3).
- Bestätigungen (Import, Zurückholen, Jahr leeren) im Sheet statt `confirm()`.
- Export: siehe Schritt 11 (offene Frage Dependency).
- Zustände: Nur Lesen → Parameter gesperrt; keine Sicherung → «Sicherung zurückholen» deaktiviert.

### 3.4 Anmeldung

Unverändert (`index.html:61–74`). Nur: Felder 48 px, `font-size:16px`.

---

## 4. Funktionen und State-Verträge

### 4.1 `src/rechnen.js` (Schritt 2)

Verschiebt ohne Verhaltensänderung: `TARIF`, `steuersatz`, `qstPflichtig`, `ostern`, `addDays`, `feiertage`, `kw`, `hhmm`, `r2`, `r5`, `paramsFuer`, `aktiviere`, alle Funktionen von `sollstundenWoche` bis `jahresDaten` (`src/main.js:95–149`, `179–186`, `256–533`) `[VERIFY IN CODE]` vollständige Liste anhand der Verweise.

```js
/** Daten setzen, mit denen gerechnet wird. Vor jeder Berechnung aufrufen. */
export function laden(S, E) {}
/** @returns {MonatsDaten} */
export function monatsDaten(jahr, mi, bisIso = null) {}
/** Zeitsaldo vom 1. bis und mit bisIso; Soll nur für diese Tage. */
export function saldoBis(jahr, mi, bisIso) {}
export function jahresDaten(jahr) {}
export function zeitkonto(jahr, mi) {}
export function vollstaendig(jahr, mi) {}
export function tagDaten(ds, ftMap) {}
export function feiertage(jahr) {}
export function aktiviere(jahr) {}   // liefert P
```

- `bisIso = null` heisst: Verhalten exakt wie heute. Tests prüfen das gegen gespeicherte Erwartungswerte aus erfundenen Daten.
- `main.js` ruft `laden(S, E)` überall dort auf, wo heute `aktiviere(S.jahr)` steht (Beginn von `renderMonat`, `updateMonat`, `renderJahr`, `renderParam`) und nach jeder Zuweisung an `S`/`E`.
- **Tests (Vitest, neue devDependency):** Feiertage 2026/2027 (Ostern, Auffahrt, Pfingstmontag), Soll eines Monats (Werktage × 7.40 h, Feiertag Mo–Sa gutgeschrieben), Nacht-Zeitgutschrift pro Schicht auf ganze Minuten (15 → 2, 45 → 5, 60 → 6 Min), Abendzuschlag nur bei Ende nach 21:30, 13. Monatslohn im November, Vorauszahlung + Rest = Netto, `saldoBis` am Monatsletzten = `saldo`. Nur erfundener Lohn (z. B. Vollzeit 5'000.00, Pensum 80 %).
- `build.yml` erhält vor dem Build `npx vitest run` `[VERIFY IN CODE]` Schrittfolge.

### 4.2 Oberfläche (`src/main.js`)

```js
/** Kachel. Bestehend, Signatur bleibt. */
function kpi(label, value, note, cls) {}
/** Kachel Netto mit Auszahlungen. */
function kachelNetto(M) {}            // -> kpi('Netto', 'CHF '+chf(M.netto), `25.: …· 10.: …`)
/** Kachel Zeitsaldo nach Tabelle 3.1. */
function kachelSaldo(M, heuteIso) {}
/** Zeile mit Text, Satz, Herleitung, Betrag. Bestehend. */
function row(l, v, s, cls, sum, p) {}
/** Einklappbarer Block; offen-Zustand in ANSICHT gemerkt. */
function klapp(id, titel, innerHtml, offen = false) {}
/** Navigationsleiste setzen und Sektion zeigen. */
function zeigeTab(tab /* 'monat'|'jahr'|'einst' */) {}
/** Kurzmeldung über der Leiste. */
function snackbar(text, aktion /* {label, fn} | undefined */) {}
/** Bestätigung im Sheet; ersetzt confirm(). */
function bestaetigen(titel, text, okLabel, gefaehrlich = false) {} // -> Promise<boolean>
/** Häufigste Schicht eines Wochentags. */
function vorschlagSchicht(ds) {}      // -> {v,b} | null
/** Abgleich-Eingabe lesen: '12.60-' und '-12.60' -> -12.6; '' -> null */
function leseBetrag(text) {}
```

- `setStatus(t)` (`src/main.js:1251`) bleibt als Name und ruft intern `snackbar(t)`. So müssen die ~15 Aufrufer nicht angepasst werden.
- `#status` am Seitenende entfällt.

### 4.3 Speichern pro Tag (`src/firebase.js`, Schritt 4)

```js
// neu in wrap().doc(path):
merge: data => setDoc(ref, JSON.parse(JSON.stringify(data)), {merge: true}),
setzeTag: (ds, wert) => setDoc(ref, {entries: {[ds]: wert === null ? deleteField() : wert}}, {merge: true}),
```
- `saveMonth(ym)` wird ersetzt durch `saveTag(ds)`; `PENDING` bleibt pro Monat (der Snapshot-Abgleich in `startSync`, `src/main.js:1456–1468`, arbeitet pro Monat).
- `deleteField()` darf nicht durch `JSON.parse(JSON.stringify())` laufen (würde zerstört) `[VERIFY IN CODE]`.
- Firestore-Format bleibt `monate/JJJJ-MM` → `{entries: {"JJJJ-MM-TT": {v,b,t}}}`. **Keine Datenmigration**, `S.v` bleibt 8.
- «Jahr leeren» und «Zurückholen» schreiben weiter ganze Monate (`set` ohne `merge`), weil sie bewusst alles ersetzen.
- Firestore-Regeln (`firebase/firestore.rules`) unverändert `[VERIFY IN CODE]`.

---

## 5. Umsetzungspaket

Jeder Schritt = ein PR = ein `[BAU: Schritt N]`. Reihenfolge so gewählt, dass zuerst die Rechnung abgesichert ist und dann sichtbare Änderungen kommen.

| # | Schritt | Backlog | Sichtbar? | Datenmodell? |
|---|---|---|---|---|
| 1 | Design-Tokens | – | nein | nein |
| 2 | Rechenkern auslagern + Tests | A4 | nein | nein |
| 3 | Persönliche Werte aus dem Code | A3 | nein | `DEFAULTS`/`migrate()` |
| 4 | Speichern pro Tag | A6 | nein | Schreibweise, kein Format |
| 5 | Meldungen und Nur-Lesen | E3, A7 | ja | nein |
| 6 | Navigation unten, Einstellungen | B1, B2, B4 | ja | nein |
| 7 | Kopfzeile Monat, Jahr mit Ferien | B3, F1 | ja | nein |
| 8 | Kacheln Netto und Zeitsaldo | D3, D4, E1 | ja | nein |
| 9 | Schneller erfassen | D1, C1, C2 | ja | nein |
| 10 | Abrechnung prüfen | D2, C4, D6 | ja | nein |
| 11 | Einstellungen Daten | F3, F4 | ja | nein |
| 12 | Feinschliff | F2, D7, «Nächste Einsätze» | ja | nein |

### Schritt 1 – Design-Tokens
- **Ziel:** Tokens aus Abschnitt 2 in `:root`; bestehende Regeln nutzen sie, wo der Wert identisch ist. Keine sichtbare Änderung.
- **Dateien:** `src/style.css`.
- **Akzeptanz:** Screenshots hell/dunkel vor und nach dem PR pixelgleich (lokal mit erfundenen Daten); Build grün.
- **Risiko:** gering.

### Schritt 2 – Rechenkern auslagern und testen
- **Ziel:** `src/rechnen.js` gemäss 4.1, `test/rechnen.test.js`, `vitest` als devDependency, Testschritt in `build.yml`, `npm test` in `package.json`.
- **Dateien:** `src/main.js`, `src/rechnen.js`, `test/`, `package.json`, `package-lock.json`, `.github/workflows/build.yml`, `CLAUDE.md` (Befehl Unit-Tests).
- **Akzeptanz:** Tests grün in Actions; App zeigt für alle Monate Sep–Dez 2026 dieselben Werte wie `build-24` (Yannic vergleicht Monat und Jahr auf dem Handy).
- **Risiko:** mittel (viel verschobener Code). Neue Dependency `vitest`: im Audit freigegeben (A4).

### Schritt 3 – Persönliche Werte aus dem Code
- **Ziel:** `DEFAULTS` (`src/main.js:189–230`) ohne `monatslohn`/`vollzeitlohn`/`pensum`-Istwerte, ohne `historie`, `sonder`, `ferienEntsch`, `ferienJahr`-Werte, `qstBis`-Wert und Kommentare dazu; neutrale Platzhalter (`0`, `{}`, `''`). In `migrate()` die festen Zahlen im Zweig `v < 6` (`:1269–1274`) entfernen.
- **Datenschutz für bestehende Daten:** Beide Handys stehen auf `S.v = 8`, die Zweige `< 6` laufen dort nie `[VERIFY]` via `settings/main` in der Firebase-Konsole. `localLoad()` und der Snapshot mischen `Object.assign({}, DEFAULTS, gespeichert)`: gespeicherte Werte gewinnen, also kein Verlust.
- **Erststart ohne Daten:** zeigt bis zum ersten Snapshot Nullen statt Lohn. `startSync` schreibt `S` nur, wenn `settings/main` fehlt (`:1452`); es existiert, also wird nichts überschrieben.
- **Akzeptanz:** `grep` findet keine der bisherigen Beträge mehr in `src/`; Update über `build-24`: alle Monate und das Zeitkonto unverändert (Regel aus `CLAUDE.md`).
- **Risiko:** hoch (Daten). Test: `migrate()` mit gespeichertem `v: 8`-Objekt lässt alles unverändert.

### Schritt 4 – Speichern pro Tag
- **Ziel:** gemäss 4.3.
- **Dateien:** `src/firebase.js`, `src/main.js` (`saveMonth`-Aufrufe in `renderMonat`, ↧-Knopf, Typwechsel).
- **Akzeptanz:** Zwei Handys, beide offline, je ein anderer Tag desselben Monats erfasst, dann online: beide Tage bleiben. Tag löschen (Felder leeren) entfernt den Eintrag in Firestore.
- **Risiko:** mittel. Rückfall: Monat-Schreiben bleibt für «Jahr leeren»/«Zurückholen».

### Schritt 5 – Meldungen und Nur-Lesen
- **Ziel:** Snackbar + Sync-Symbol (3.0); `setStatus` → `snackbar`; nur `permission-denied` = Nur-Lesen, `invalid_argument` = normaler Fehler (`:1380`); Banner mit «Contributor» weg (`:1397–1412`).
- **Akzeptanz:** Flugmodus, Zeit erfassen → Symbol erscheint, nach Verbindung verschwindet es. Meldung sichtbar ohne Scrollen.
- **Risiko:** gering.

### Schritt 6 – Navigation unten und Einstellungen
- **Ziel:** Rahmen 3.0, Leiste, `zeigeTab()`, `#tab-einst` mit Darstellung, Konto, Parametern, Daten (Inhalte nur umgezogen, Parametergruppen einklappbar). Header-Untertitel, Darstellungs-Knopf und Jahrauswahl im Header weg. Ferien vorerst unverändert als Block unten in Jahr angehängt.
- **Dateien:** `index.html`, `src/main.js` (Tabs `:1221–1237`, `renderAll`), `src/style.css`.
- **Akzeptanz:** 3 Ziele, aktiver Zustand mit Farbe **und** Fettschrift; Leiste verdeckt nie Inhalt; Darstellung wechseln wirkt sofort; Abmelden geht.
- **Risiko:** mittel (Navigation, im Audit entschieden). Frage vorher nach, falls Icons unklar.

### Schritt 7 – Kopfzeile Monat, Jahr mit Ferien
- **Ziel:** fixierte Kopfzeile ‹ Monat Jahr ›, Wischen, `ANSICHT` statt `curMonth`/`ansichtJahr`; Jahr-Screen nach 3.2 mit eigener Jahrwahl; «inkl. {Monat}».
- **Akzeptanz:** Dez 2026 › → Jan 2027; Jahr-Screen auf 2027 lässt Monat auf Dez 2026; Wischen in der Tabelle scrollt nur die Tabelle.
- **Risiko:** gering bis mittel.

### Schritt 8 – Kacheln
- **Ziel:** `kachelNetto`, `kachelSaldo`, `saldoBis` (aus Schritt 2 vorhanden oder hier ergänzt mit Test). Saldo neutral in Monat und Jahr.
- **Akzeptanz:** am 1. des Monats ohne Einträge zeigt Saldo ca. «−7.40 h bis heute» statt «−155 h»; vergangene Monate unverändert; 25. + 10. = Netto (auf den Rappen).
- **Risiko:** gering; Rechenregeln unverändert, nur Anzeige.

### Schritt 9 – Schneller erfassen
- **Ziel:** 48 px für Zeitfelder, Typ-Auswahl, ↧-Knopf, Pfeile; Fokus-Sprung (1.3); `vorschlagSchicht()`.
- **Akzeptanz:** Schicht in 1 Tap + 8 Ziffern; Tastatur schliesst nach Ende; ↧ zeigt am Dienstag die übliche Dienstagsschicht; Tageszeile bei 360 px Breite ohne Überlauf.
- **Risiko:** gering.

### Schritt 10 – Abrechnung prüfen
- **Ziel:** Karten «Posten aus der Abrechnung» und «Abgleich» (`src/main.js:606–624`) in einen `klapp('abr', 'Abrechnung prüfen', …)`, standardmässig zu, offen wenn im Monat schon Abgleichwerte vorhanden und noch eine Differenz besteht `[ASSUMPTION]`. ±-Knopf weg, `leseBetrag()`. Eingaben nach Verlassen auf 2 Stellen.
- **Akzeptanz:** «12.60-» wird als −12.60 gespeichert; Grün/Rot mit Text bleibt; keine neuen Felder.
- **Risiko:** gering. Gespeichertes Format in `abrechnung/` bleibt Zahl.

### Schritt 11 – Einstellungen: Daten
- **Ziel:** Sicherung vor Parameteränderung (3.3), «Jahr leeren» zuunterst als `.btn.danger` mit `bestaetigen()`, alle `confirm()` ersetzt.
- **Export als Datei:** braucht im Android-WebView `@capacitor/filesystem` und `@capacitor/share` (neue Dependencies) `[VERIFY IN CODE]` ob ein `<a download>` in Capacitor 8 reicht. **Vor dem Bau nachfragen.** Bis dahin bleibt das Textfeld.
- **Akzeptanz:** Parameter ändern, «Sicherung zurückholen» stellt alten Wert her.
- **Risiko:** gering (ohne Export-Datei).

### Schritt 12 – Feinschliff
- **Ziel:** offene Wochen und Scrollposition bei Neuaufbau (F2); «Nächste Einsätze» max. 3 und nur, wenn die nächste Schicht nicht in der offenen Woche liegt; `aria-label` für Pfeile und Zeitfelder, Rollen für die Leiste (D7).
- **Risiko:** gering.

### Nicht in diesem Brief
- D5 ruhigere Kartenköpfe: Farbschema, nur nach Rückfrage.
- F5 `grenzeNaechte`/`grenzeSonntage`: nur mit echter Abrechnung als Beleg (Lohnregel).
- C3 Bereichsauswahl für Ferien: nur, wenn ihr Ferienblöcke oft erfasst.
- Debug-Build `ch.payday.app.debug` und Branch-Schutz: Pipeline, eigener PR ausserhalb des Umbaus.

### Prüf-Checkliste für jeden PR
- [ ] Hell und Dunkel, mindestens Standard und eine weitere Farbwelt
- [ ] Beträge bündig (`tabular-nums`), kein Umbruch in Zahlen, Format `5'294.05`
- [ ] Alle Bedienelemente ≥ 48 px, häufige Aktionen unten erreichbar
- [ ] Farbe nie allein (Vorzeichen oder Text dabei)
- [ ] Keine neuen Hinweistexte oder Felder
- [ ] Werte Sep–Dez 2026 identisch zum Vorgänger-Build (Monat, Jahr, Zeitkonto)
- [ ] Update über die Vorgängerversion, Daten unverändert
- [ ] 360 px Breite, Querformat, grosse Systemschrift `[VERIFY ON DEVICE]`
- [ ] Tests und Build in Actions grün

---

## 6. Offene Punkte

1. ~~**Export als Datei** (Schritt 11)~~: entschieden 16.12.2026, Textfeld bleibt (`docs/entscheidungen.md`).
2. **Schichten über Mitternacht** (Audit C5): bleibt ein Fehler («Endzeit zu früh»), solange das nie vorkommt `[ASSUMPTION]`.
