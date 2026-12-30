## Pass 4 – Teil A: Funktions- & Prüfmatrix sowie Zahlen-, Listen- & Formel-Spiegel

### Pflicht-Output 1: End-to-End Funktions- & Prüfmatrix

#### Abdeckungs-Übersicht
- **Screens & Overlays:** `#login` (Anmeldung), `#tab-monat` (Monat), `#tab-jahr` (Jahr), `#tab-einst` (Einstellungen)
- **Bottom-Sheets & Rückmeldungen:** `#sheet` (Tagesauswahl `tagAuswahl`, Export, Import, Bestätigungsdialog `bestaetigen`), `#snack` (Kurzmeldung mit optionalem «Rückgängig»), `#syncpunkt` (Sync-Symbol)
- **Logik- & Datenmodule:** `src/main.js`, `src/rechnen.js`, `src/parameter.js`, `src/tage.js`, `src/wochen.js`, `src/betrag.js`, `src/sicherung.js`, `src/sync.js`, `src/zurueck.js`, `src/firebase.js`, `index.html`, `capacitor.config.json`, `package.json`, `vite.config.js`
- **Listen:** Kalenderwochen & Tageszeilen (inkl. «Frühere Wochen»), «Nächste Einsätze», übliche Schichten in der Tagesauswahl, Monatstabelle in «Jahr», Abrechnungstabelle im Monat
- **Sprachdateien:** Keine separaten i18n-Dateien (einsprachig `de-CH`, hartcodiert in `index.html` und `src/main.js`)

#### Core-Journey-Matrix

| Journey | Start -> Schritte -> Ziel | Ergebnis | Fund-IDs |
|---|---|---|---|
| **1. Anmeldung & Initial-Sync** | `#login` -> E-Mail/Passwort -> `onUser` -> `startSync` -> `#tab-monat` | Teilweise | `FG-001`, `FG-002`, `FG-010`, `FG-013`, `FG-014`, `FG-033` |
| **2. Schnellerfassung Schicht / Frei** | `#tab-monat` -> Tipp auf Vorschlag oder «Frei» -> `tagSetzen` -> `saveTag` + Snackbar | Teilweise | `FG-008`, `FG-011`, `FG-012` |
| **3. Tagesauswahl (Erfassen / Korrigieren)** | `#tab-monat` -> Tipp auf Tag -> `tagAuswahl` -> Schicht / Andere Zeit / Art / Löschen | Fehlerhaft | `FG-007`, `FG-017`, `FG-030`, `FG-031` |
| **4. Monats- & Jahresnavigation** | `‹`/`›`, Wischen, Monat in «Jahr» antippen, Doppeltipp «Monat», Android-Zurück | Teilweise | `FG-005`, `FG-006`, `FG-008`, `FG-009` |
| **5. Abrechnung prüfen** | `#tab-monat` -> Block «Abrechnung prüfen» -> Werte eingeben -> Vergleich App vs. Abrechnung | Fehlerhaft | `FG-004`, `FG-015`, `FG-022`, `FG-029` |
| **6. Jahresübersicht & Ferien** | `#tab-jahr` -> Kacheln, Monatstabelle, Ferienkarte, Hochrechnung | OK | `FG-009`, `FG-038` |
| **7. Lohnparameter pro Jahr** | `#tab-einst` -> Jahr wählen -> Feld ändern -> `leseParameter` -> Sicherung + Sync | Teilweise | `FG-002`, `FG-005`, `FG-020`, `FG-027`, `FG-028` |
| **8. Backup, Export, Import & Jahr leeren** | `#tab-einst` -> Daten -> Export / Import / Zurückholen / Jahr leeren | Fehlerhaft | `FG-023`, `FG-024`, `FG-025`, `FG-026`, `FG-034`, `FG-036`, `FG-037` |
| **9. «Nächste Einsätze» ansehen/bearbeiten** | `#tab-monat` -> Karte «Nächste Einsätze» -> Tipp auf Schicht | Fehlerhaft | `FG-003`, `FG-031` |

#### Explizit entkräftet / Sauber gelöst
- **Schweizer «ss» (`AUTO-FUNC-PRESCAN` `[SZ]`):** Der einzige Treffer (`src/main.js:123` · `row`) liegt in einer Regex-Zeichenklasse (`/([A-Za-zÄÖÜäöüß]{4}| · )/`), nicht in einem sichtbaren Text. Alle UI-Texte nutzen korrekt «ss».
- **Locale-sichere Serialisierung (`AUTO-FUNC-PRESCAN` `[Implizite Locale]`):** 0 Treffer. Alle Daten werden als reine JS-Zahlen und ISO-Daten (`YYYY-MM-DD`) in `localStorage`, JSON und Firestore gespeichert.
- **Ferien-Fortschrittsbalken > 100 % (`src/main.js:703` · `ferienHtml`):** `Math.min(100, ...)` deckelt ausschliesslich die visuelle Balkenbreite, während «Bezogen» und «Rest» (auch negativ in Rot) ungedeckelt bleiben.
- **Tages-Merge bei Offline-Sync (`src/tage.js` · `uebernimmMonat`, `src/firebase.js` · `setzeTag`):** Einzelne Tage werden mit `mergeFields` geschrieben und gegen `OFFEN` geschützt, sodass gleichzeitige Eingaben beider Handys im selben Monat erhalten bleiben.
- **Coop-Betragseingabe (`src/betrag.js` · `leseBetrag`) & Parameter-Validierung (`src/parameter.js` · `leseParameter`):** Minus hinten (`12.60-`), typografisches Minus, Apostroph und Komma werden sauber geparst; leere oder unerlaubte 0-Werte werden nicht gespeichert.
- **Schaltjahre, Feiertage & Kalenderwochen (`src/rechnen.js` · `ostern`, `feiertage`, `kw`):** Korrekte Berechnung inkl. Karfreitag, Ostermontag, Auffahrt, Pfingstmontag, Bettag und Samstag-Feiertag (26.12.); lokale Datums-Erzeugung ohne UTC-Versatz.

#### Blinde Flecken
- **`src/style.css`:** Nicht im Export enthalten (visuelle Zustände, Kontraste, Focus-Styles, Animationen nicht prüfbar).
- **`firebase/firestore.rules`:** Nicht im Export enthalten (tatsächliche Berechtigungs- und Schreibregeln auf Serverseite nicht prüfbar).
- **`README.md` und Test-Dateien (`test/*.test.js`):** Nur Testnamen über `TEST-COVERAGE-INDEX` sichtbar, nicht der Test-Code selbst.
- **Echte Laufzeit / Android WebView:** Verhalten von `blur`/`change` bei Android-Zurück-Taste (`FG-005`) sowie Verhalten der pauschalen 0.50-h-Pause bei kurzen Schichten anhand eines echten Coop-Monatsjournals (`FG-021`).

---

### Pflicht-Output 2: Seitenübergreifender Zahlen-, Listen- & Klartext-Formel-Spiegel

| Kennzahl / Liste | Klartext-Formel (Was der Code buchstäblich rechnet / filtert) | 4-Fälle-Check (Leer / Normal / >100 % / Gegenbewegung) | Konsistenz über Screens | Fund-IDs |
|---|---|---|---|---|
| **Schichtstunden & Zuschläge** (`splitStunden`, `tagDaten`) | Normal `[06–20]` (+ `[20–23]` falls Ende `<= 21:30`), Abend `[20–23]` (nur falls Ende `> 21:30`), Nacht `[00–06, 23–24]`. Pause `0.50 h` fix in Reihenfolge Normal -> Abend -> Nacht. Sonn-/Feiertag: alle Netto-Stunden = Sonntag (Abend/Nacht = 0). | **Leer:** 0 / **Normal:** 14–22 = 5.5 N + 2.0 Ab / **Extrem:** 0.5 h Schicht -> 0.00 h / **Grenze:** 21:30 -> 0 Ab, 21:31 -> Ab aktiv | Tageszeile nutzt in `tagZustand` eigene Logik für Absenzen (Abweichung bei «Unbezahlt»); Wochensumme addiert ungerundet | `FG-016`, `FG-017`, `FG-021`, `FG-028` |
| **Monats-Zeitsaldo & Zeitkonto** (`monatsDaten`, `zeitkonto`, `saldoKachel`, `kontoBis`) | `Soll = (Werktage Mo–Fr − unbezahltWT) × Tagessoll`. `Saldo = Ist + Ferien + Krankheit + Feiertage(Mo–Sa) + round(Nacht×60×0.10)/60 − Soll`. Kachel: vergangen/vollständig = Monatsende; laufend = bis heute; künftig = Plan (wenn Einträge ausser Frei). `Zeitkonto` = Summe Monatssalden ab `2026-09`. | **Leer:** vor `datenAb` = `–` / **Normal:** Ist+FT−Soll / **Extrem:** künftiger Monat mit 1 Schicht -> stark negatives Plan-Saldo / **Grenze:** Samstag-Feiertag +Tagessoll | **Inkonsistent:** Im laufenden Monat zeigen Kachel & Arbeitszeit `kontoBis`, «Abrechnung prüfen» aber `zeitkonto` (Monatsende) | `FG-015`, `FG-018`, `FG-019` |
| **Monatslohn, Abzüge & Auszahlungen** (`monatsDaten`) | `Zuschläge = r5(r2(Std)×Ansatz)`. `Brutto = r5(Grundlohn + 13. Lohn [Nov] + Sonder + FerienEntsch + Zuschläge)`. `Soz = Summe r5(B×Satz)`. `Steuer = r5(B×Tarif(Jahr))`. `Netto = B − Soz − PK − Steuer`. `Vorauszahlung (25.)` = ohne Zuschläge ab 16. und ohne `FerienEntsch`. `Rest (10.) = Netto − Vor`. | **Leer:** Kaltstart ohne Daten -> `CHF 0.00` / **Normal:** Vor+Rest = Netto / **Extrem:** Brutto > 10'000 kappt bei höchster Tarifstufe / **Grenze:** neg. `FerienEntsch` -> neg. Rest mit `-` statt `−` | Konsistent zwischen Monat, Lohnberechnung und Jahr; Parameteränderung wirkt jedoch rückwirkend fürs ganze Jahr | `FG-010`, `FG-020`, `FG-022`, `FG-035` |
| **Ferien-Rest & Balken** (`ferienHtml`, `jahresDaten`) | `Anspruch = S.ferienJahr[Y] ?? P.ferienTage`. `Bezogen = Werktage Mo–Fr ohne Feiertag mit typ='ferien'`. `Rest = Anspruch − Bezogen`. `Balken = min(100, Bezogen/Anspruch×100)%`. | **Leer:** 0/0 -> 0 Tage, 0 % / **Normal:** 10/25 -> 15 Tage / **>100 %:** 27/25 -> `−2 Tage` (rot), Balken 100 % / **Grenze:** Ferien an Feiertag/Sa/So = 0 Tage | Konsistent zwischen «Jahr» und «Einstellungen › Ferien» | – |
| **Liste: Kalenderwochen & Tage** (`renderMonat`, `offeneWochen`) | Tage `1..n` chronologisch nach ISO-KW gruppiert. Ab 2 früheren Wochen im laufenden Monat -> «Frühere Wochen». Offen: laufende Woche, ab Freitag auch Folgewoche im selben Monat; andere Monate alle zu. | Chronologisch stabil, keine Duplikate | Wochensumme weicht ggf. um 0.01 h ab; «Unbezahlt» und `M.leer` zeigen falsche Stunden | `FG-016`, `FG-017`, `FG-019`, `FG-032` |
| **Liste: «Nächste Einsätze»** (`renderNaechste`) | Nur laufender Monat (nicht leer/historisch). 21 Tage ab heute (`off 0..20`), max. 3 Tage mit `typ='arbeit'` & `total > 0`; heute nur wenn Ende > jetzt. Ausgeblendet, wenn 1. Einsatz in offener Woche sichtbar. | Leer -> Karte ausgeblendet; max. 3 Einträge chronologisch | Gleiches Design wie Tageszeile, aber nicht antippbar | `FG-003`, `FG-031` |
| **Liste: Übliche Schichten** (`ueblicheSchichten`) | Bis 56 Tage vor `ds` rückwärts nach vollständigen Arbeitsschichten (`b > v`). Max. 3 eindeutige: Platz 1 = jüngste (`letzteSchicht`), Plätze 2–3 nach Häufigkeit absteigend, Tie-Breaker = jüngere Schicht. | Leer -> nur «Andere Zeit»; stabil sortiert | Konsistent mit Vorschlags-Pille in Tageszeile | – |
| **Liste: Monate im Jahr** (`renderJahr`) | Monate `0..11` chronologisch, ohne `m.leer`. Netto ab `zaehltMonat`, Zeitsaldo ab `!historisch && i <= kmi`. | Chronologisch stabil, keine Geister-Filter | Konsistent mit Jahres-Kacheln | `FG-006`, `FG-009` |
| **Liste: Abrechnung prüfen** (`renderMonat`, `abgleich`) | Fixe Reihenfolge: `Abs.Entsch. Ferien`, danach 7 Posten (`abend`, `nacht`, `soft`, `brutto`, `netto`, `vor`, `konto`). Sichtbar bei `mk <= jetztMk`. | Leer -> `–`; Differenz `< 0.005` -> `✓` | Erscheint auch bei `M.leer`/`M.historisch`; zeigt im laufenden Monat anderes Zeitkonto | `FG-004`, `FG-015`, `FG-029` |

---

## Pass 4 – Teil B: Priorisiertes Funktions-, Logik- & Wording-Backlog

### Pflicht-Output 3: Priorisiertes Funktions-, Logik- & Wording-Backlog

| ID | Prio | Nachweis | Kategorie | Wo (Screen & Datei) | Heute (Ist-Verhalten) | Soll (Beabsichtigtes Verhalten) | Aufwand |
|---|---|---|---|---|---|---|---|
| FG-017 | P0 | `[Belegt]` | Zahlen | Monat, Tageszeile (`src/main.js` · `tagZustand`) | «Unbezahlt» zeigt an Werktagen `tagStunden()` (z. B. 7.40 h), obwohl nichts gutgeschrieben wird (bekannt: D1). | Zeile zeigt bei «Unbezahlt» keine Stunden (wie bei «Frei»); Regressionstest ergänzen. | Klein |
| FG-025 | P0 | `[Belegt]` | Wording | Einstellungen › Daten (`src/main.js` · `#rst`) | Bestätigungsdialog «Jahr leeren» nennt nur «Einträge», löscht aber auch alle Abrechnungswerte (`A`) (bekannt: C1). | Dialogtext nennt ausdrücklich Schichten **und** Abrechnungswerte. | Klein |
| FG-003 | P1 | `[Belegt]` | Verdrahtung | Monat, «Nächste Einsätze» (`src/main.js` · `renderNaechste`) | Einträge sehen wie Tageszeilen aus, haben aber keinen Klick-Handler (bekannt: L20). | Tipp auf einen Eintrag öffnet die Tagesauswahl `tagAuswahl(ds)`. | Klein |
| FG-006 | P1 | `[Belegt]` | Verdrahtung | Jahr -> Monat, Android-Zurück (`src/zurueck.js` · `zurueckZiel`) | Monat aus «Jahr» geöffnet: Zurück-Taste minimiert die App (bekannt: A1). | Zurück führt zurück zu «Jahr», wenn der Monat von dort geöffnet wurde. | Klein |
| FG-007 | P1 | `[Belegt]` | Verdrahtung | Monat, Tagesauswahl (`src/main.js` · `felderVerbinden`) | Wegtippen bei «Andere Zeit» speichert halbe Eingabe (z. B. «1» als `01:00`) ohne «Rückgängig» (bekannt: D18). | Unvollständige Eingabe beim Wegtippen verwerfen; gespeicherte Zeit mit «Rückgängig» melden. | Klein |
| FG-010 | P1 | `[Belegt]` | Daten | Start / Monat (`src/main.js` · Initialisierung) | Kaltstart ohne lokale Daten zeigt «CHF 0.00» und «0.00 h» wie echte Werte (bekannt: D7). | «–» anzeigen, bis Parameter geladen sind. | Klein |
| FG-011 | P1 | `[Belegt]` | Verdrahtung | Monat, Tageszeile (`src/main.js` · `tagKlick`) | Doppeltipp auf «Frei» öffnet sofort die Tagesauswahl (bekannt: D17). | Zweiten Tipp innert ca. 400 ms auf derselben Zeile ignorieren. | Klein |
| FG-014 | P1 | `[Belegt]` | Sync | Einstellungen › Abmelden (`src/main.js` · `saveTag`/`push`/`stopSync`) | Abmelden innert 600 ms nach einer Eingabe setzt `DB = null`, laufender Timer wirft `TypeError` und Änderung geht verloren. | Laufende Schreib-Timer vor dem Abmelden sofort flushen oder sauber abbrechen/leeren. | Klein |
| FG-015 | P1 | `[Belegt]` | Zahlen | Monat, Abrechnung prüfen (`src/main.js` · `abgleich`/`renderMonat`) | Laufender Monat zeigt in Kachel/Arbeitszeit `kontoBis`, in «Abrechnung prüfen» aber `zeitkonto` (Monatsende) (bekannt: D2). | Block «Abrechnung prüfen» erst ab dem Vormonat zeigen (oder im laufenden Monat konsistent rechnen). | Klein |
| FG-022 | P1 | `[Belegt]` | Semantik | Ganze App (`src/main.js` · `chf`) | Negative Beträge nutzen Bindestrich `-` statt typografischem Minus `−` (bekannt: C8). | Echtes Minus `−` wie bei `std()` verwenden. | Klein |
| FG-032 | P1 | `[Belegt]` | Wording | Monat, Wochenzeile (`src/main.js` · `updateMonat`) | Wochenkopf zeigt «1 prüfen», Tageszeile nennt konkreten Fehler (bekannt: C5). | Einheitliches Wort (z. B. «1 unvollständig» bzw. «1 Ende fehlt») wie in der Tageszeile. | Klein |
| FG-001 | P2 | `[Belegt]` | Sync | Sync (`src/main.js` · `startSync`) | Ladefehler für `sicherung/auto` und `abrechnung` werden mit `() => {}` verschluckt (bekannt: D8). | Gleiche Fehlermeldung via `setStatus(...)` wie bei `settings` und `monate`. | Klein |
| FG-002 | P2 | `[Belegt]` | Sync | Sync / Sicherung (`src/main.js` · `sichern`/`startSync`) | Schreibfehler bei `sicherung/auto` und Erst-Init `settings/main` umgehen `SYNC.verfolge` und `schreibFehler`. | Über `SYNC.verfolge` und `schreibFehler` führen, damit `●` und Fehler sichtbar werden. | Klein |
| FG-004 | P2 | `[Belegt]` | Verdrahtung | Monat, Abrechnung prüfen (`src/main.js` · `renderMonat`) | Block «Abrechnung prüfen» ist bei `M.leer` und `M.historisch` sichtbar und bedienbar (bekannt: D6). | Block bei `M.leer` und `M.historisch` ausblenden. | Klein |
| FG-005 | P2 | `[Wahrscheinlich]` | Verdrahtung | Einstellungen › Lohnparameter (`src/main.js` · `backButton`) | Android-Zurück-Taste während einer Feldeingabe kann ungespeicherte Änderung verlieren (bekannt: D19). | Vor Tabwechsel aktives Feld verlassen (`blur()`), auf Android-Gerät prüfen. | Klein |
| FG-008 | P2 | `[Belegt]` | Verdrahtung | Navigation (`src/main.js` · `zeigeTab`) | Snackbar («Rückgängig») bleibt nach Tabwechsel sichtbar (bekannt: A5). | Snackbar in `zeigeTab()` schliessen. | Klein |
| FG-009 | P2 | `[Belegt]` | Verdrahtung | Jahr & Einstellungen (`src/main.js` · `visibilitychange`) | Nach Jahreswechsel bei offener App bleibt `ANSICHT.jahrTab` auf dem alten Jahr (bekannt: A2). | Bei Jahreswechsel auch `ANSICHT.jahrTab` auf das neue Jahr setzen. | Klein |
| FG-012 | P2 | `[Belegt]` | Sync | Nur-Lesen (`src/main.js` · `schreibFehler`) | Nach `permission-denied` bleibt die abgelehnte Änderung lokal in `E`/`S`/`A` sichtbar (bekannt: D9). | Abgelehnte Änderung lokal zurückrollen (oder vom Server neu laden) und melden. | Mittel |
| FG-013 | P2 | `[Belegt]` | Daten | Anmeldung / Abmelden (`src/main.js` · `initLogin`) | Nach Abmelden bleiben Daten in `localStorage`, RAM und DOM hinter dem Login-Overlay (bekannt: D13). | Beim Abmelden `localStorage` (`LSKEY`, `BKKEY`), In-Memory-State und DOM leeren. | Klein |
| FG-016 | P2 | `[Belegt]` | Zahlen | Monat, Wochensumme (`src/main.js` · `updateMonat`) | Wochensumme addiert ungerundete Stunden und kann um 0.01 h von der Summe der Tageszeilen abweichen (bekannt: D4). | Woche aus gerundeten Tageswerten summieren (oder Abweichung bewusst akzeptieren). | Klein |
| FG-018 | P2 | `[Belegt]` | Zahlen | Monat, Kachel Zeitsaldo (`src/rechnen.js` · `saldoKachel`) | Künftiger Monat mit wenigen Schichten zeigt stark negatives Plan-Saldo (bekannt: D5). | Plan-Saldo nur bis zum letzten eingetragenen Tag rechnen oder «–» zeigen. | Mittel |
| FG-019 | P2 | `[Belegt]` | Zahlen | Monat vor Erfassungsbeginn (`src/main.js` · `updateMonat`) | Feiertage werden in `M.leer`-Monaten in Tageszeile und Wochensumme mit `tagStunden()` gezählt (bekannt: D6). | In `M.leer`-Monaten keine Feiertags-Gutschrift anzeigen oder summieren. | Klein |
| FG-020 | P2 | `[Belegt]` | Zahlen | Lohnparameter (`src/rechnen.js` · `paramsFuer`) | Änderung an Lohn/Pensum wirkt rückwirkend für das ganze Kalenderjahr (bekannt: D3). | Produktentscheid: so lassen oder «gültig ab Monat» einführen. | Gross |
| FG-026 | P2 | `[Belegt]` | Wording | Einstellungen › Import (`src/main.js` · `#imp`) | Import ohne `E` zeigt «Neu: 0 Tageseinträge», obwohl bestehende Tage unverändert bleiben (bekannt: D11). | Bei fehlendem `d.E` «Tage bleiben unverändert» anzeigen. | Klein |
| FG-027 | P2 | `[Belegt]` | Wording | Einstellungen › Parameter (`src/main.js` · `#pres`) | «Parameter zurücksetzen» nennt auch im ersten Jahr «Werte des Vorjahres» (bekannt: C12). | Für `Y === minJahr()` «Grundwerte» statt «Werte des Vorjahres» schreiben. | Klein |
| FG-028 | P2 | `[Belegt]` | Wording | Einstellungen › Zuschläge (`src/main.js` · `renderParam`) | Label «Abend 20–23 Uhr» verschweigt die Bedingung «Ende nach 21:30» (bekannt: C13). | Label präzisieren (z. B. «Abend 20–23 Uhr (ab 21:30)»). | Klein |
| FG-029 | P2 | `[Belegt]` | Wording | Monat, Abrechnung & Lohnberechnung (`src/main.js`) | «Abs.Entsch. Ferien» steht in drei verschiedenen Schreibweisen (bekannt: C2). | Eine einheitliche Bezeichnung überall verwenden (z. B. «Ferienentschädigung»). | Klein |
| FG-030 | P2 | `[Belegt]` | Wording | Tagesauswahl vs. Zeile/Ferien (`src/main.js` · `ARTEN`/`ARTNAME`) | Button heisst «Krank», Zeile/Meldung/Ferienkarte «Krankheit» (bekannt: C3). | Einheitliche Bezeichnung für Button und Anzeige. | Klein |
| FG-031 | P2 | `[Belegt]` | Wording | Monat (`src/main.js` · `renderNaechste`/`tagZeichnen`/`tagAuswahl`) | «Schicht», «Einsatz» und «Eintrag» werden gemischt verwendet (bekannt: C4). | Einheitliche Begriffe (z. B. «Nächste Schichten», «Tag leeren»). | Klein |
| FG-033 | P2 | `[Belegt]` | Wording | Anmeldung (`src/main.js` · `initLogin`) | Jeder Nicht-Netzwerk-Fehler meldet «E-Mail oder Passwort stimmt nicht.» (bekannt: C11). | Eigener Text für `auth/too-many-requests` und allgemeine Fehler. | Klein |
| FG-035 | P2 | `[Belegt]` | Wording | Monat, Netto-Kachel (`src/main.js` · `kachelNetto`) | Auszahlungen als «25.: … · 10.: …» ohne Monat (bekannt: C6). | Datum mit Monat anzeigen (z. B. «25.12. … · 10.1. …»). | Klein |
| FG-036 | P2 | `[Belegt]` | Wording | Ganze App (`src/main.js` · `bkDatum`/`tagZeichnen`/`renderNaechste`) | Datumsformate gemischt (`01.01.2026`, `1.01.`, `1. Januar`) (bekannt: C7). | Einheitliches Format (`1.1.` / `1.1.2027`). | Klein |
| FG-021 | P3 | `[Wahrscheinlich]` | Zahlen | Rechenkern (`src/rechnen.js` · `splitStunden`) | Pause 0.50 h wird pauschal auch bei kurzen Schichten voll abgezogen (bekannt: D15). | Anhand eines echten Coop-Monatsjournals mit kurzer Schicht prüfen, erst dann ändern. | Klein |
| FG-023 | P3 | `[Belegt]` | Daten | Einstellungen › Import (`src/main.js` · `#imp`) | JSON-Import prüft Feldtypen und Grenzwerte (z. B. `wochenstunden === 0`) nicht (bekannt: D12). | Kurze Struktur- und Typprüfung vor dem Überschreiben ergänzen. | Klein |
| FG-024 | P3 | `[Belegt]` | Daten | Start (`src/main.js` · `pruneAlt`) | `pruneAlt()` löscht Einträge vor `datenAb` nur lokal; Firestore-Sync lädt sie ggf. zurück (bekannt: D10). | So lassen (kommt praktisch nicht vor) oder auch in Firestore bereinigen. | Klein |
| FG-034 | P3 | `[Belegt]` | Wording | Einstellungen › Import (`src/main.js` · `#imp`) | Fehlermeldung nutzt technischen Begriff «kein gültiges JSON» (bekannt: C10). | Alltagssprache: «Text ist keine Pesito-Sicherung.» | Klein |
| FG-037 | P3 | `[Belegt]` | Wording | Meldungen (`src/main.js`) | Geviertstrich «—» und Halbgeviertstrich «–» gemischt (bekannt: C9). | Einheitlich Halbgeviertstrich «–» verwenden. | Klein |
| FG-038 | P3 | `[Belegt]` | Wording | Ganze App (`src/main.js` · `pct`/`renderParam`) | Prozentwerte ohne Leerzeichen vor `%` (`80.00%`) (bekannt: C14). | Bewusst so belassen oder einheitlich `80.00 %` mit geschütztem Leerzeichen. | Klein |

#### ID-Prüfung (Gemini)
- **Vergebene IDs (Pass 1–3):** `FG-001`, `FG-002`, `FG-003`, `FG-004`, `FG-005`, `FG-006`, `FG-007`, `FG-008`, `FG-009`, `FG-010`, `FG-011`, `FG-012`, `FG-013`, `FG-014`, `FG-015`, `FG-016`, `FG-017`, `FG-018`, `FG-019`, `FG-020`, `FG-021`, `FG-022`, `FG-023`, `FG-024`, `FG-025`, `FG-026`, `FG-027`, `FG-028`, `FG-029`, `FG-030`, `FG-031`, `FG-032`, `FG-033`, `FG-034`, `FG-035`, `FG-036`, `FG-037`, `FG-038`.
- **IDs weder im Backlog noch unter «Explizit entkräftet»:** Keine (0 fehlende IDs).

---

## Pass 4 – Teil C: Wording-Korrekturtabelle & Produkt-/Logik-Challenge-Fragen

### Pflicht-Output 4: Terminologie- & Wording-Korrekturtabelle

| ID | Wo (Screen & Datei/Symbol) | Aktuelles Wording | Problem / Abweichung zum Code | Exakter Textvorschlag (DE, de-CH) |
|---|---|---|---|---|
| FG-025 | Einstellungen › Daten (`src/main.js` · `#rst`) | `Alle Einträge für ${Y} löschen, auch auf dem anderen Handy.` | Verschweigt, dass zusätzlich alle gespeicherten Abrechnungswerte (`A`) des Jahres gelöscht werden. | `Alle Schichten und Abrechnungswerte für ${Y} löschen, auch auf dem anderen Handy.` |
| FG-026 | Einstellungen › Daten (`src/main.js` · `#imp`) | `Neu: 0 Tageseinträge` (wenn `d.E` in der Importdatei fehlt) | Wirkt, als würden alle bestehenden Tage gelöscht; tatsächlich bleiben sie bei fehlendem `d.E` unverändert. | Bei fehlendem `d.E`: `Tage bleiben unverändert.` |
| FG-027 | Einstellungen › Daten (`src/main.js` · `#pres`) | `Eigene Werte für ${Y} entfernen. Das Jahr übernimmt wieder die Werte des Vorjahres.` | Im ersten geführten Jahr (`Y === minJahr()`) gibt es kein Vorjahr; es gelten wieder die Grundwerte. | Für `Y === minJahr()`: `Eigene Werte für ${Y} entfernen. Das Jahr übernimmt wieder die Grundwerte.` |
| FG-028 | Einstellungen › Lohnparameter › Zuschläge (`src/main.js` · `renderParam`) | `Abend 20–23 Uhr` | Verschweigt die Code-Bedingung `b > 21.5` (Abendzuschlag nur bei Schichtende nach 21:30 Uhr). | `Abend 20–23 Uhr (Ende nach 21:30)` |
| FG-029 | Monat › Abrechnung prüfen & Lohnberechnung (`src/main.js` · `renderMonat`, `updateMonat`) | `Abs.Entsch. Ferien`, `Abs.Entsch. Ferien / Feiertage`, `Abs.Entsch. Ferien/Feiertage` | Drei verschiedene Schreibweisen für denselben Posten. | Einheitlich: `Ferienentschädigung` |
| FG-030 | Monat › Tagesauswahl vs. Tageszeile/Ferien (`src/main.js` · `ARTEN`, `ARTNAME`) | Button `Krank` vs. Zeile/Meldung/Ferienkarte `Krankheit` | Uneinheitliche Benennung für dieselbe Absenzart. | Einheitlich: `Krankheit` (oder überall `Krank`, falls Breite knapp) |
| FG-031 | Monat › Nächste Einsätze, Tageszeile, Tagesauswahl (`src/main.js`) | `Nächste Einsätze`, `Eintragen`, `Eintrag löschen` | «Schicht», «Einsatz» und «Eintrag» werden gemischt verwendet. | `Nächste Schichten`, `+ Schicht`, `Tag leeren` |
| FG-032 | Monat › Wochenkopf (`src/main.js` · `updateMonat`) | `${x.f} prüfen` | Weicht von den konkreten Fehlermeldungen in der Tageszeile (`Ende fehlt`, `Beginn fehlt`, `Endzeit zu früh`) ab. | `${x.f} unvollständig` (bzw. bei genau 1 fehlendem Ende: `1 Ende fehlt`) |
| FG-033 | Anmeldung (`src/main.js` · `initLogin`) | `Anmeldung fehlgeschlagen. E-Mail oder Passwort stimmt nicht.` | Wird auch bei `auth/too-many-requests` oder Serverfehlern angezeigt. | Bei `auth/too-many-requests`: `Zu viele Versuche. Bitte später erneut probieren.` Sonst: `E-Mail oder Passwort stimmt nicht.` |
| FG-034 | Einstellungen › Daten (`src/main.js` · `#imp`) | `Import fehlgeschlagen: kein gültiges JSON.` | Technischer Fachbegriff («JSON») statt Alltagssprache. | `Import fehlgeschlagen: Text ist keine Pesito-Sicherung.` |
| FG-035 | Monat › Netto-Kachel (`src/main.js` · `kachelNetto`) | `25.: 3'176.00 · 10.: 120.50` | Ohne Monat ist nicht sofort klar, dass der 10. im Folgemonat liegt. | `25.12.: 3'176.00 · 10.1.: 120.50` |
| FG-036 | Ganze App (`src/main.js` · `bkDatum`, `tagZeichnen`, `renderNaechste`, `renderMonat`) | `01.01.2026`, `1.01.`, `1. Januar` | Führende Nullen bei Tag/Monat werden uneinheitlich gemischt. | Einheitlich ohne führende Nullen: `1.1.` bzw. `1.1.2027` |
| FG-037 | Meldungen (`src/main.js` · `SYNCTEXT`, `updateMonat`, `#imp`, `#rst`) | `—` (Geviertstrich) und `–` (Halbgeviertstrich) gemischt | Uneinheitliche Zeichensetzung in Status- und Hinweistexten. | Einheitlich Halbgeviertstrich `–` (z. B. `Import erfolgreich – Stand vom … gesichert.`) |
| FG-038 | Ganze App (`src/main.js` · `pct`, `renderParam`) | `80.00%`, `Vollzeitlohn (100%)` | Kein Leerzeichen vor `%` (abweichend von den Eingabefeldern mit getrenntem Suffix). | `80.00\u00a0%`, `Vollzeitlohn (100\u00a0%)` (oder bewusst ohne Leerzeichen belassen) |

---

### Pflicht-Output 5: Produkt- & Logik-Challenge-Fragen (noch kein Code!)

1. **«Abrechnung prüfen» im laufenden Monat (`FG-015`):** Soll der Block «Abrechnung prüfen» im laufenden Monat komplett ausgeblendet werden (erst ab dem Vormonat sichtbar), damit das zweite, abweichende Zeitkonto (`zeitkonto` statt `kontoBis`) verschwindet – oder soll er im laufenden Monat sichtbar bleiben und dort ebenfalls `kontoBis` anzeigen?
2. **Plan-Zeitsaldo in künftigen Monaten (`FG-018`):** Wenn in einem künftigen Monat erst wenige Schichten eingetragen sind, zeigt die Zeitsaldo-Kachel heute ein stark negatives Plan-Saldo (gegen das volle Monatssoll). Soll für künftige Monate stattdessen «–» angezeigt werden, oder soll das Plan-Saldo nur bis zum letzten eingetragenen Tag gerechnet werden?
3. **Lohn- oder Pensumänderung mitten im Jahr (`FG-020`):** Heute gilt eine Änderung in den Lohnparametern rückwirkend für das gesamte Kalenderjahr (`S.jahre[JJJJ]`). Reicht dir diese Jahres-Granularität weiterhin, oder soll künftig ein Wechsel mitten im Jahr («gültig ab Monat») unterstützt werden?
4. **Pauschale Pause 0.50 h bei kurzen Schichten (`FG-021`):** `splitStunden` zieht bei jeder Arbeitsschicht pauschal 0.50 h ab (eine 30-Minuten-Schicht ergibt 0.00 h). Soll das so bleiben, bis ein echtes Coop-Monatsjournal mit einer kurzen Schicht das Gegenteil belegt?
5. **Android-Zurück-Taste aus «Monat» nach Öffnen aus «Jahr» (`FG-006`):** Soll die Zurück-Taste nach dem Antippen eines Monats in «Jahr» zwingend zurück zu «Jahr» führen – und soll sie im Tab «Monat» bei einem fremden Monat zuerst zum heutigen Monat springen, bevor sie die App minimiert?

---

## Anhang: Rohfunde Pass 1–3

## Pass 1: Klick-zu-Wirkung, Seiten-Übergänge, State-Sync, OS-Einstiege & Netzwerk/Auth-Resilienz

### 1. Tote, halbe & fehlerhafte Interaktionen (inkl. `AUTO-FUNC-PRESCAN`)

**Pre-Scan-Auswertung (`AUTO-FUNC-PRESCAN`):**
- `[Empty Handler]`: 0 Treffer.
- `[TODO / FIXME / HACK]`: 0 Treffer.
- `[Force-Unwrap / Non-Null]`: 0 Treffer.
- `[Empty Catch]`: 12 Treffer in `src/main.js`. Die `localStorage`-Catches (Zeilen 25, 27, 1218, 1226, 1250, 1260), `SystemBars.setStyle` (Zeile 38) und `stopSync()` sind defensiv sinnvoll (App bleibt im Browser/Private Mode nutzbar). Kritisch sind jedoch die stillen Fehlerhandler in `startSync` und `sichern` (siehe `FG-001`, `FG-002`).

#### FG-001 – Ladefehler für Abrechnung und Sicherung werden stumm verschluckt (bekannt: D8)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `startSync`
- **Zitat:** `}, () => {}));`
- **Auswirkung:** Schlägt das Laden von `sicherung/auto` oder der Collection `abrechnung` fehl, bemerkt der Nutzer nichts, während Fehler bei `settings/main` und `monate` eine Kurzmeldung auslösen. Abrechnungswerte oder die letzte Sicherung fehlen dann stillschweigend.

#### FG-002 – Schreibfehler bei Sicherung und Erst-Initialisierung umgehen Sync-Wächter und Fehlerbehandlung
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `sichern` (Zeile 1227) und `startSync`
- **Zitat:** `if (DB && CANWRITE) { try { DB.doc('sicherung/auto').set(snap).catch(()=>{}); } catch(e){} }`
- **Auswirkung:** Sowohl das Hochladen der automatischen Sicherung (`sichern`) als auch das erstmalige/migrierte Schreiben von `settings/main` in `startSync` nutzen `.catch(()=>{})` statt `SYNC.verfolge(...)` und `schreibFehler`. Schlägt das Schreiben fehl (z. B. offline oder bei `permission-denied`), erscheint weder das Sync-Symbol `●` noch eine Fehlermeldung.

#### FG-003 – Einträge in «Nächste Einsätze» wirken antippbar, haben aber keinen Klick-Handler (bekannt: L20)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `renderNaechste` / `renderMonat`
- **Zitat:** `nx += \`<div class="day"><div class="zeile"><span class="dt"><b>${WD[d.getDay()].slice(0,2)}</b>`
- **Auswirkung:** «Nächste Einsätze» nutzt exakt das Markup der normalen Tageszeilen (`.day > .zeile`), liegt aber im Container `#mnextjobs`, der keinen Click-Listener besitzt (nur `#mdays` ist an `tagKlick` gebunden). Tippen auf eine geplante Schicht öffnet die Tagesauswahl nicht.

#### FG-004 – «Abrechnung prüfen» ist in Monaten vor Erfassungsbeginn und in historischen Monaten bedienbar (bekannt: D6)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `renderMonat`
- **Zitat:** `if (mk <= jetztMk) h += klapp('abr', 'Abrechnung prüfen', ab,`
- **Auswirkung:** Der Block «Abrechnung prüfen» wird nur über `mk <= jetztMk` ausgeblendet, nicht aber bei `M.leer` (vor Anstellungsbeginn) oder `M.historisch` (Stundenlohn). Nutzer können dort Werte und `Abs.Entsch. Ferien` erfassen und in Firestore speichern, obwohl diese Monate gar nicht berechnet werden.

#### FG-005 – Zurück-Taste in «Lohnparameter» kann ungespeicherte Feldeingabe verlieren (bekannt: D19)
- **Nachweis:** `[Wahrscheinlich]`
- **Wo:** `src/main.js` · `renderParam` und `App.addListener('backButton')`
- **Zitat:** `else if (ziel === 'monat') zeigeTab('monat');`
- **Auswirkung:** Lohnparameter speichern erst beim `change`-Event (Verlassen des Felds). Drückt der Nutzer auf Android während einer laufenden Eingabe die Zurück-Taste, blendet `zeigeTab('monat')` den Tab `#tab-einst` sofort aus; je nach WebView-Verhalten feuert `change` dann nicht mehr und die Eingabe geht verloren.

---

### 2. Seiten-Übergänge, Parameter, Rückkehr-Pfad & OS-Einstiege

#### FG-006 – Zurück-Taste schliesst App nach Monatsöffnung aus «Jahr» (bekannt: A1)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/zurueck.js` · `zurueckZiel` und `src/main.js` · `renderJahr`
- **Zitat:** `if (!login && tab !== 'monat') return 'monat'; return 'minimieren';`
- **Auswirkung:** Tippt der Nutzer in «Jahr» auf einen Monat, wechselt die App nach «Monat». Ein anschliessender Tipp auf die Android-Zurück-Taste minimiert sofort die App, statt zurück in die Jahresübersicht zu führen.

#### FG-007 – Wegtippen bei «Andere Zeit» speichert unvollständige Eingabe ohne «Rückgängig» (bekannt: D18)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `felderVerbinden`
- **Zitat:** `el.addEventListener('blur', () => commit(el, false));`
- **Auswirkung:** Tippt der Nutzer in «Andere Zeit» z. B. eine «1» und tippt dann zum Abbrechen neben das Bottom-Sheet, löst `blur` sofort `commit(el, false)` aus. `parseZeit('1')` macht daraus `'01:00'` und ruft `tagSetzen(...)` ohne Meldung auf – die falsche Zeit wird ohne «Rückgängig»-Option gespeichert.

#### FG-008 – Kurzmeldung («Rückgängig») bleibt nach Tabwechsel stehen (bekannt: A5)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `zeigeTab`
- **Zitat:** `function zeigeTab(tab){ ANSICHT.tab = tab;`
- **Auswirkung:** `zeigeTab` schliesst eine offene Snackbar nicht. Eine 6-Sekunden-«Rückgängig»-Meldung aus «Monat» bleibt auch nach dem Wechsel zu «Jahr» oder «Einstellungen» sichtbar.

*OS-Einstiege & Berechtigungs-Abbruch:* N/A (keine Deep Links, keine Push-Benachrichtigungen, keine OS-Berechtigungen vorhanden).

---

### 3. Seitenübergreifende State- & Einstellungs-Synchronisation

#### FG-009 – Jahreswechsel bei geöffneter App aktualisiert «Jahr» und «Lohnparameter» nicht (bekannt: A2)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `visibilitychange`-Listener
- **Zitat:** `if (ANSICHT.tab === 'monat') zuHeute(); else neuAufbauen();`
- **Auswirkung:** Bleibt die App über den Jahreswechsel im Hintergrund offen, aktualisiert `zuHeute()` nur `ANSICHT.jahr` und `ANSICHT.monat`. `ANSICHT.jahrTab` (für «Jahr» und «Lohnparameter») bleibt auf dem alten Jahr stehen.

#### FG-010 – Kaltstart ohne lokale Daten zeigt «CHF 0.00» und «0.00 h» statt Lade-/Leerzustand (bekannt: D7)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · Initialisierung (`localLoad` / `renderAll`)
- **Zitat:** `localLoad(); migrate(); pruneAlt(); renderAll();`
- **Auswirkung:** Vor dem ersten erfolgreichen Laden von `settings/main` aus Firestore stehen `monatslohn`, `vollzeitlohn` und `pensum` auf `0` (`DEFAULTS`). Die App rendert sofort scheinbar echte Nullwerte («CHF 0.00», «0.00 h») statt «–».

---

### 4. Fehler-Korrektur (Mistake Recovery), Kaltstart & Nebenläufigkeit

#### FG-011 – Doppeltipp auf «Frei» öffnet unbeabsichtigt die Tagesauswahl (bekannt: D17)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `tagKlick`
- **Zitat:** `if ('frei' in b.dataset) return tagSetzen(ds, Object.assign({}, ent, {t: 'frei', v: '', b: ''}), \`${dat} Frei\`);`
- **Auswirkung:** Der erste Tipp auf «Frei» ersetzt die Tageszeile sofort durch `<button class="zeile" data-auf>`. Ein versehentlicher zweiter Tipp auf derselben Stelle trifft unmittelbar `data-auf` und öffnet die Tagesauswahl.

---

### 5. Netzwerk-, Auth- & Sync-Resilienz

#### FG-012 – Abgelehnte Schreibänderung (`permission-denied`) bleibt lokal sichtbar (bekannt: D9)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `schreibFehler`
- **Zitat:** `if (e && e.code === 'permission-denied'){ CANWRITE = false; SYNC.zuruecksetzen(); applyReadOnly(); }`
- **Auswirkung:** Lehnt Firestore eine Änderung ab, schaltet die App zwar auf Nur-Lesen um, nimmt die zuvor bereits in `E`/`S`/`A` und `localStorage` gespeicherte Änderung aber nicht zurück. Die Oberfläche zeigt einen Stand, der nie auf dem Server ankam.

#### FG-013 – Abmelden lässt sensible Lohn- und Schichtdaten im lokalen Speicher und DOM (bekannt: D13)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `initLogin` (`#logout`)
- **Zitat:** `if (await bestaetigen('Abmelden', ..., 'Abmelden')) signOutUser();`
- **Auswirkung:** Beim Abmelden werden weder `localStorage` (`lohnapp-v2`, `lohnapp-backup`) noch die In-Memory-Objekte (`S`, `E`, `A`) oder das DOM hinter dem Login-Overlay geleert. Sensible Daten bleiben auf dem Gerät zurück.

#### FG-014 – Abmelden innerhalb von 600 ms nach Eingabe verwirft noch nicht gesendete Änderungen
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `saveTag` / `push` und `stopSync`
- **Zitat:** `timers[key] = setTimeout(() => { let p; try { p = DB.doc('monate/' + ymOf(ds)).setzeTag(...`
- **Auswirkung:** `saveTag` und `push` verzögern das Schreiben an Firestore um 600 ms (`setTimeout`). Meldet sich der Nutzer innerhalb dieser 600 ms ab, setzt `stopSync()` `DB = null` (ohne die laufenden Timer zu leeren); der auslaufende Timer wirft eine unbehandelte `TypeError`-Exception (`DB` ist `null`) und die Änderung erreicht Firestore nie.

*Kauf & Abo:* N/A.

---

### 6. Zeitgesteuertes & Hintergrund-Verhalten

*Erinnerungen, wiederkehrende Einträge, Widgets, Hintergrund-Jobs:* N/A (laut Domänen-Steckbrief; Tageswechsel via `visibilitychange` unter `FG-009` geprüft).

---

## Pass 2A: Zahlen-Konsistenz, Arithmetik, Clamping, 4-Fälle-Stresstest & Formel-Spiegel

### 1. Seitenübergreifender Zahlen-Abgleich & duplizierte Rechenlogik

#### FG-015 – Laufender Monat zeigt zwei verschiedene Zeitkonten (bekannt: D2)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `abgleich` vs. `kachelSaldo` / `zeitKarte`
- **Zitat:** `konto:[saldoKachel(ANSICHT.jahr, ANSICHT.monat, iso(new Date())).wert == null ? null : zeitkonto(ANSICHT.jahr, ANSICHT.monat), std]`
- **Auswirkung:** Im laufenden, unvollständigen Monat zeigen die Kachel «Zeitsaldo» und die Karte «Arbeitszeit» das **Zeitkonto bis heute** (`kontoBis`), der Block «Abrechnung prüfen» hingegen das **Zeitkonto Ende Monat** (`zeitkonto`, inkl. noch nicht gearbeiteter künftiger Werktage). Auf demselben Screen stehen zwei stark unterschiedliche Zeitkonto-Werte.

#### FG-016 – Wochensumme kann von der Summe der angezeigten Tagesstunden abweichen (bekannt: D4)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `updateMonat`
- **Zitat:** `wsum[w].h += t.total + gutschrift(t);`
- **Auswirkung:** Die Wochensumme addiert ungerundete Gleitkomma-Stunden (`t.total`), während jede Tageszeile auf 2 Dezimalstellen gerundet ausgegeben wird (`std(z.std)`). Beispiel: Drei Schichten à 7 h 20 min (`7.3333… h`) erscheinen einzeln als `7.33 h`, summieren sich im Wochenkopf aber zu `22.00 h` statt `21.99 h`.

#### FG-017 – Tageszeile «Unbezahlt» zeigt gutgeschriebene Stunden statt leer/0 (bekannt: D1)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `tagZustand` (duplizierte Logik gegenüber `src/rechnen.js` · `monatsDaten`)
- **Zitat:** `const h = t.feiertag || t.typ === 'frei' ? gutschrift(t) : (wd >= 1 && wd <= 5 ? tagStunden() : 0);`
- **Auswirkung:** `tagZustand` berechnet die Tagesstunden unabhängig von `rechnen.js` und weist jedem Nicht-Arbeitstag ausser `frei` an Werktagen `tagStunden()` (7.40 h) zu. Ein Tag mit `typ === 'unbezahlt'` zeigt deshalb `7.40 h` in der Tageszeile, obwohl `monatsDaten` dafür 0 h gutschreibt (und stattdessen das Monatssoll reduziert) und `gutschrift(t)` in der Wochensumme ebenfalls 0 h addiert.

#### FG-018 – Künftiger Monat mit einzelnen Einträgen zeigt stark negatives Plan-Saldo (bekannt: D5)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/rechnen.js` · `saldoKachel`
- **Zitat:** `if (ym > hym) return hatEintraege(jahr, mi) ? {wert: M.saldo, notiz: 'Plan'} : {wert: null, notiz: ''};`
- **Auswirkung:** Sobald in einem künftigen Monat auch nur eine einzige Schicht eingetragen ist, rechnet `saldoKachel` den gesamten Monatssaldo (`Ist − volles Monatssoll`). Die Kachel zeigt dann z. B. `−140.00 h (Plan)`, was wie ein reales Defizit wirkt.

#### FG-019 – Monat vor Erfassungsbeginn summiert Feiertage in Wochen- und Tageszeilen (bekannt: D6)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `updateMonat` und `tagZustand`
- **Zitat:** `wsum[w].h += t.total + gutschrift(t);`
- **Auswirkung:** In Monaten vor `S.datenAb` (`M.leer === true`) sind `M.soll` und `M.saldo` korrekt `0`. Dennoch ruft `updateMonat` für jeden Tag `gutschrift(t)` und `tagZustand` auf, ohne `M.leer` abzufangen; Feiertage in diesen Monaten erscheinen daher mit `7.40 h` in der Tageszeile und in der Wochensumme.

---

### 2. Arithmetik, Rundung, Sonderwerte & Locale-sichere Serialisierung

- **Locale-Leak-Check (`AUTO-FUNC-PRESCAN`):** 0 Treffer bei `[Implizite Locale (Zahl/Datum)]`. Daten werden ausschliesslich als JS-Zahlen via `JSON.stringify` bzw. ISO-Strings (`YYYY-MM-DD`) serialisiert; keine Locale-Leaks in Persistenz oder Sync.
- **Division durch 0:** `ferienHtml` (`anspruchT ? ... : 0`) und `historie` (`hist.b ? hist.q/hist.b : 0`) sind geschützt. `stundenansatz()` teilt durch `P.wochenstunden`, was im UI durch `NIE_NULL` in `leseParameter` verhindert wird (bei ungeprüftem JSON-Import theoretisch erreichbar, siehe Pass 2B).

#### FG-020 – Parameteränderung gilt rückwirkend für das gesamte Jahr (bekannt: D3)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/rechnen.js` · `paramsFuer`
- **Zitat:** `Object.keys(S.jahre || {}).map(Number).filter(y => !isNaN(y) && y <= jahr).sort((a,b) => a-b)`
- **Auswirkung:** Lohnparameter werden nur pro Kalenderjahr (`S.jahre[JJJJ]`) gespeichert. Ändert sich Lohn oder Pensum mitten im Jahr (z. B. ab Juli), verändern sich alle bereits abgerechneten Monate desselben Jahres rückwirkend.

#### FG-021 – Pauschale Pause (0.50 h) wird auch bei kurzen Schichten voll abgezogen (bekannt: D15)
- **Nachweis:** `[Wahrscheinlich]`
- **Wo:** `src/rechnen.js` · `splitStunden`
- **Zitat:** `const p = P.pause; const pN = Math.min(nRaw, p), pA = Math.min(aRaw, p - pN), pNt = Math.min(ntRaw, p - pN - pA);`
- **Auswirkung:** Jede Schicht verliert pauschal `P.pause` (0.50 h), selbst wenn sie nur 30 Minuten oder 2 Stunden dauert (eine 30-Minuten-Schicht ergibt 0.00 h). Laut Steckbrief eine unbestätigte Annahme von Yannic – muss anhand eines echten Coop-Monatsjournals mit kurzer Schicht geprüft werden.

---

### 3. Datum, Zeit & Periodengrenzen

- `ostern(y)`, `feiertage(y)`, `kw(d)` (via `Date.UTC`), `addDays(d, n)` und Monatslängen (`new Date(jahr, mi+1, 0).getDate()`) behandeln Schaltjahre, Monats- und Jahreswechsel sowie DST korrekt.
- `tagDaten` erzeugt Daten mit `new Date(dateStr + 'T00:00:00')` in lokaler Zeit (kein UTC-Off-by-one-Tag). Geprüft: kein Fund in `src/rechnen.js`.

---

### 4. Clamping / Capping (`AUTO-FUNC-PRESCAN`)

Alle 16 Pre-Scan-Treffer in `src/main.js`, `src/parameter.js` und `src/rechnen.js` wurden einzeln geprüft:
- **Visuelle Balken-Deckelung (korrekt):** `src/main.js:703` (`const quote = Math.min(100, anspruchT ? J.ferienTage/anspruchT*100 : 0)`) deckelt nur die Balkenbreite auf 100 %, während «Bezogen» und «Rest» (auch negativ in Rot) exakt ungedeckelt angezeigt werden.
- **Tariftabellen-Deckelung:** `src/rechnen.js:56` (`Math.min(T.length - 1, Math.ceil((brutto - 1650) / 50))`) kappt den Quellensteuersatz ab CHF 10'000 Brutto auf die höchste Tabellenstufe (16.59 % für 2026 / 16.45 % für 2027).
- **Übrige 14 Treffer:** Jahr-Untergrenze (`minJahr`), Viewport-/Scroll-Grenzen, PK-Regel (`Math.max(..., 2/3)`), Zeitintervall-Schnitte in `splitStunden`, `soz >= 0` bei historischen Abrechnungen – alle fachlich korrekt.

---

### 5. Konkreter 4-Fälle-Zahlen-Stresstest & Klartext-Formel-Spiegel

*(Rechnung mit fiktiven Beispielwerten: Vollzeitlohn 5'000.00, Pensum 80 % → Monatslohn 4'000.00, Wochenstunden 41 → Tagessoll `r2(41/5*0.8) = 6.56 h`, Pause 0.50 h, Stundenansatz `r2(5000 / (41 * 365.25/7/12)) = 28.05`, Satz Abend 20 % = 5.61, Nacht 25 % = 7.01, Sonntag 50 % = 14.03.)*

#### 1. Schichtstunden & Zuschläge (`splitStunden`, `tagDaten`)
- **Klartext-Formel:** Normalstunden `[06:00–20:00]` (plus `[20:00–23:00]`, falls Ende `<= 21:30`), Abendstunden `[20:00–23:00]` (nur wenn Ende `> 21:30`), Nachtstunden `[00:00–06:00]` + `[23:00–24:00]`. Pause (`0.50 h`) wird in fester Reihenfolge von Normal → Abend → Nacht abgezogen. An Sonn-/Feiertagen zählen alle Netto-Stunden als Sonntagsstunden (Abend/Nacht = 0).
- **Fall A (Leer/Null):** `von=""`, `bis=""` oder `bis <= von` → `{n:0, a:0, nt:0}`, `total = 0`, `zuschlag = 0`.
- **Fall B (Normalfall):** Werktag `14:00–22:00` → `b > 21.5` (Abend aktiv): `nRaw = 6.0`, `aRaw = 2.0`, `ntRaw = 0`. Pause `0.5` von `nRaw` → `n = 5.5`, `a = 2.0`, `total = 7.5 h`, `abendStd = 2.0 h`.
- **Fall C (Extremwert / Kurze Schicht):** Werktag `21:45–22:15` (0.50 h) → `aRaw = 0.5`, Pause `0.5` von `aRaw` → `total = 0.00 h` (siehe `FG-021`). Sonntag `05:00–23:30` (18.5 h) → `total = 18.0 h`, `soFtStd = 18.0 h`, `abendStd = 0`, `nachtStd = 0`.
- **Fall D (Grenze):** Werktag `14:00–21:30` → `b > 21.5` ist `false` → `aRaw = 0`, `n = 7.0 h`, `abendStd = 0`. Werktag `14:00–21:31` → `b > 21.5` ist `true` → `aRaw = 1.5167 h`, `abendStd = 1.5167 h`.

#### 2. Monats-Zeitsaldo & Zeitkonto (`monatsDaten`, `zeitkonto`, `saldoKachel`, `kontoBis`)
- **Klartext-Formel:** `Soll = (Werktage Mo–Fr − unbezahlte Werktage) × Tagessoll`. `Feiertage = (Feiertage Mo–Sa) × Tagessoll`. `Absenzen = (Ferien Mo–Fr ohne Feiertag + Krankheit Mo–Fr ohne Feiertag) × Tagessoll`. `Nacht-Zeitgutschrift = Summe pro Schicht von round(nachtStd × 60 × 0.10) / 60`. `Saldo = Ist + Absenzen + Feiertage + Nacht-Zeitgutschrift − Soll`. `Zeitkonto = Summe aller Monatssalden ab zeitkontoAb`.
- **Fall A (Leer/Null):** Monat vor `datenAb` → `leer: true`, `soll = 0`, `saldo = 0`, `saldoKachel.wert = null`. Laufender Monat am 1. (Werktag) ohne Einträge → `saldoBis = 0 − 6.56 = −6.56 h`.
- **Fall B (Normalfall):** 20 Werktage (Soll `131.20 h`), 130.00 h Ist, 1 Feiertag am Werktag (`+6.56 h`) → `Saldo = 130 + 6.56 − 131.20 = +5.36 h`.
- **Fall C (Übererfüllung / Künftiger Monat):** Künftiger Monat mit 1 Schicht (`8.00 h`) bei 20 Werktagen → `Saldo = 8.00 − 131.20 = −123.20 h` (`Plan`, siehe `FG-018`).
- **Fall D (Gegenbewegung / Grenze):** Unbezahlt an Werktag → `wtage - 1` → `Soll` sinkt um `6.56 h`, `Saldo` unverändert `0.00 h` (aber Tageszeile zeigt fälschlich `6.56 h`, siehe `FG-017`). Feiertag am Samstag (26.12.2026) → `ftSa = 1`, `feiertagStd += 6.56 h`, kein Werktag-Soll → `+6.56 h`.

#### 3. Monatslohn, Abzüge & Auszahlungen (`monatsDaten`)
- **Klartext-Formel:** `Zuschläge = r5(r2(abend)×satzAbend) + r5(r2(nacht)×satzNacht) + r5(r2(soFt)×satzSonntag)`. `Brutto = r5(Grundlohn + 13. Lohn [nur Monat 11] + Sonder + FerienEntsch + Zuschläge)`. `Soz = r5(B×ahv) + r5(B×alv) + r5(B×nbu) + r5(B×ktg)`. `Steuer = r5(B × steuersatz(B, jahr))` (falls `qst`). `Netto = Brutto − Soz − PK − Steuer`. `Vorauszahlung (25.)` = gleiche Formel, aber nur mit Zuschlägen der Tage 1–15 und ohne `FerienEntsch`. `Rest (10.) = Netto − Vorauszahlung`.
- **Fall A (Leer/Null):** `monatslohn = 0`, keine Schichten → `Brutto = 0`, `PK = 0` (da `0 <= pkSchwelle`), `Steuer = 0`, `Netto = 0` (beim Kaltstart ohne Firebase-Daten als `CHF 0.00` sichtbar, siehe `FG-010`).
- **Fall B (Normalfall):** `Brutto = 4'000.00`, `Soz = 374.00`, `PK = 200.00`, `Steuer = 250.00` → `Netto = 3'176.00`. Keine Zuschläge nach dem 15. → `Vorauszahlung = 3'176.00`, `Rest = 0.00` (Rest ausgeblendet).
- **Fall C (Extremwert):** November mit 13. Monatslohn + Zuschlägen > `10'000.00` → `steuersatz` kappt bei letzter Tabellenstufe (`T[T.length-1]`).
- **Fall D (Gegenbewegung / Grenze):** Negative `ferienEntsch` (z. B. Korrektur `-200.00`) → `Brutto` kleiner als `vorBrutto` → `Restzahlung` wird negativ und wegen `chf()` mit Bindestrich statt `−` angezeigt.

#### 4. Ferien-Rest & Fortschrittsbalken (`ferienHtml`, `jahresDaten`)
- **Klartext-Formel:** `Anspruch = S.ferienJahr[Y] ?? P.ferienTage`. `Bezogen = Summe der Werktage (Mo–Fr ohne Feiertag) mit typ === 'ferien' im Jahr Y`. `Rest = Anspruch − Bezogen`. `Balkenbreite = min(100, Anspruch ? Bezogen / Anspruch × 100 : 0) %`.
- **Fall A (Leer/Null):** `Anspruch = 0`, `Bezogen = 0` → `Rest = 0 Tage`, `Balken = 0 %` (keine Division durch 0).
- **Fall B (Normalfall):** `Anspruch = 25`, `Bezogen = 10` → `Rest = 15 Tage`, `Balken = 40 %`.
- **Fall C (Übererfüllung > 100 %):** `Anspruch = 25`, `Bezogen = 27` → `Rest = −2 Tage` (rot), `Balken = 100 %` (visuell sauber gedeckelt, Zahl ungedeckelt).
- **Fall D (Grenze):** Ferien an einem Feiertag (z. B. Karfreitag) oder Samstag/Sonntag → zählt `0` Ferientage (`ferienWT` ignoriert Feiertage und Wochenende).

---

## Pass 2B: Listen-Logik, Entitäten-Semantik, CRUD-Kaskaden, Eingaben & Backup/Migration

### 1. Listen-, Sortier-, Gruppier- & Filter-Logik (inkl. Klartext-Listenregeln)

Alle 5 Listen der App wurden auf Sortierung, Tie-Breaker, Gruppierung, Rand-Einträge und Zähler/Summen geprüft:

1. **Kalenderwochen & Tageszeilen im Monat (`src/main.js` · `renderMonat` / `src/wochen.js` · `offeneWochen`):**
   - *Klartext-Regel:* Alle Tage `1..n` des gewählten Monats in chronologischer Reihenfolge, gruppiert nach ISO-Kalenderwoche (`kw(t.d)`). Liegen im laufenden Monat mindestens 2 volle Wochen vor der aktuellen Woche (`iHeute >= 2`), werden diese unter «Frühere Wochen» zusammengefasst. Standardmässig offen ist die aktuelle Woche, ab Freitag (Fr–So) zusätzlich die Folgewoche im selben Monat; in anderen Monaten sind alle Wochen zu.
   - *Prüfung:* Chronologische Sortierung und `<`/`<=`-Grenzen sind korrekt. Abweichungen bei Wochen-Zählern/Summen sind bereits in `FG-016` (Rundung), `FG-017` (Unbezahlt) und `FG-019` (Monat vor Erfassungsbeginn) erfasst.

2. **«Nächste Einsätze» (`src/main.js` · `renderNaechste`):**
   - *Klartext-Regel:* Nur im laufenden Monat (`istHeuteMonat()`), nicht bei `M.leer`/`M.historisch`. Sucht chronologisch 21 Tage ab heute (`off = 0..20`), nimmt höchstens 3 Tage mit `typ === 'arbeit'` und `t.total > 0`. Eine heutige Schicht wird übersprungen, sobald ihr Ende erreicht ist (`hhmm(en.b)*60 <= nowMin`). Der gesamte Block wird ausgeblendet, wenn der erste gefundene Einsatz bereits in einer geöffneten Woche im Monat sichtbar ist.
   - *Prüfung:* Filter, Sortierung und Ausblendlogik stimmen mit dem Domänen-Steckbrief überein. Fehlende Klickbarkeit ist bereits in `FG-003` erfasst.

3. **Übliche Schichten in der Tagesauswahl (`src/tage.js` · `ueblicheSchichten`):**
   - *Klartext-Regel:* Sucht bis 56 Tage (8 Wochen) vor dem gewählten Tag `ds` rückwärts nach vollständigen Arbeitsschichten (`HH:MM`, `b > v`, `t` leer oder `'arbeit'`). Gibt höchstens 3 eindeutige Schichten zurück: Platz 1 ist immer die jüngste Schicht (`letzteSchicht`), Plätze 2–3 sind nach Häufigkeit absteigend sortiert; bei Gleichstand gewinnt deterministisch die jüngere Schicht (stabile Sortierung über Einfügereihenfolge der `Map`).
   - *Prüfung:* Sortierung, Tie-Breaker und Ausschluss von Absenzen/Fehlern sind sauber gelöst.

4. **Monatstabelle in «Jahr» (`src/main.js` · `renderJahr`):**
   - *Klartext-Regel:* Monate `0..11` des gewählten Jahres `ANSICHT.jahrTab` in chronologischer Reihenfolge; Monate mit `m.leer` werden ausgeblendet. Netto wird angezeigt, wenn `zaehltMonat(Y, i)` gilt (erreicht oder Einträge ausser `frei`); Zeitsaldo zusätzlich nur, wenn `!m.historisch` und `i <= kmi` (abgeschlossener oder vollständig erfasster Monat).
   - *Prüfung:* Keine Duplikate, keine Geister-Filter, konsistent mit den Kacheln.

5. **Abrechnungstabelle im Monat (`src/main.js` · `renderMonat`):**
   - *Klartext-Regel:* Feste Reihenfolge: `Abs.Entsch. Ferien`, danach 7 Vergleichsposten (`abend`, `nacht`, `soft`, `brutto`, `netto`, `vor`, `konto`).
   - *Prüfung:* Sichtbarkeit in leeren/historischen Monaten bereits in `FG-004` und Zeitkonto-Abweichung im laufenden Monat in `FG-015` erfasst.

---

### 2. Entitäten-Semantik, Vorzeichen & Mental-Model-Treue

#### FG-022 – Negative Beträge nutzen Bindestrich statt typografischem Minus «−» (bekannt: C8)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `chf`
- **Zitat:** `const chf = n => (n==null||isNaN(n)) ? '–' : n.toLocaleString('de-CH',{minimumFractionDigits:2,maximumFractionDigits:2});`
- **Auswirkung:** Während `std()` das Minuszeichen explizit durch `−` (`\u2212`) ersetzt, belässt `chf()` den Bindestrich `-`. Bei negativen Beträgen (z. B. negativer Restzahlung oder negativer `ferienEntsch`) weicht das Vorzeichen von Abzügen und Stundenwerten ab.

*Weitere Semantik-Prüfung:* Abzüge in «Lohnberechnung» und «Jahr» (`−` + Betrag), Differenzen in «Abrechnung prüfen» (`✓` grün / `+` bzw. `−` rot) sowie «Frei»-Markierung (zählt nicht als `hatEintraege`) sind konsistent. Die fehlerhafte Stundenanzeige bei «Unbezahlt» ist bereits unter `FG-017` dokumentiert.

---

### 3. CRUD-Lebenszyklus, Kaskaden, Eingabe-Randfälle & Backup/Import/Migration

#### FG-023 – JSON-Import prüft Struktur und Feldtypen nicht vor dem Überschreiben (bekannt: D12)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `renderParam` (`#imp`)
- **Zitat:** `if (!d || typeof d !== 'object' || (!d.S && !d.E && !d.A)){`
- **Auswirkung:** Der Import prüft nur, ob `d` ein Objekt mit mindestens einem der Schlüssel `S`, `E` oder `A` ist. Eine manipulierte oder fehlerhafte Datei (z. B. `{"E": []}` oder `{"S": {"wochenstunden": 0}}`) überschreibt den Bestand lokal und in Firestore und kann `NaN`/`Infinity` in Berechnungen oder Laufzeitfehler auslösen.

#### FG-024 – `pruneAlt()` löscht Einträge vor `datenAb` nur lokal, nicht in Firestore (bekannt: D10)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `pruneAlt`
- **Zitat:** `Object.keys(E).forEach(k => { if (k < S.datenAb){ delete E[k]; w = true; } });`
- **Auswirkung:** Beim App-Start entfernt `pruneAlt()` Einträge vor `S.datenAb` aus dem lokalen `E`. Sobald Firestore danach die Collection `monate` synchronisiert, werden dieselben Einträge (falls in Firestore vorhanden) wieder in `E` geladen.

*Geprüft und sauber gelöst:*
- **Eingabe-Randfälle (`src/betrag.js` · `leseBetrag`, `src/parameter.js` · `leseParameter`):** Komma/Punkt, Apostroph `'`, typografisches `’`, geschütztes Leerzeichen, `CHF`, typografisches `−` und Coop-Minus hinten (`12.60-`) werden zuverlässig geparst; ungültige oder leere Parameter werden nicht als `0` gespeichert.
- **CRUD-Kaskaden & Backup/Restore (`src/main.js` · `zurueckholen`, `#rst`, `#imp`, `src/sicherung.js` · `abrechnungsMonate`):** Beim Wiederherstellen, Importieren und «Jahr leeren» werden sowohl alle alten und neuen `monate/`- als auch `abrechnung/`-Dokumente synchronisiert, sodass entfernte Monate auf dem zweiten Gerät nicht zurückkehren. Vor jedem Überschreiben wird automatisch gesichert; `migriere(S)` läuft nach jedem Laden/Import/Restore.

---

## Pass 3: Wording, Bedeutungs-Wahrheit, Terminologie, Schweizer «ss» & Lokalisierung

### 1. Wording-vs.-Code Wahrheitsprüfung

#### FG-025 – Bestätigungsdialog «Jahr leeren» verschweigt das Löschen der Abrechnungswerte (bekannt: C1)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `renderParam` (`#rst`)
- **Zitat:** `` `Alle Einträge für ${Y} löschen, auch auf dem anderen Handy.\n\nDer Stand wird vorher gesichert.`, ``
- **Auswirkung:** Der Dialog nennt nur «Einträge», der Code darunter löscht aber zusätzlich alle gespeicherten Abrechnungswerte (`A`) des gesamten Jahres und überschreibt sie in Firestore. Nutzer rechnen nicht damit, dass erfasste Abrechnungsdaten mitgelöscht werden.

#### FG-026 – Import-Dialog meldet «Neu: 0 Tageseinträge», obwohl bestehende Tage unverändert bleiben (bekannt: D11)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `renderParam` (`#imp`)
- **Zitat:** `const neu = d.E ? Object.keys(d.E).length : 0;`
- **Auswirkung:** Enthält eine Import-Datei nur Parameter (`S`) oder Abrechnungen (`A`), aber kein `E`, zeigt der Bestätigungsdialog «Neu: 0 Tageseinträge» (wirkt wie Löschen aller Tage), obwohl `if (d.E) E = d.E;` die bestehenden Tageseinträge unverändert lässt.

#### FG-027 – «Parameter zurücksetzen» nennt auch im ersten Jahr «Werte des Vorjahres» (bekannt: C12)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `renderParam` (`#pres`)
- **Zitat:** `` `Eigene Werte für ${Y} entfernen. Das Jahr übernimmt wieder die Werte des Vorjahres.`, ``
- **Auswirkung:** Für das erste geführte Jahr (`minJahr`, z. B. 2026) gibt es kein Vorjahr; `paramsFuer` fällt dort auf die Stamm-/Grundwerte in `S` zurück.

#### FG-028 – Label «Abend 20–23 Uhr» verschweigt die 21:30-Bedingung (bekannt: C13)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `renderParam` (Zuschläge) vs. `src/rechnen.js` · `splitStunden`
- **Zitat:** `${fld('zAbend','Abend 20–23 Uhr','','0.01','%')}`
- **Auswirkung:** Der Text suggeriert einen Zuschlag für jede Arbeit zwischen 20 und 23 Uhr. Tatsächlich rechnet `splitStunden` den Abendzuschlag nur, wenn die Schicht nach 21:30 Uhr endet (`const aok = b > 21.5 ? 1 : 0;`).

---

### 2. Terminologie-Konsistenz über die gesamte App

#### FG-029 – «Abs.Entsch. Ferien» in drei unterschiedlichen Schreibweisen (bekannt: C2)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `renderMonat` und `updateMonat`
- **Zitat:** `<tr><th scope="row">Abs.Entsch. Ferien</th>`
- **Auswirkung:** Derselbe Posten heisst in der Abrechnungstabelle «Abs.Entsch. Ferien», im zugehörigen `aria-label` «Abs.Entsch. Ferien / Feiertage» und in der Lohnberechnung «Abs.Entsch. Ferien/Feiertage».

#### FG-030 – «Krank» und «Krankheit» uneinheitlich verwendet (bekannt: C3)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `ARTEN` vs. `ARTNAME`
- **Zitat:** `const ARTEN = [['frei','Frei'],['ferien','Ferien'],['krankheit','Krank'],['unbezahlt','Unbez.']];`
- **Auswirkung:** In der Tagesauswahl heisst der Button «Krank», in der Tageszeile, der Kurzmeldung und der Ferienkarte hingegen «Krankheit».

#### FG-031 – «Schicht», «Einsatz» und «Eintrag» für dasselbe Konzept gemischt (bekannt: C4)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `renderNaechste`, `tagZeichnen`, `tagAuswahl`
- **Zitat:** `` `<div class="card naechste"><h2>Nächste Einsätze</h2><div class="daygrid">${nx}</div></div>` ``
- **Auswirkung:** Die App nutzt abwechselnd «Nächste Einsätze», «Schicht eintragen», «Eintragen» und «Eintrag löschen».

#### FG-032 – Wochenzeile meldet «prüfen», Tageszeile nennt konkreten Fehler (bekannt: C5)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `updateMonat` vs. `tagZustand`
- **Zitat:** `` el.innerHTML = (x.f ? `<i class="e">${x.f} prüfen</i>` : '') ``
- **Auswirkung:** Im Wochenkopf steht «1 prüfen», während die betroffene Tageszeile «Ende fehlt», «Beginn fehlt» oder «Endzeit zu früh» anzeigt.

---

### 3. Fehler-, Validierungs-, Bestätigungs- & Leerzustands-Texte

#### FG-033 – Anmeldung meldet jeden Nicht-Netzwerk-Fehler als falsches Passwort (bekannt: C11)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `initLogin`
- **Zitat:** `: 'Anmeldung fehlgeschlagen. E-Mail oder Passwort stimmt nicht.';`
- **Auswirkung:** Auch bei gesperrtem Konto wegen zu vieler Versuche (`auth/too-many-requests`) oder bei einem Serverfehler zeigt die App «E-Mail oder Passwort stimmt nicht.».

#### FG-034 – Import-Fehlermeldung verwendet technischen Begriff «JSON» (bekannt: C10)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `renderParam` (`#imp`)
- **Zitat:** `catch(e){ setStatus('Import fehlgeschlagen: kein gültiges JSON.'); return; }`
- **Auswirkung:** Verletzt die Alltagssprache-Regel (`CLAUDE.md`); für Nicht-Programmierer ist «kein gültiges JSON» unverständlich.

---

### 4. Sprachen, Schweizer «ss», Pluralisierung & Formate

**Pre-Scan-Auswertung (`AUTO-FUNC-PRESCAN`):**
- `[SZ (Eszett, inkl. Escapes)]`: 1 Treffer (`src/main.js:123` · `row`). Der Treffer liegt in einer Regex-Zeichenklasse (`/([A-Za-zÄÖÜäöüß]{4}| · )/`), nicht in einem sichtbaren UI-Text. Alle sichtbaren Texte nutzen korrekt Schweizer «ss» (0 Verstösse).
- `[Hardcoded UI Text (Web/XML)]`: 17 Treffer in `index.html` – beabsichtigt, da die App laut Steckbrief einsprachig (`de-CH`) ohne i18n-Schicht gebaut ist.
- `[Plural Hack (e)/(n) in Texten]`: 8 Treffer im Pre-Scan, alle False Positives (reguläre JS-Syntax). `tage = n => zahl(n) + (n === 1 ? ' Tag' : ' Tage')` ist korrekt.

#### FG-035 – Netto-Kachel nennt Auszahlungstage ohne Monat (bekannt: C6)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `kachelNetto`
- **Zitat:** `const note = !M.vorNetto ? '' : nb('25.: '+chf(M.vorNetto))`
- **Auswirkung:** «25.: … · 10.: …» lässt nicht erkennen, dass der 10. im Folgemonat liegt (z. B. «25.12. … · 10.1. …»).

#### FG-036 – Datumsformate über die App hinweg uneinheitlich (bekannt: C7)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `tagZeichnen`, `renderNaechste`, `bkDatum`, `renderMonat`
- **Zitat:** `` `${pad(d.getDate())}.${pad(d.getMonth()+1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}` ``
- **Auswirkung:** Die App mischt führende Nullen bei Tag und Monat (`01.01.2026` in `bkDatum`), Tag ohne / Monat mit Null (`1.01.` in `tagZeichnen`, `renderNaechste`, `spanne`) und ausgeschriebene Monate (`1. Januar` in `tagAuswahl`).

#### FG-037 – Geviertstrich «—» und Halbgeviertstrich «–» in Meldungen gemischt (bekannt: C9)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `SYNCTEXT` vs. `updateMonat` / `#imp` / `#rst`
- **Zitat:** `setStatus('Import erfolgreich — Stand vom ' + bkDatum() + ' gesichert.');`
- **Auswirkung:** `SYNCTEXT` nutzt den Halbgeviertstrich (`–`), während `mtax`, Import und «Jahr leeren» den Geviertstrich (`—`) verwenden.

#### FG-038 – Prozentwerte ohne Leerzeichen vor dem Prozentzeichen (bekannt: C14)
- **Nachweis:** `[Belegt]`
- **Wo:** `src/main.js` · `pct` und `renderParam`
- **Zitat:** `const pct = n => (n*100).toLocaleString('de-CH',{minimumFractionDigits:2,maximumFractionDigits:2}) + '%';`
- **Auswirkung:** Zeigt `80.00%` und `Vollzeitlohn (100%)` ohne Leerzeichen vor `%` (leichte Inkonsistenz zu den Eingabefeldern mit getrenntem Suffix `%`).