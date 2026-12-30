# Funktions-Audit Pesito – Claude (2027-q1)

Playbook: `docs/vorlagen/functional-audit-playbook.md` (v4.1). Branch `audit/func-2027-q1`, abgezweigt von `origin/main` @ `4b9c8d9` am 30.12.2026.
Stand: **Pass 0 erledigt, Steckbrief am 30.12.2026 bestätigt.** Nächster Schritt: Pass 1 auf Abruf. Nächste Fund-ID: `FC-001`.

<!-- START STECKBRIEF FÜR GEMINI -->
## Domänen-Steckbrief Pesito (bestätigt von Yannic am 30.12.2026)

| Bereich | Inhalt |
|---|---|
| Entitäten | Tageseintrag (Arbeit mit Beginn/Ende, Frei, Ferien, Krankheit, Unbezahlt); Monat; Lohnparameter pro Jahr; Abrechnungswerte pro Monat; eine Sicherung; Feiertage (berechnet, Kanton Bern) |
| Kennzahlen | Netto (Auszahlung am 25. als Vorauszahlung, Rest am 10.), Brutto, Zuschläge Abend/Nacht/Sonntag, Abzüge (Sozialversicherungen, Pensionskasse, Quellensteuer), Zeitsaldo Monat, Zeitkonto, Ferien bezogen/Rest, Krankheitstage |
| Ziele/Limits | Ferienanspruch pro Jahr; Soll 7.40 h je Werktag Mo–Fr, Sa/So ohne Soll; Grenzen 24 Nächte / 6 Sonntage werden heute nicht gerechnet |
| Listen/Perioden | Tage pro Kalenderwoche im Monat, «Frühere Wochen», «Nächste Einsätze» (höchstens 3, bis 21 Tage voraus), Monate im Jahr, Abrechnungstabelle pro Monat |
| Zustände Tag | leer → offen (vergangen, ohne Eintrag) → erfasst oder fehlerhaft (Beginn oder Ende fehlt, Ende vor Beginn) |
| Zustände Monat | vor Erfassungsbeginn (leer) / historisch (Werte direkt aus der Abrechnung) / vergangen / laufend («bis heute») / künftig («Plan») |
| Rollen | Zwei gleichberechtigte Konten, beide lesen und schreiben, sonst niemand; Nur-Lesen nur bei abgelehnter Berechtigung |
| Sync-Grenzen | Firebase Auth (E-Mail/Passwort) und Firestore-Echtzeit; lokaler Zwischenspeicher, offline nutzbar |
| Konfliktregel | Tag: letzte Änderung gewinnt pro Tag; Lohnparameter: letzte Änderung gewinnt für das ganze Parameter-Dokument; Abrechnung: pro Monat. Bestätigt als Soll (kommt selten bis nie vor) |
| Invarianten | Ende > Beginn; Schichten über Mitternacht kommen nie vor (Schichtende spätestens 23:30, Beginn frühestens 05:00), «Endzeit zu früh» ist darum richtig; Pause pauschal 0.50 h pro Schicht, auch bei kurzen Schichten (Annahme von Yannic, nicht zu 100 % belegt); Brutto und Zuschlagsbeträge auf 5 Rappen, Ansätze auf Rappen; Lohnparameter nie leer gespeichert, Lohn/Pensum/Wochenstunden/Lohnzahlungen nie 0 |
| Lohnregeln | Berechnung stimmt auf den Rappen mit den Coop-Abrechnungen und auf die Minute mit den Monatsjournalen; Feiertag Mo–Sa = ein Tagessoll gutgeschrieben; Nacht-Zeitgutschrift 10 % pro Schicht auf ganze Minuten gerundet; Zeitkonto ab 1.9.2026 bei 0; 13. Monatslohn im November; Quellensteuer nach Berner Tabelle des Jahres (ohne Tabelle: letzte frühere); Parameter pro Jahr, ein Jahr ohne eigene Werte übernimmt das Vorjahr |
| Zeitgesteuertes | N/A (keine Erinnerung, kein Widget, kein Hintergrund-Job); «heute» kommt aus der Geräteuhr |
| Kauf/Abo | N/A |
| Hardware/Sensoren | N/A (nur Android-Zurück-Taste) |
| Region/Sprache | de-CH, Kanton Bern, nur Deutsch; Beträge `5'294.05`, «CHF» nur in Kacheln, Abzüge mit Minus, Farbe nie allein |
<!-- ENDE STECKBRIEF FÜR GEMINI -->

---


## Pass 0

### 0.1 Aufräumen (Punkt 1)
- `docs/func-audit-master.md` existiert nicht (auch kein `func-audit-claude.md` oder `func-audit-gemini.md`). Nichts zu übertragen, nichts zu löschen.
- Kein früherer Branch `audit/func-…` vorhanden, darum ohne Endung `-b`.

### 0.2 Verbindliche Regeln und «Nicht umsetzen»-Grenzen (Punkt 2)
Gelesen: `CLAUDE.md`, `docs/entscheidungen.md`, `docs/ui-standards.md`, `docs/backlog.md`. Ein `README.md` gibt es nicht.

Geschäftsregeln (Soll):
- Berechnung stimmt auf den Rappen mit den Coop-Abrechnungen und auf die Minute mit den Monatsjournalen. Rechenregeln nur mit echter Abrechnung oder GAV ändern. [Doku: CLAUDE.md]
- Tagessoll 7.40 h je Werktag Mo–Fr, Sa/So ohne Soll; Feiertag Mo–Sa = ein Tagessoll gutgeschrieben; Nacht-Zeitgutschrift 10 % pro Schicht auf ganze Minuten gerundet; Zeitkonto ab 1.9.2026 bei 0. [Doku: entscheidungen.md 11.12.2026]
- 13. Monatslohn mit der Novemberabrechnung. [Doku: entscheidungen.md 11.12.2026]
- Quellensteuer nach Berner Tabelle des Jahres; ein Jahr ohne Tabelle nimmt die letzte frühere; neue Tabelle im Dezember per PR, kein Eingabefeld. [Doku: entscheidungen.md 17.12.2026]
- Lohnparameter gelten pro Jahr; ein Jahr ohne eigene Werte übernimmt das Vorjahr. Persönliche Werte nur in Firebase und auf dem Handy, Grundwerte im Code leer. [Doku: entscheidungen.md 16.12.2026]
- Eine Tagesänderung schreibt nur diesen Tag; Import, Zurückholen und «Jahr leeren» schreiben ganze Monate. [Doku: entscheidungen.md 16.12.2026]
- Sync-Symbol ● nach 3 s ohne Bestätigung; nur `permission-denied` schaltet auf Nur-Lesen. [Doku: entscheidungen.md 16.12.2026]
- Vorschlag in der Tageszeile = Schicht vom Vortag, sonst letzte davor (höchstens 8 Wochen). [Doku: entscheidungen.md 26.12.2026]
- Beträge `5'294.05` mit `tabular-nums`, «CHF» nur in Kacheln, Abzüge mit Minus, Farbe nie allein. [Doku: CLAUDE.md, entscheidungen.md 16.12.2026]
- Datenmodell nur mit Migration in `migriere()` und erhöhtem `S.v`; ein Update löscht nie Nutzerdaten. [Doku: CLAUDE.md]

Nicht umsetzen (entschieden):
- Keine zusätzlichen Hinweistexte und Felder (11.12.2026). Keine neuen Funktionen ohne ausdrücklichen Wunsch (17.12.2026), u. a. kein Mehrtages-Erfassen (X1), kein ✓/≠ im Jahr (X2), kein Widget, keine Erinnerung (26.12.2026).
- Export bleibt Textfeld, kein Datei-Export (16.12.2026). Keine Anpassung an grosse Systemschrift (17.12.2026). Keine Farbwelten (27.12.2026). Kein Neubau in Kotlin (16.12.2026).
- Abgelehnt am 23.12.2026: «Rest frei», Tipp auf «Monat» springt zu heute (später doch gebaut, T9), mehrere Sicherungen (heute Backlog Nr. 9), Export in die Zwischenablage, Kalender-Sync, Fingerabdruck-Sperre.
- Backlog Abschnitt D enthält 50+ unbestätigte Funde aus dem abgebrochenen Audit; sie werden ab Pass 1 neu geprüft und mit «bekannt: [alte ID]» vermerkt.

### 0.3 Domänen-Steckbrief, Entwurf (Punkt 3)
Bestätigte Fassung: siehe oben zwischen den Gemini-Markern.

| Bereich | Inhalt |
|---|---|
| Entitäten | Tageseintrag (Arbeit mit Beginn/Ende, Frei, Ferien, Krankheit, Unbezahlt) [Aus Code abgeleitet: `ARTEN`]; Monat; Lohnparameter pro Jahr; Abrechnungswerte pro Monat; Sicherung; Feiertag (berechnet, Kanton Bern) [Doku: CLAUDE.md] |
| Kennzahlen | Netto (mit Auszahlung am 25. und Rest am 10.), Brutto, Zuschläge Abend/Nacht/Sonntag, Abzüge (Sozial, PK, Quellensteuer), Zeitsaldo Monat, Zeitkonto, Ferien bezogen/Rest, Krankheitstage [Doku: entscheidungen.md 16.12.2026] |
| Ziele/Limits | Ferienanspruch pro Jahr; Soll 7.40 h je Werktag [Doku]; Grenzen 24 Nächte / 6 Sonntage werden nicht gerechnet [Doku: backlog.md F5] |
| Listen/Perioden | Tage pro Kalenderwoche im Monat, «Frühere Wochen», «Nächste Einsätze» (3, höchstens 21 Tage voraus), Monate im Jahr, Abrechnungstabelle [Aus Code abgeleitet] |
| Zustände Tag | leer → offen (vergangen, ohne Eintrag) → erfasst / fehlerhaft (Beginn oder Ende fehlt, Ende vor Beginn) [Aus Code abgeleitet: `tagZustand`] |
| Zustände Monat | vor Erfassungsbeginn (leer) / historisch (Werte direkt aus Abrechnung) / vergangen / laufend («bis heute») / künftig («Plan») [Aus Code abgeleitet: `saldoKachel`, `monatsDaten`] |
| Rollen | Zwei gleichberechtigte Konten, beide lesen und schreiben; sonst niemand [Doku: CLAUDE.md, `firebase/firestore.rules`]; Nur-Lesen nur bei abgelehnter Berechtigung [Doku] |
| Sync-Grenzen | Firebase Auth (E-Mail/Passwort) und Firestore-Echtzeit; lokaler Zwischenspeicher, offline nutzbar [Doku: CLAUDE.md] |
| Konfliktregel | Tag: letzter Schreiber gewinnt pro Tag; Parameter: letzter Schreiber gewinnt fürs ganze Dokument; Abrechnung: pro Monat [Aus Code abgeleitet: `saveTag`, `saveSettings`, `saveAbr`] |
| Invarianten | Ende > Beginn (sonst Fehler, keine Schichten über Mitternacht) [Aus Code abgeleitet: `splitStunden`]; Brutto auf 5 Rappen, Ansätze auf Rappen [Aus Code abgeleitet: `r5`, `r2`]; Pause 0.50 h pro Schicht pauschal [Aus Code abgeleitet: `splitStunden`, Backlog D15]; Parameter nie leer gespeichert, Lohn/Pensum/Wochenstunden nie 0 [Aus Code abgeleitet: `leseParameter`] |
| Zeitgesteuertes | N/A (keine Erinnerung, kein Widget, kein Hintergrund-Job) [Doku: entscheidungen.md 26.12.2026]; «heute» wird bei jedem Neuaufbau aus der Geräteuhr gelesen [Aus Code abgeleitet] |
| Kauf/Abo | N/A |
| Hardware/Sensoren | N/A (nur Android-Zurück-Taste über `@capacitor/app`) |
| Region/Sprache | de-CH, Kanton Bern, nur Deutsch, keine Übersetzungen [Doku: CLAUDE.md] |

### 0.4 Test-Status (Punkt 4)
`npm ci` und `npm test` am 30.12.2026: **9 Testdateien, 96 Tests, alle grün** (Vitest 5.1.2).

| Datei | Tests | prüft |
|---|---|---|
| `test/rechnen.test.js` | 37 | `src/rechnen.js`: Monatsdaten, Zuschläge, Steuersatz, Feiertage, Zeitkonto, Saldo-Kachel |
| `test/tage.test.js` | 13 | Speichern pro Tag, Übernehmen von Monaten (`uebernimmMonat`, `setzeTag`, `tagWert`) |
| `test/parameter.test.js` | 11 | Grundwerte, `migriere()`, `leseParameter()` |
| `test/vorschlag.test.js` | 8 | `letzteSchicht`, `ueblicheSchichten` |
| `test/betrag.test.js` | 7 | `leseBetrag` («12.60-») |
| `test/sicherung.test.js` | 7 | Sicherung vor Parameteränderung, betroffene Abrechnungsmonate |
| `test/sync.test.js` | 5 | Sync-Symbol |
| `test/wochen.test.js` | 5 | offene Wochen |
| `test/zurueck.test.js` | 3 | Ziel der Zurück-Taste |

Offensichtliche Lücken (Prio für spätere Passes):
1. **`src/main.js` (1440 Zeilen) hat keinen einzigen Test.** Darin liegen Tageszustand und Stundenanzeige (`tagZustand`, `gutschrift`), Abgleich mit der Abrechnung (`abgleich`), Kachel-Logik, Import, Export, Zurückholen, «Jahr leeren», Parameter zurücksetzen und der Sync-Empfang (`startSync`).
2. Ohne Test in `src/rechnen.js`: `jahresDaten` (Netto im Jahr, Hochrechnung), `zaehltMonat`, `vollstaendig`, `qstPflichtig`, `sonder13`, `pkAbzug`, `versicherterLohn`, `kw`.
3. Kein Test für Export → Import → gleiche Monate und gleiches Zeitkonto (Rundreise).
4. Keine UI- oder Ende-zu-Ende-Tests; Firebase-Verhalten (offline, zwei Handys) nur über die Hülle in `test/tage.test.js`.

### 0.5 App-Inventar (Punkt 5)

Die App hat keinen Router; Screens sind drei `<section>` in `index.html`, umgeschaltet von `zeigeTab(tab)` in `src/main.js`. Alle Dialoge laufen über ein einziges Bottom-Sheet (`#sheet`, Funktion `dialog()`).

**Screens und Tabs**

| Screen | Element / Funktion | Parameter | Inhalt |
|---|---|---|---|
| Monat | `#tab-monat`, `renderMonat()`, `updateMonat()` | `ANSICHT.jahr`, `ANSICHT.monat`, `ANSICHT.wochen[JJJJ-MM]` | Kacheln Netto und Zeitsaldo, «Nächste Einsätze», Wochen als Klappblöcke mit Tageszeilen, «Frühere Wochen», Klappblöcke Lohnberechnung, Arbeitszeit, Abrechnung prüfen (nur bis laufender Monat) |
| Jahr | `#tab-jahr`, `renderJahr()`, `ferienHtml()` | `ANSICHT.jahrTab` | Kacheln Netto und Zeitkonto, Tabelle «Monate» (Tipp öffnet Monat), Ferien, Klappblock «Brutto und Abzüge (Hochrechnung)» |
| Einstellungen | `#tab-einst`, `renderParam()`, `renderDarstellung()` | `ANSICHT.jahrTab` (geteilt mit Jahr) | Lohnparameter mit Jahrwahl (Lohn und Pensum, Zuschläge, Sozialversicherungen, Pensionskasse, Ferien), Darstellung (System/Hell/Dunkel), Daten (Export, Import, Sicherung zurückholen, Parameter zurücksetzen, Letzte Sicherung, Jahr leeren), Konto und Abmelden |
| Anmeldung | `#login`, `initLogin()`, `loginZeigen()` | – | E-Mail, Passwort, Fehlertext |

**Kopf und Navigation**: Kopftitel, ‹ › mit `monatSchritt()` / `jahrTabSchritt()` (`kprev`, `knext`), Sync-Punkt ● (`syncpunkt`), Navigationsleiste unten (`nav-monat`, `nav-jahr`, `nav-einst`; zweiter Tipp auf Monat = `zuHeute()`), Wischen zwischen Monaten, Android-Zurück (`zurueckZiel()` in `src/zurueck.js`).

**Sheets und Dialoge** (alle über `dialog()`)

| Dialog | Auslöser | Funktion |
|---|---|---|
| Tagesauswahl | Tipp auf Tageszeile oder › | `tagAuswahl(ds)` mit übliche Schichten, «Andere Zeit» (`felderVerbinden`), Arten Frei/Ferien/Krank/Unbez., «Eintrag löschen» |
| Daten exportieren | `#exp` | Textfeld mit `JSON.stringify({S, E, A})` |
| Daten importieren | `#imp` | Textfeld, «Datei wählen» (`#impfile`), danach Bestätigung |
| Bestätigungen | `bestaetigen()` | Import, Sicherung zurückholen, Parameter JJJJ zurücksetzen, Jahr JJJJ leeren, Abmelden |
| Kurzmeldung | `snackbar()` / `setStatus()` | mit «Rückgängig» bei Tagesänderungen (`tagSetzen`) |

**Datenquellen und Stores**

| Quelle | Ort | Inhalt |
|---|---|---|
| `S` (Parameter) | Firestore `settings/main`, `localStorage` `LSKEY` | Grundwerte `DEFAULTS` + `jahre`, `historie`, `sonder`, `ferienEntsch`, `ferienJahr`, `qstBis`, `zeitkontoAb`, `datenAb`; Migration `migriere()` (`S.v` = 8) |
| `E` (Tage) | Firestore `monate/JJJJ-MM` (`entries`), `localStorage` | `{t, v, b}` pro Tag; Schreiben pro Tag `setzeTag` (`src/firebase.js`), ganze Monate `saveMonth` |
| `A` (Abrechnung) | Firestore `abrechnung/JJJJ-MM`, `localStorage` | Abend, Nacht, Sonntag, Brutto, Netto, Vorauszahlung, Zeitkonto |
| Sicherung | Firestore `sicherung/auto`, `localStorage` `lohnapp-backup` | ein Stand `{ts, grund, S, E, A}` |
| Darstellung | `localStorage` `UIKEY` | System/Hell/Dunkel, nur pro Handy |
| Rechenkern | `src/rechnen.js` | `monatsDaten`, `jahresDaten`, `saldoKachel`, `zeitkonto`, `kontoBis`, Steuertarife `TARIFE` |
| Hilfsmodule | `src/tage.js`, `src/betrag.js`, `src/parameter.js`, `src/sicherung.js`, `src/sync.js`, `src/wochen.js`, `src/zurueck.js` | siehe Test-Status |
| API-Client | `src/firebase.js` | `startFirebase`, `wrap`, `signIn`, `signOutUser`, `onUser` |
| Export | Textfeld im Dialog «Daten exportieren» | kein Datei-Export |

**Wichtigste Nutzerreisen (Core Journeys)**

1. Schicht erfassen: Monat → leere Tageszeile → Vorschlag-Pille oder Tagesauswahl → Kurzmeldung mit «Rückgängig» → Woche, Kacheln, Arbeitszeit und Lohnberechnung rechnen neu → Firestore pro Tag.
2. Andere Zeit eintippen: Tagesauswahl → «Andere Zeit» → Beginn und Ende (`parseZeit`, `autoFormat`) → Fertig.
3. Frei, Ferien, Krank, Unbezahlt setzen oder Eintrag löschen: Tageszeile «Frei» oder Tagesauswahl → Gutschrift und Soll ändern sich → Ferien-Rest im Jahr.
4. Abrechnung abgleichen: Monat (Vormonat) → «Abrechnung prüfen» → Werte eintippen (`leseBetrag`) → ✓ oder Differenz.
5. Monat und Jahr prüfen: Kacheln Netto und Zeitsaldo, Jahr → Monatstabelle → Tipp öffnet den Monat → Zurück.
6. Lohnparameter für ein neues Jahr ändern: Einstellungen → Jahr wählen → Feld ändern → Sicherung (alle 10 Min.) → alle Monate des Jahres rechnen neu; «Parameter JJJJ zurücksetzen».
7. Sicherung und Wiederherstellung: Export als Text, Import aus Text oder Datei, «Sicherung zurückholen», «Jahr leeren».
8. Zwei Handys gleichzeitig, offline und wieder online: Änderungen pro Tag, Sync-Punkt ●, Nur-Lesen bei abgelehnter Berechtigung.
9. Anmelden und Abmelden: Anmeldemaske → Fehlertexte → Daten laden; Abmelden mit Bestätigung.

### 0.6 Antworten von Yannic zum Steckbrief (30.12.2026)
1. Schichten über Mitternacht kommen nie vor (Ende spätestens 23:30, Beginn frühestens 05:00). «Endzeit zu früh» ist richtig.
2. Pause: Yannic geht davon aus, dass es immer 30 Minuten sind, auch bei kurzen Schichten, ist aber nicht zu 100 % sicher. Gilt als Soll, bleibt mit Backlog D15 prüfbar.
3. Konfliktregel «letzte Änderung gewinnt» (pro Tag, Parameter als Ganzes) ist in Ordnung, kommt selten bis nie vor.
Die übrigen [Aus Code abgeleitet]-Regeln gelten mit der Bestätigung des Steckbriefs als Soll.
