# Funktions-Audit Pesito – Claude (2027-q1)

Playbook: `docs/vorlagen/functional-audit-playbook.md` (v4.1). Branch `audit/func-2027-q1`, abgezweigt von `origin/main` @ `4b9c8d9` am 30.12.2026.
Stand: **Pass 0 und Pass 1 erledigt, Steckbrief am 30.12.2026 bestätigt.** Nächster Schritt: Pass 2A. Nächste Fund-ID: `FC-022`.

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

---

## Pass 1: Klick-zu-Wirkung, Seiten-Übergänge, State-Sync, OS-Einstiege und Netzwerk/Auth-Resilienz

Stand 30.12.2026, Agent claude, Branch `audit/func-2027-q1`. Kein App-Code geändert. `npm test`: 9 Dateien, 96 Tests grün.
Vorgehen: Jede Interaktion aus dem Inventar (Pass 0.5) vom Element über den Handler bis `push`/`saveTag`, Firestore-Empfang (`startSync`) und Neuaufbau (`neuAufbauen`, `zeigeTab`) verfolgt. Ein `AUTO-FUNC-PRESCAN` liegt nicht vor; leere `catch`-Blöcke, leere Fehler-Handler und `TODO` per Suche geprüft (kein `TODO`/`FIXME` im Code; leere `catch` nur bei `localStorage` und `SystemBars`, unkritisch; leere Fehler-Handler siehe FC-015).
Funde mit «bekannt: …» stehen schon in `docs/backlog.md` Abschnitt D und wurden hier neu am Code geprüft.

### 1.1 Neue Funde

**FC-001** · [Wahrscheinlich] · Sync / Datenverlust · `src/main.js` `startSync` (Empfang `settings/main`), `src/firebase.js` `wrap`
- Zitat: `else if (!settingsSeen && CANWRITE){ db.doc('settings/main').set({S}).catch(()=>{}); }`
- Zitat: `const snapDoc = s => ({exists: s.exists(), data: () => s.data()});`
- Heute: Meldet der erste Empfang «Parameter-Dokument gibt es nicht», schreibt die App ihre eigenen Parameter auf den Server. Ob die Meldung vom Server oder nur aus dem leeren Zwischenspeicher kommt, kann die App nicht unterscheiden, weil die Hülle `wrap` die Herkunft (`metadata.fromCache`) weglässt. Auf einem frisch installierten Handy (oder nach «Speicher löschen» in Android) sind die Parameter noch die leeren Grundwerte (Lohn 0, keine Jahreswerte, keine Historie). Bricht das Netz direkt nach der Anmeldung ab, liefert Firestore aus dem leeren Zwischenspeicher «nicht vorhanden» [Wahrscheinlich, Firestore-Verhalten offline], und die leeren Grundwerte ersetzen beim nächsten Netz die echten Parameter beider Handys. Vorher wird nichts gesichert; `sicherung/auto` bleibt nur erhalten, solange niemand etwas anderes sichert.
- Soll: Nur schreiben, wenn der Server bestätigt, dass das Dokument fehlt (Empfang nicht aus dem Zwischenspeicher), sonst auf den nächsten Empfang warten.
- Gerätetest: Testkonto oder Kopie des Firebase-Projekts nötig; nicht mit echten Daten prüfen.

**FC-002** · [Belegt] · Sync · `src/main.js` `saveTag`, `push`, `startSync`
- Zitat: `if (!DB || !CANWRITE) return;`
- Heute: Die App zeigt beim Start sofort den lokalen Stand und ist bedienbar, bevor die Anmeldung zurückmeldet (`onUser` → `startSync` setzt erst dann `DB`). Wer in diesem Moment (kurz nach dem Öffnen) eine Schicht einträgt oder einen Wert ändert, speichert nur lokal: `saveTag` und `push` schicken nichts an Firestore, und der Tag kommt nicht in `OFFEN`. Der erste Empfang von `monate` (`uebernimmMonat`) bzw. `settings/main` ersetzt den Monat bzw. die Parameter danach mit dem Serverstand; die Eingabe verschwindet wieder. Das Zeitfenster ist kurz (Laufzeit, auf dem Handy nicht gemessen), der Ablauf im Code ist eindeutig.
- Soll: Änderungen vor der Verbindung werden nachgeschickt, sobald `DB` steht (oder die Eingabe ist bis dahin gesperrt).

**FC-003** · [Belegt] · Verdrahtung · `src/main.js` Wischen (`touchstart`/`touchend`), `tagAuswahl`, `auswahlNachfuehren`
- Zitat: `if (ev.target.closest('input, select, textarea, header.top, nav.bnav, .snack, .login')) return;`
- Heute: Das Wischen nach links/rechts ist im offenen Fenster (`#sheet`) nicht ausgeschlossen. Wischt man in der Tagesauswahl waagrecht (z. B. über die Schicht-Knöpfe), wechselt dahinter der Monat. Das Fenster bleibt offen und gehört weiter zum alten Tag; die Stunden neben dem Titel ziehen nicht mehr nach, weil `updateMonat` die Zeile im neuen Monat nicht findet. Nach dem Schliessen steht man in einem anderen Monat. Die Eingabe selbst landet am richtigen Tag.
- Soll: Bei offenem Fenster kein Monatswechsel durch Wischen (`.sheet` in die Ausschlussliste).

**FC-004** · [Belegt] · Verdrahtung / Sync · `src/main.js` `applyReadOnly`, `renderParam` (`#imp`, `#rst`, `#pres`), `push`
- Zitat: `if (!el.closest('#tab-einst') || el.dataset.p) el.disabled = true;`
- Heute: Bei Nur-Lesen sperrt die App nur Eingabefelder. «Daten importieren», «Jahr JJJJ leeren» und «Parameter JJJJ zurücksetzen» bleiben bedienbar, ändern die Daten auf diesem Handy und melden «Import erfolgreich» bzw. «Jahr geleert», obwohl `push` bei `!CANWRITE` nichts an den Server schickt. Nur «Sicherung zurückholen» ist gesperrt. Nur-Lesen entsteht nur bei `permission-denied` (z. B. falsches Konto), darum selten. Verwandt mit bekannt: D9 (FC-014), aber andere Ursache.
- Soll: Bei Nur-Lesen sind alle Knöpfe gesperrt, die Daten ändern, wie «Sicherung zurückholen».

**FC-005** · [Belegt] · Daten / Fehler-Korrektur · `src/sicherung.js` `parameterSicherungFaellig`, `src/main.js` `renderParam` (Parameterfeld `change`), `startSync` (Empfang `sicherung/auto`)
- Zitat: `if (!backup || backup.grund !== GRUND_PARAMETER) return true;`
- Heute: Es gibt nur eine Sicherung. Nach «Daten importieren», «Jahr leeren» oder «Sicherung zurückholen» ersetzt schon die nächste Änderung eines Lohnparameters diese Sicherung durch den Stand danach (anderer Grund = sofort neu sichern; so auch im Test `test/sicherung.test.js` festgehalten). Ändert das andere Handy einen Parameter, übernimmt dieses Handy dessen neuere Sicherung ebenfalls. Ein versehentlicher Import oder ein versehentlich geleertes Jahr lässt sich dann nicht mehr zurückholen. Verwandt mit Backlog Nr. 9 (mehrere Sicherungen, offen).
- Soll: Eine Sicherung vor Import, Leeren oder Zurückholen wird nicht von einer Routine-Sicherung vor einer Parameteränderung ersetzt (z. B. Parameter-Sicherung nur, wenn die letzte Sicherung selbst eine Parameter-Sicherung oder älter als X ist). Entscheid nötig zusammen mit Backlog Nr. 9.

**FC-006** · [Wahrscheinlich] · Verdrahtung / Doppeltipp · `src/main.js` `renderParam` (`#imp`), `dialog`, `bestaetigen`
- Zitat: `{label: 'Importieren', art: 'haupt', wert: true}]});`
- Heute: Nach «Importieren» im ersten Fenster öffnet die Bestätigung ohne Pause (nur `JSON.parse` dazwischen). Die Knöpfe teilen sich die Breite: im ersten Fenster drei (Importieren = rechtes Drittel), in der Bestätigung zwei (Importieren = rechte Hälfte). Ein Doppeltipp auf «Importieren» trifft darum wahrscheinlich gleich den roten Knopf der Bestätigung, und der Import überschreibt die Daten beider Handys ohne echte Bestätigung. Abgefedert durch die Sicherung vor dem Import (aber siehe FC-005). Ob der zweite Tipp das neue Fenster trifft, hängt von der Tipp-Geschwindigkeit ab.
- Soll: Bestätigungsknöpfe reagieren erst nach einer kurzen Sperrzeit, oder der Bestätigen-Knopf steht nicht an derselben Stelle.

**FC-007** · [Belegt] · State-Sync / Zeit · `src/main.js` `visibilitychange`, `renderMonat`
- Zitat: `if (document.hidden || h === standTag || feldAktiv()) return;`
- Heute: Ein neuer Tag wird nur erkannt, wenn die App wieder sichtbar wird. Bleibt sie über Mitternacht im Vordergrund offen, bleiben die Markierung «heute», die offenen Wochen, «Nächste Einsätze» und «bis heute» beim alten Tag, bis man etwas ändert oder den Screen wechselt. Praktisch selten (Schichten enden spätestens 23:30), darum nur Feinschliff.
- Soll: Beim Datumswechsel im Vordergrund gleich neu aufbauen wie beim Zurückkommen.

**FC-008** · [Nicht beurteilbar] · Auth / Sync · `src/main.js` `initLogin` (Abmelden), `stopSync`
- Zitat: `if (out) out.onclick = async () => {`
- Heute: Abmelden fragt nur nach Bestätigung und warnt nicht, wenn das Symbol ● zeigt, dass Änderungen noch nicht beim Server sind. Ob Firestore diese Änderungen nach dem Abmelden behält und bei der nächsten Anmeldung desselben Kontos nachschickt oder verwirft, ist am Code nicht sichtbar (Verhalten der Firebase-Bibliothek). Verwandt mit bekannt: D13 (FC-016).
- Soll: Abmelden mit ausstehenden Änderungen nennt das im Bestätigungstext, oder es ist belegt, dass nichts verloren geht.
- Gerätetest: Flugmodus, Schicht eintragen (● erscheint), abmelden, mit Netz wieder anmelden: Ist die Schicht noch da und auf dem anderen Handy sichtbar?

### 1.2 Bekannte Punkte, neu geprüft

**FC-009** · [Belegt] · Navigation · bekannt: A1 · `src/zurueck.js` `zurueckZiel`, `src/main.js` `renderJahr` (Tipp auf Monat)
- Zitat: `if (!login && tab !== 'monat') return 'monat';`
- Heute: Öffnet man im Screen «Jahr» einen Monat, steht die App auf «Monat»; die Zurück-Taste schickt die App dann in den Hintergrund statt zurück zu «Jahr». Bestätigt.
- Soll: wie Backlog A1.

**FC-010** · [Belegt] · Verdrahtung / Doppeltipp · bekannt: D17 · `src/main.js` `tagKlick`, `tagZeichnen`
- Zitat: `` h = gesperrt ? `<div class="zeile">${inhalt}</div>` : `<button class="zeile" data-auf>${inhalt}</button>`; ``
- Heute: Ein Tipp auf «Frei» oder die Vorschlag-Pille baut die Zeile sofort als Knopf `data-auf` neu; ein zweiter Tipp an derselben Stelle öffnet die Tagesauswahl. Bestätigt.
- Soll: wie Backlog D17.

**FC-011** · [Belegt] · Verdrahtung / Fehler-Korrektur · bekannt: D18 · `src/main.js` `felderVerbinden`
- Zitat: `el.addEventListener('blur', () => commit(el, false));`
- Heute: Eine halb getippte Zeit (z. B. «1») wird beim Verlassen des Feldes gespeichert, auch wenn das Fenster durch Tippen daneben oder die Zurück-Taste schliesst (`sheetFertig` setzt den Fokus zurück, das Feld verliert ihn und speichert «01:00»). `tagSetzen` läuft dabei ohne Kurzmeldung, also ohne «Rückgängig». Bestätigt.
- Soll: wie Backlog D18.

**FC-012** · [Belegt] · Verdrahtung · bekannt: L20 · `src/main.js` `renderNaechste`
- Zitat: `` ? `<div class="card naechste"><h2>Nächste Einsätze</h2><div class="daygrid">${nx}</div></div>` ``
- Heute: Die Zeilen in «Nächste Einsätze» haben denselben Aufbau wie die Tageszeilen, aber keinen Handler (`tagKlick` hängt nur an `#mdays`). Ein Tipp tut nichts. Bestätigt.
- Soll: wie Backlog L20.

**FC-013** · [Belegt] · State-Sync · bekannt: A5 · `src/main.js` `snackbar`, `zeigeTab`
- Zitat: `snackTimer = setTimeout(weg, aktion ? 6000 : 4000);`
- Heute: `zeigeTab` schliesst die Kurzmeldung nicht; «Rückgängig» bleibt bis 6 s nach dem Tabwechsel sichtbar. Geprüft: Das Rückgängig setzt auch dann den richtigen Tag zurück (`ds` und der alte Wert stehen im Handler fest), es geht also nichts schief, es ist nur verwirrend.
- Soll: wie Backlog A5.

**FC-014** · [Belegt] · Sync · bekannt: D9 · `src/main.js` `schreibFehler`
- Zitat: `CANWRITE = false; SYNC.zuruecksetzen(); applyReadOnly();`
- Heute: Lehnt der Server eine Änderung ab, schaltet die App auf Nur-Lesen, lässt die abgelehnte Änderung aber lokal stehen (auch im `localStorage`). Bestätigt.
- Soll: wie Backlog D9.

**FC-015** · [Belegt] · Sync / Fehlerzustand · bekannt: D8 · `src/main.js` `startSync` (Empfang `sicherung/auto` und `abrechnung`)
- Zitat: `}, () => {}));`
- Heute: Fehler beim Laden von Sicherung und Abrechnungswerten werden verschluckt; Parameter und Zeiterfassung melden sich dagegen mit einer Kurzmeldung. Bestätigt.
- Soll: wie Backlog D8.

**FC-016** · [Belegt] · Auth · bekannt: D13 · `src/main.js` `stopSync`, `onUser`
- Zitat: `subs = []; DB = null;`
- Heute: Abmelden beendet nur den Empfang. `localStorage` (`lohnapp-v2`, `lohnapp-backup`) bleibt voll, die Daten liegen hinter der Anmeldemaske. Bestätigt.
- Soll: wie Backlog D13.

**FC-017** · [Nicht beurteilbar] · Navigation / Datenverlust · bekannt: D19 · `src/main.js` `App.addListener('backButton')`, `zeigeTab`, `renderParam`
- Zitat: `else if (ziel === 'monat') zeigeTab('monat');`
- Heute: Steht der Cursor in einem Lohnparameter-Feld und man drückt Zurück, versteckt `zeigeTab` die Einstellungen, ohne das Feld vorher zu verlassen. Ob die WebView danach `change` auslöst (und der Wert gespeichert wird), hängt von der WebView ab. Bleibt Gerätetest.
- Soll: wie Backlog D19.

**FC-018** · [Belegt] · Leerzustand · bekannt: D7 · `src/main.js` `kachelNetto`, Start (`localLoad` → `renderAll`)
- Zitat: `return kpi('Netto', 'CHF '+chf(M.netto), note);`
- Heute: Ohne lokale Daten (erster Start, vor dem ersten Empfang) rechnet die App mit den leeren Grundwerten und zeigt «CHF 0.00» wie einen echten Wert. Bestätigt.
- Soll: wie Backlog D7.

**FC-019** · [Belegt] · Verdrahtung · bekannt: D2 · `src/main.js` `renderMonat` (Block «Abrechnung prüfen»)
- Zitat: `if (mk <= jetztMk)`
- Heute: Der Block erscheint auch im laufenden Monat, obwohl es dafür noch keine Abrechnung gibt; das Zeitkonto in der Spalte «App» ist dort ein anderer Wert als in der Kachel («bis heute»). Bestätigt.
- Soll: wie Backlog D2.

**FC-020** · [Belegt] · Verdrahtung · bekannt: D6 · `src/main.js` `renderMonat`, `updateMonat` (Zweig `M.leer`)
- Zitat: `A[mk] = A[mk] || {};`
- Heute: In Monaten vor dem Erfassungsbeginn (`M.leer`) ist «Abrechnung prüfen» sichtbar und die Felder speichern Werte nach `abrechnung/JJJJ-MM`, obwohl die Spalte «App» nur «–» zeigt; Feiertage zählen in der Wochensumme mit (`gutschrift` prüft `leer` nicht). Bestätigt.
- Soll: wie Backlog D6.

**FC-021** · [Belegt] · State-Sync / Zeit · bekannt: A2 · `src/main.js` `visibilitychange`
- Zitat: `if (ANSICHT.tab === 'monat') zuHeute(); else neuAufbauen();`
- Heute: Kommt man an einem neuen Tag auf «Jahr» oder «Einstellungen» zurück, bleibt `ANSICHT.jahrTab` (Jahr und Lohnparameter) auf dem alten Jahr. Ergänzung zu A2: Auch der Monat-Screen bleibt dann beim zuletzt gezeigten Monat, `zuHeute` läuft nur, wenn man gerade auf «Monat» war. Bestätigt.
- Soll: wie Backlog A2, Monat-Screen eingeschlossen.

### 1.3 Geprüft und in Ordnung (Kandidaten für «Explizit entkräftet»)
- Doppeltipp auf Knöpfe im Fenster: Nach dem Schliessen hat `.sheet` ohne `.auf` `pointer-events:none` (`src/style.css`), ein zweiter Tipp auf denselben Knopf geht ins Leere. Ausnahme: direkt folgendes zweites Fenster (FC-006).
- Doppeltipp auf «Anmelden»: Knopf ist während der Anmeldung `disabled`.
- Rückkehr-Aktualisierung: `zeigeTab` baut den gezeigten Screen jedes Mal neu; Parameter-, Abrechnungs- und Tagesänderungen erscheinen in «Monat», «Jahr» und Einstellungen ohne Neustart. Empfang vom anderen Handy baut über `neuAufbauen` neu, aber erst, wenn kein Feld aktiv ist (`feldAktiv`), Tastatur und Eingabe bleiben erhalten.
- Eigenes Echo: Empfang von `settings/main`, `monate`, `abrechnung` baut nur neu, wenn sich etwas geändert hat (`gleich`). Tage mit eigener offener Änderung bleiben beim Empfang stehen (`OFFEN`, `uebernimmMonat`, getestet in `test/tage.test.js`).
- Idempotenz: Alle Schreibvorgänge sind `set` auf feste Pfade bzw. `mergeFields` auf `entries.<Tag>`; Wiederholungen erzeugen keine doppelten Datensätze. Kurz hintereinander geänderte Felder desselben Dokuments landen in einem Schreibvorgang (600 ms, `body()` erst beim Senden).
- Fehler-Korrektur Tag: Art, Zeit und Löschen sind in der Tagesauswahl jederzeit änderbar; jede Änderung über Pille, «Frei» oder Auswahl hat «Rückgängig» (Ausnahme FC-011). Lohnparameter: leer oder ungültig wird nicht gespeichert, der alte Wert kommt zurück (`leseParameter`, `defaultValue`).
- Gesperrte Monate: Vor dem Erfassungsbeginn, in Monaten aus der Historie und bei Nur-Lesen sind Tageszeilen keine Knöpfe; `tagKlick` prüft zusätzlich `CANWRITE`. «Sicherung zurückholen» ist ohne Sicherung oder bei Nur-Lesen gesperrt. ‹ im Kopf und in den Lohnparametern ist im ersten Jahr gesperrt.
- Zurück-Taste: Offenes Fenster schliesst zuerst, sonst «Monat», sonst Hintergrund (getestet in `test/zurueck.test.js`); keine Schleife möglich.
- Wechsel von Jahr und Monat: «Jahr» und Lohnparameter teilen `ANSICHT.jahrTab` wie entschieden (16.12.2026); der Monat-Screen bleibt davon unberührt.

### 1.4 OS-Einstiege, Netzwerk/Auth, Zeitgesteuertes
- Deep Links, Push, Widget, App-Links: N/A. `AndroidManifest.xml` hat nur den Start-Eintrag (`MAIN`/`LAUNCHER`), `MainActivity` ist eine leere `BridgeActivity`.
- Berechtigungen: N/A. Nur `INTERNET`; die Dateiauswahl beim Import braucht keine Laufzeit-Berechtigung.
- Abgelaufener Token / Login-Schleife: Firebase erneuert die Anmeldung selbst; die App kennt keine 401-Behandlung. `onAuthStateChanged` meldet nur An- und Abmelden. Keine Schleife im Code sichtbar; Verhalten bei gesperrtem Konto [Nicht beurteilbar].
- Pagination: N/A (Empfang ganzer Sammlungen). Mehrere Tabs: N/A (eine WebView; `persistentSingleTabManager`).
- Kauf/Abo: N/A.
- Zeitgesteuertes: keine Erinnerungen, keine wiederkehrenden Einträge, keine Hintergrund-Jobs (N/A laut Steckbrief). Datumswechsel siehe FC-007 und FC-021. Ob `visibilitychange` in der Capacitor-WebView beim Zurückkommen zuverlässig auslöst, ist am Code nicht prüfbar [Nicht beurteilbar], Gerätetest: App abends schliessen, am Morgen öffnen, «heute» muss stimmen.

### 1.5 Geprüfte Dateien Pass 1
17 Code-Dateien: `index.html`, `src/main.js`, `src/firebase.js`, `src/sync.js`, `src/zurueck.js`, `src/wochen.js`, `src/tage.js`, `src/sicherung.js`, `src/parameter.js`, `src/betrag.js`, `src/rechnen.js` (Laden, Parameter, `monatsDaten`-Zweige `leer`/`historisch`), `src/style.css` (Fenster, Kurzmeldung, Anmeldung, Tageszeile), `firebase/firestore.rules`, `android/app/src/main/AndroidManifest.xml`, `android/app/src/main/java/ch/payday/app/MainActivity.java`, `capacitor.config.json`, `test/sicherung.test.js`. Dazu als Soll: `CLAUDE.md`, `docs/entscheidungen.md`, `docs/ui-standards.md`, `docs/backlog.md`.

Ergebnis Pass 1: **21 Funde, FC-001 bis FC-021** (8 neu, 13 bekannt und neu geprüft). Fragen an Yannic: keine; FC-005 braucht später einen Entscheid zusammen mit Backlog Nr. 9. Nächste Fund-ID: `FC-022`.
