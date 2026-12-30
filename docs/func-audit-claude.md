# Funktions-Audit Pesito – Claude (2027-q1)

Playbook: `docs/vorlagen/functional-audit-playbook.md` (v4.1). Branch `audit/func-2027-q1`, abgezweigt von `origin/main` @ `4b9c8d9` am 30.12.2026.
Stand: **Pass 0 bis Pass 4 erledigt, Steckbrief am 30.12.2026 bestätigt.** Pass 5 (Zusammenführung mit `docs/func-audit-gemini.md`) ist erledigt, das Ergebnis steht in `docs/func-audit-master.md`. Vergebene Fund-IDs: `FC-001` bis `FC-081` (Pass 4 vergibt keine neuen).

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

## Pass 4: Konsolidierter Funktions- und Wording-Bericht

Stand 30.12.2026, Agent claude, Branch `audit/func-2027-q1`. Kein App-Code geändert. Grundlage: Pass 0 bis Pass 3 im Anhang (FC-001 bis FC-081), dazu als Soll `CLAUDE.md`, `docs/entscheidungen.md`, `docs/ui-standards.md`, `docs/backlog.md`. Für die Prioritäten von FC-001, FC-002, FC-024 und FC-051 und für mehrere «Explizit entkräftet»-Punkte wurde der Code nochmals gelesen (`src/main.js` `startSync`, `saveTag`, `push`, Startablauf; `src/firebase.js` `wrap`; `src/rechnen.js` `vollstaendig`, `zaehltMonat`, `hhmm`; `src/parameter.js` `leseParameter`; `src/style.css` `.sheet`).
Pass 4 vergibt keine neuen Fund-IDs. Die Prioritäten sind neu gesetzt; wo sie vom alten Audit (Backlog Abschnitt D) abweichen, steht der Grund in der Zeile.
Alle Beträge und Stunden in diesem Bericht sind erfunden.

### Pflicht-Output 1: End-to-End-Funktions- und Prüfmatrix

**Abdeckungs-Übersicht**

| Bereich | Geprüft |
|---|---|
| Screens | Monat (`#tab-monat`, `renderMonat`, `updateMonat`), Jahr (`#tab-jahr`, `renderJahr`, `ferienHtml`), Einstellungen (`#tab-einst`, `renderParam`, `renderDarstellung`), Anmeldung (`#login`, `initLogin`) |
| Kopf und Navigation | ‹ › (`monatSchritt`, `jahrTabSchritt`), Sync-Punkt ●, Navigationsleiste, Wischen, Android-Zurück (`src/zurueck.js`) |
| Fenster und Dialoge | Tagesauswahl (`tagAuswahl`, `felderVerbinden`), Export, Import (Text und Datei), alle Bestätigungen (`bestaetigen`), Kurzmeldung mit «Rückgängig» (`snackbar`, `tagSetzen`) |
| Daten und Stores | `S` (`settings/main`), `E` (`monate/JJJJ-MM`), `A` (`abrechnung/JJJJ-MM`), Sicherung (`sicherung/auto`), Darstellung (`localStorage`), Migration `migriere()` |
| Rechenkern | `src/rechnen.js` vollständig (`monatsDaten`, `jahresDaten`, `saldoKachel`, `zeitkonto`, `kontoBis`, `tagDaten`, `splitStunden`, `steuersatz`, `pkAbzug`, Feiertage) |
| Hilfsmodule | `src/tage.js`, `src/betrag.js`, `src/parameter.js`, `src/sicherung.js`, `src/sync.js`, `src/wochen.js`, `src/zurueck.js`, `src/firebase.js` |
| Listen | Tage pro Woche, «Frühere Wochen», «Nächste Einsätze», übliche Schichten, Monate im Jahr, Ferien, Abrechnung prüfen |
| Texte | `index.html`, alle Texte in `src/*.js`, `src/style.css` (`content:`), `android/app/src/main/res/values/strings.xml`, `capacitor.config.json`; keine Sprachdateien (nur Deutsch) |
| Android und Backend-Regeln | `AndroidManifest.xml`, `MainActivity.java`, `firebase/firestore.rules` |
| Tests | 9 Testdateien, 96 Tests grün (`npm test`, 30.12.2026); `src/main.js` ohne Test |

**Core-Journey-Matrix**

| Journey | Start -> Schritte -> Ziel | Ergebnis | Fund-IDs |
|---|---|---|---|
| 1. Schicht erfassen | Monat -> leere Tageszeile -> Pille oder Tagesauswahl -> Kurzmeldung mit «Rückgängig» -> Woche, Kacheln, Lohn rechnen neu -> Firestore pro Tag | Teilweise | FC-002, FC-003, FC-010, FC-012, FC-013, FC-041, FC-044 |
| 2. Andere Zeit eintippen | Tagesauswahl -> «Andere Zeit» -> Beginn und Ende -> Fertig | Fehlerhaft | FC-011, FC-048 |
| 3. Frei, Ferien, Krank, Unbezahlt, Eintrag löschen | Tageszeile oder Tagesauswahl -> Gutschrift und Soll ändern -> Ferien im Jahr | Teilweise | FC-029, FC-032, FC-035, FC-037, FC-070, FC-071 |
| 4. Abrechnung abgleichen | Monat (Vormonat) -> «Abrechnung prüfen» -> Werte eintippen -> ✓ oder Differenz | Teilweise | FC-019, FC-020, FC-022, FC-030, FC-043, FC-045, FC-065, FC-069 |
| 5. Monat und Jahr prüfen | Kacheln -> Jahr -> Monatstabelle -> Tipp öffnet Monat -> Zurück | Fehlerhaft | FC-009, FC-024, FC-025, FC-026, FC-038, FC-039, FC-042, FC-053, FC-054, FC-055, FC-056, FC-073, FC-075 |
| 6. Lohnparameter für ein Jahr ändern | Einstellungen -> Jahr wählen -> Feld ändern -> Sicherung -> alle Monate rechnen neu; «Parameter JJJJ zurücksetzen» | Fehlerhaft | FC-005, FC-017, FC-023, FC-027, FC-034, FC-040, FC-046, FC-047, FC-049, FC-063, FC-064, FC-066, FC-079, FC-080, FC-081 |
| 7. Sicherung und Wiederherstellung | Export als Text -> Import aus Text oder Datei -> «Sicherung zurückholen» -> «Jahr leeren» | Fehlerhaft | FC-005, FC-006, FC-045, FC-050, FC-051, FC-052, FC-059, FC-060, FC-062, FC-068, FC-076, FC-077 |
| 8. Zwei Handys, offline und wieder online | Änderung pro Tag -> Sync-Punkt ● -> Bestätigung; Nur-Lesen bei abgelehnter Berechtigung | Fehlerhaft | FC-001, FC-002, FC-004, FC-014, FC-015, FC-058, FC-061 |
| 9. Anmelden und Abmelden | Anmeldemaske -> Fehlertext -> Daten laden; Abmelden mit Bestätigung | Teilweise | FC-008, FC-016, FC-018, FC-057, FC-078 |
| Querschnitt Datum und Tageswechsel | App über Mitternacht offen oder am nächsten Tag zurück | Teilweise | FC-007, FC-021, FC-074 |
| Querschnitt Sprache und Formate | Alle Screens | Teilweise | FC-067, FC-072, FC-076 |
| Querschnitt Rechenlogik doppelt | Tageszeile, Woche, Monat, Ferien, Tagesfenster | Teilweise | FC-031, FC-032, FC-033, FC-036 |

**Explizit entkräftet / sauber gelöst**

Im Code aktiv geprüft und als korrekt bestätigt (aus Pass 1.3, 2A.3, 2B.4 und 3.4; keine eigene Fund-ID):

| Nr. | Stelle | Warum in Ordnung |
|---|---|---|
| E1 | Doppeltipp auf Knöpfe im Fenster (`src/style.css` `.sheet`) | Geschlossenes Fenster hat `pointer-events:none`, ein zweiter Tipp geht ins Leere. Ausnahme: direkt folgendes zweites Fenster (FC-006). |
| E2 | Doppeltipp auf «Anmelden» (`initLogin`) | Knopf ist während der Anmeldung gesperrt. |
| E3 | Rückkehr-Aktualisierung (`zeigeTab`, `neuAufbauen`, `feldAktiv`) | Jeder Screen wird beim Zeigen neu aufgebaut; Empfang vom anderen Handy baut erst neu, wenn kein Feld aktiv ist. |
| E4 | Eigenes Echo und offene Tage (`gleich`, `OFFEN`, `uebernimmMonat`) | Kein Neuaufbau ohne Änderung; Tage mit eigener offener Änderung bleiben stehen (getestet in `test/tage.test.js`). |
| E5 | Idempotenz beim Speichern (`push`, `setzeTag`) | Nur `set` auf feste Pfade bzw. ein Tag pro Feld; Wiederholungen erzeugen keine doppelten Datensätze. |
| E6 | Gesperrte Monate (`tagZeichnen`, `tagKlick`) | Vor dem Erfassungsbeginn, in historischen Monaten und bei Nur-Lesen sind Tageszeilen keine Knöpfe; ‹ im ersten Jahr gesperrt. |
| E7 | Zurück-Taste (`zurueckZiel`) | Fenster zuerst, dann «Monat», dann Hintergrund; keine Schleife (getestet). Fehlende Rückkehr zu «Jahr» ist FC-009. |
| E8 | OS-Einstiege, Berechtigungen, Pagination, Kauf/Abo | N/A: nur Start-Eintrag im Manifest, nur `INTERNET`, ganze Sammlungen, keine Käufe. |
| E9 | Division durch 0 / `NaN` mit leeren Grundwerten | Alle Kennzahlen rechnen 0, nie `NaN` oder `Infinity`; `leseParameter` verhindert 0 bei Wochenstunden, Pensum, Lohnzahlungen. |
| E10 | Locale-Leak beim Speichern und Export | Gespeichert werden nur JavaScript-Zahlen und ISO-Texte; `toLocaleString('de-CH')` nur für die Anzeige. |
| E11 | Pause 0.50 h (`splitStunden`) | Wird nie negativ, kürzere Schicht = 0 h; entspricht dem bestätigten Soll (Pass 0.6). |
| E12 | Ende vor Beginn, keine Schicht über Mitternacht (`parseZeit`, `splitStunden`) | «Endzeit zu früh» entspricht dem bestätigten Soll. |
| E13 | Vorauszahlung + Rest = Netto | Rest = Netto − Vorauszahlung per Konstruktion; Grenze 15./16. richtig. |
| E14 | Netto = Brutto − Sozialabzüge − PK − Quellensteuer | Alle Abzüge auf 5 Rappen, Netto exakt (Brutto-Zeilen siehe FC-030). |
| E15 | Ferienbalken `Math.min(100, …)` | Deckelt nur die Balkenbreite; «Bezogen» und «Rest» zeigen den echten Wert, negativer Rest rot mit «−». |
| E16 | Übrige `Math.min`/`Math.max` | `versicherterLohn` (Regel), `splitStunden` (Zeitfenster), `minJahr` (Navigation): kein stilles Abschneiden einer Kennzahl. |
| E17 | Abgleich-Toleranz 0.005 | Differenzen unter einem halben Rappen bzw. 0.005 h zeigen ✓; Vorzeichen und Rot einheitlich (Richtung siehe FC-043). |
| E18 | Datum und Perioden | Lokale Tage ohne UTC-Verschiebung, Februar und Schaltjahr 2028, ISO-Kalenderwoche (1.1.2027 = KW 53), Jahreswechsel im Zeitkonto, Ostern 2026–2030; Sommerzeit N/A (Schichten ab 05:00). |
| E19 | Rückgängig (Netto-Zustand) | Setzen und Löschen ergibt exakt den Ausgangswert; Rückgängig stellt die Kopie `tagWert` her, auch nach Tabwechsel. |
| E20 | Quellensteuer-Stufen (`steuersatz`) | Stufengrenzen in ganzen Franken, Brutto auf 5 Rappen: keine Gleitkomma-Abweichung an den Grenzen (Deckelung über 10'000 siehe FC-023). |
| E21 | Konsistenz Netto und Zeitkonto über Screens | Kachel, Lohnberechnung, Jahr-Tabelle, Hochrechnung und Abgleich nutzen dieselbe Funktion; «bis heute» im laufenden Monat ist entschieden (16.12.2026). |
| E22 | Suche, Filter, Sortierwahl | Gibt es nicht; «0 Treffer» gegen «0 Daten» N/A. |
| E23 | Gruppengrenzen Woche/Monat | Jeder Tag genau einer Kalenderwoche; Wochen über den Monatswechsel nur mit eigenen Tagen; «Frühere Wochen» doppelt gewollt. |
| E24 | Absenzen in Zeile, Woche, Monat, «Bezogen» | Ferien und Krankheit Mo–Fr = Tagessoll, an Feiertagen nur Feiertagsgutschrift; stimmt überall (Ausnahmen FC-037, FC-041). |
| E25 | Kaskade Import / Zurückholen / Jahr leeren für Tage und Abrechnung | Alle Monate vorher und nachher werden geschrieben, entfernte geleert; vorher gesichert (Ausnahme `ferienEntsch`, FC-045). |
| E26 | Export -> Import (Rundreise) | Skript mit erfundenen Werten: gleiches Netto, gleiches Zeitkonto, gleicher Bruttolohn; `migriere()` hebt ältere Stände auf `S.v` = 8 (getestet). |
| E27 | Beträge und Parameter eintippen (`leseBetrag`, `leseParameter`) | Apostroph (auch «’»), Komma, «12.60-», Leerzeichen richtig; mehrdeutige Formate abgelehnt; leer/negativ/Text nicht gespeichert (getestet). Fehlende Obergrenzen siehe FC-049. |
| E28 | Sonderzeichen und Länge | Zeitfelder `maxlength="5"`, nur Ziffern; angezeigte Datentexte laufen durch `esc`. |
| E29 | Schweizer «ss» | Kein scharfes S in sichtbaren Texten; einziger Treffer ist eine Zeichenklasse im regulären Ausdruck von `row`. |
| E30 | Ansprache, Übersetzungen, Plural | Kein «Sie»; nur Deutsch, keine verwaisten Schlüssel; Ferien «1 Tag»/«n Tage» (einzige Plural-Lücke FC-062). |
| E31 | Validierungs- und Fehlertexte der Zeitfelder | «Ungültiger Wert, nicht gespeichert.», «Endzeit zu früh», «Ende fehlt», «Beginn fehlt» decken alle Code-Zweige ab. |
| E32 | Destruktive Dialoge allgemein | Titel nennen Objekt und Jahr, Knöpfe die Aktion; Import und Leeren rot (Ausnahmen FC-059, FC-068, FC-079). |
| E33 | Feiertagsnamen Kanton Bern, Vorlesetexte für ‹ ›, Leerzustände | Vollständig und richtig; kein `null`, `NaN` oder Fehlercode sichtbar (Start mit «CHF 0.00» ist FC-018). |

**Blinde Flecken** (ohne Handy, Live-Backend oder echte Abrechnung nicht endgültig prüfbar)

- Firestore-Verhalten offline: Ob der erste Empfang aus dem leeren Zwischenspeicher «Dokument fehlt» meldet (FC-001), ob Änderungen nach dem Abmelden erhalten bleiben (FC-008), wie schnell die Anmeldung nach dem Start zurückmeldet (Zeitfenster von FC-002).
- WebView-Verhalten: `change` beim Zurück aus einem Parameterfeld (FC-017), `visibilitychange` beim Zurückkommen (Pass 1.4), Tausenderzeichen «'» oder «’» von `toLocaleString` auf dem Handy (Pass 3.4), Treffer eines Doppeltipps im zweiten Fenster (FC-006), Silbentrennung mit `lang="de"` (FC-067).
- Coop-Regeln ohne Beleg im Repo: Rundung bei Halbwerten (FC-022), Quellensteuer über 10'000 Brutto (FC-023), Nacht-Zeitgutschrift an Sonn- und Feiertagen (FC-028), Rappenbeträge bei Abs.Entsch. Ferien (FC-030), Lohnabzug bei «Unbezahlt» (FC-035), Abzüge in historischen Monaten (FC-036), Wortlaut der Abrechnung (FC-065, FC-069), Pause bei kurzen Schichten (Backlog D15).
- Echte Daten: Ob `S.ferienJahr` für ein Jahr gesetzt ist (FC-047), ob ein Monat über 10'000 Brutto kommt (FC-023); persönliche Werte liegen bewusst nicht im Repo.
- Keine UI- oder Ende-zu-Ende-Tests; `src/main.js` (Tageszustand, Abgleich, Import, Sync-Empfang) ist ohne Test.

### Pflicht-Output 2: Seitenübergreifender Zahlen-, Listen- und Klartext-Formel-Spiegel

| Kennzahl / Liste | Klartext-Formel (was der Code buchstäblich rechnet bzw. filtert) | 4-Fälle-Check (Leer / Normal / Extrem / Gegenbewegung) | Konsistenz über Screens | Fund-IDs |
|---|---|---|---|---|
| Brutto Monat | 5-Rp-Rundung von Monatslohn + 13. Monatslohn (nur im Monat «Monat 13. Lohn») + Sonderposten + Abs.Entsch. Ferien + Σ je Zuschlagsart (Monatsstunden auf 2 Stellen × Ansatz, auf 5 Rp); Sonn-/Feiertag alle Stunden zum Sonntagsansatz | Leer 0.00 bzw. Monatslohn / Normal OK / 13. Monatslohn über 10'000 OK / Grenze 15./16. OK | Lohnberechnung, Abgleich, Hochrechnung gleich; Zeilen ≠ Total möglich | FC-022, FC-030, FC-034, FC-040 |
| Netto Monat | Brutto − AHV, ALV, NBU, KTG (je 5 Rp) − PK (0 unter Eintrittsschwelle) − Quellensteuer (Brutto × Satz der Stufe, 5 Rp; 0 nach «qstBis») | 0.00 / OK / Satz über 10'000 gedeckelt / OK | Kachel, Lohnberechnung, Jahr-Tabelle, Abgleich gleich | FC-022, FC-023, FC-027, FC-042 |
| Vorauszahlung / Rest | Vorauszahlung = Netto aus Brutto ohne Abs.Entsch. und nur mit Zuschlagsstunden 1.–15.; Rest = Netto − Vorauszahlung | Rest ausgeblendet unter 0.005 / OK / OK / Schicht am 16. nur im Rest | Kachel «25.: … · 10.: …» | FC-073, FC-075 |
| Zuschlag pro Tag | Tagesfenster: Stunden je Art × Ansatz, ungerundet | – / «+ 14.25» je Tag / – / Summe der Tage ≠ Monatsbetrag um Rappen | Tagesfenster ↔ Lohnberechnung: zwei Rechenwege | FC-031 |
| Ansätze | Vollzeitlohn / Monatsstunden × Zuschlag, auf Rappen (`r2`) | – / OK / Halbwert 8.075 → 8.07 / – | eine Stelle | FC-022 |
| Stunden Tag / Woche | Zeile: Schicht nach Pause (`t.total`), Ferien/Krank Mo–Fr Tagessoll; Woche: Σ ungerundet (Stunden + Gutschrift) | leere Woche «–» / 3 × 7.33 = 22.00 / Feiertag mit Schicht: Zeile 8.00, Woche +15.40 / setzen + löschen OK | Zeile ≠ Woche bei Unbezahlt und Feiertag mit Schicht; Gutschrift doppelt programmiert | FC-020, FC-032, FC-037, FC-038, FC-041 |
| Zeitsaldo Monat | Ist + Tagessoll × (Ferien + Krankheit Mo–Fr ohne Feiertag) + Tagessoll × Feiertage Mo–Sa + Nacht-Zeitgutschrift (pro Schicht, nicht an Sonn-/Feiertagen) − Tagessoll × (Werktage − unbezahlte Werktage); laufender Monat «bis heute», ausser Monat vollständig | Leer −Monatssoll / OK / exakt 0 zeigt «−0.00» / Feiertag ohne Eintrag verhindert «vollständig» | Kachel, Arbeitszeit, Jahr-Tabelle gleich; Zeitraum in der Kachel nicht sichtbar | FC-024, FC-026, FC-028, FC-035, FC-053 |
| Zeitsaldo Plan (künftiger Monat) | Wie oben für den ganzen Monat, sobald ein Eintrag existiert | ohne Eintrag «–» / – / eine Schicht → stark negativ / – | Kachel «Plan», Karte ohne «Plan» | FC-039, FC-054 |
| Zeitkonto | Σ Zeitsaldo ab «zeitkontoAb» bis und mit Monat; laufender Monat: Ende Vormonat + Saldo bis heute | 0.00 / OK / – / über Jahreswechsel fortlaufend | Kachel, Karte, Abgleich, Jahr gleich (Zeitpunkt benannt); Abgleich im laufenden Monat abweichend | FC-019, FC-024 |
| Netto Jahr (Kachel) | Σ Netto der Monate, die erreicht sind oder einen Eintrag ausser «Frei» haben; Titel «Netto bis <letzter solcher Monat>» | künftiges Jahr «–» / ganzes Jahr OK / – / Januar + Juli geplant = 2 Monate unter «bis Juli» | Monatstabelle zeigt die Lücken grau | FC-025 |
| Hochrechnung Jahr | Σ aller 12 Monate, künftige mit Monatslohn, aber nur mit erfassten Zuschlägen | – / OK / – / Zuschläge fehlen für künftige Monate | Quellensteuer 0 wird hier als «−0.00» gezeigt, im Monat ausgeblendet | FC-042, FC-056 |
| Ferien | Rest = Anspruch des Jahres − Σ Ferientage Mo–Fr ohne Feiertag im ganzen Jahr (auch künftige) | Rest = Anspruch / OK / Rest negativ rot mit «−» / künftige Ferien zählen als «Bezogen» | Anspruch in Jahr und Einstellungen je eigen gerechnet | FC-029, FC-033, FC-047 |
| Monatslohn | beim Ändern einmal `r5(Vollzeitlohn × Pensum)` gespeichert, im Jahr der Änderung | – / OK / – / veraltet, wenn ein früheres Jahr das Pensum ändert | Einstellungen und Lohnberechnung zeigen den gespeicherten Wert | FC-027, FC-046 |
| Historischer Monat | Sozialabzüge = max(0, Brutto − Quellensteuer − Netto) | – / OK / Tippfehler → still 0 / – | Hochrechnung bucht alles unter «Sozialabzüge» | FC-036 |
| Liste Tage im Monat | alle Kalendertage, Datum aufsteigend, gruppiert nach ISO-KW; «n prüfen» = fehlerhafte Zeit; «n offen» = bis und mit heute ohne Eintrag | – / OK / – / heute zählt am Morgen als «offen» | – | FC-038, FC-041, FC-044, FC-072 |
| Liste Nächste Einsätze | ab heute, höchstens 21 Tage, nur Arbeit mit Stunden > 0, höchstens 3, aufsteigend | verschwindet / OK / über Jahreswechsel OK / – | Stunden ohne Feiertagsgutschrift; Zeilen ohne Tipp-Wirkung | FC-012, FC-071 |
| Liste Übliche Schichten | 56 Tage zurück, nur vollständige Schichten, jüngste zuerst, dann Häufigkeit, Gleichstand jüngere zuerst | – / OK (getestet) / – / – | Vorschlag der Zeile = erster Eintrag | – |
| Liste Monate im Jahr | Monate vor Erfassungsbeginn ausgeblendet, Januar bis Dezember; Netto nur gezählte Monate | – / OK / – / Lücken bei geplanten Einträgen | Σ sichtbare Netto = Kachel | FC-025 |
| Liste Abrechnung prüfen | 8 feste Posten, sichtbar bis laufender Monat (auch vor Erfassungsbeginn); Differenz = Abrechnung − App, ✓ unter 0.005 | – / OK / – / laufender Monat ohne Abrechnung | Abs.Entsch. Ferien in den Parametern statt in `abrechnung/` | FC-019, FC-020, FC-043, FC-045 |
| Vorzeichen | `sgn`: «+» bei > 0 vom ungerundeten Wert; Abzüge mit festem «−»; `chf` negativ mit Bindestrich; `std` mit «−» | 0 → «+0.00»/«−0.00» bzw. «−0.00» bei Abzug 0 / OK / – / – | `chf` und `std` uneinheitlich | FC-026, FC-042, FC-075 |

### Pflicht-Output 3: Priorisiertes Funktions-, Logik- und Wording-Backlog

Prio: P0 sofort, P1 wichtig, P2 Verbesserung, P3 Hygiene, Prüfung oder bewusste Abwägung. «bekannt: …» = schon in `docs/backlog.md` Abschnitt D (alte Prio in Klammern, wenn geändert).

| ID | Prio | Nachweis | Kategorie | Wo (Screen & Datei) | Heute (Ist-Verhalten) | Soll (beabsichtigtes Verhalten) | Aufwand |
|---|---|---|---|---|---|---|---|
| FC-001 | P0 | [Wahrscheinlich] | Sync / Daten | Start nach Neuinstallation; `src/main.js` `startSync`, `src/firebase.js` `wrap` | Meldet der erste Empfang «kein Parameter-Dokument» (z. B. offline aus dem leeren Zwischenspeicher), schreibt die App ihre leeren Grundwerte auf den Server und überschreibt die echten Parameter beider Handys, ohne vorher zu sichern. | Nur schreiben, wenn der Server selbst bestätigt, dass das Dokument fehlt; sonst auf den nächsten Empfang warten. Gerätetest nur mit Testkonto. | Klein |
| FC-002 | P0 | [Belegt] | Sync / Daten | Monat, kurz nach dem Öffnen; `src/main.js` `saveTag`, `push`, `startSync` | Eine Schicht oder Änderung in den ersten Momenten nach dem Start (vor der Rückmeldung der Anmeldung) wird nur lokal gespeichert und vom ersten Empfang wieder überschrieben; sie verschwindet. | Änderungen vor der Verbindung werden nachgeschickt, sobald die Verbindung steht, oder die Eingabe ist so lange gesperrt. | Mittel |
| FC-003 | P2 | [Belegt] | Verdrahtung | Tagesauswahl; `src/main.js` Wischen (`touchend`) | Waagrechtes Wischen im offenen Fenster wechselt dahinter den Monat; die Stunden im Fenster ziehen nicht mehr nach. | Bei offenem Fenster kein Monatswechsel durch Wischen. | Klein |
| FC-004 | P2 | [Belegt] | Verdrahtung / Sync | Einstellungen › Daten bei Nur-Lesen; `src/main.js` `applyReadOnly` | Import, «Jahr leeren» und «Parameter zurücksetzen» bleiben bedienbar und melden Erfolg, obwohl nichts beim Server ankommt. | Bei Nur-Lesen alle Knöpfe sperren, die Daten ändern. | Klein |
| FC-005 | P1 | [Belegt] | Daten / Fehler-Korrektur | Einstellungen › Sicherung; `src/sicherung.js` `parameterSicherungFaellig` | Die einzige Sicherung vor Import, «Jahr leeren» oder Zurückholen wird schon von der nächsten Parameteränderung (auch vom anderen Handy) ersetzt; der Fehler lässt sich dann nicht mehr rückgängig machen. | Eine Sicherung vor einer grossen Aktion bleibt erhalten, bis bewusst eine neue grosse Aktion kommt; Entscheid zusammen mit Backlog Nr. 9 (Challenge-Frage 2). | Mittel |
| FC-006 | P2 | [Wahrscheinlich] | Verdrahtung / Doppeltipp | Import-Dialog; `src/main.js` `renderParam` (`#imp`), `bestaetigen` | Ein Doppeltipp auf «Importieren» trifft wahrscheinlich gleich den roten Knopf der Bestätigung. | Bestätigungsknopf reagiert erst nach kurzer Sperrzeit oder steht an anderer Stelle. | Klein |
| FC-007 | P3 | [Belegt] | Verdrahtung / Zeit | Monat über Mitternacht offen; `src/main.js` `visibilitychange` | «heute», offene Wochen und «bis heute» bleiben beim alten Tag, bis man etwas ändert. | Beim Datumswechsel im Vordergrund neu aufbauen. | Klein |
| FC-008 | P2 | [Nicht beurteilbar] | Sync / Auth | Abmelden; `src/main.js` `initLogin`, `stopSync` | Abmelden warnt nicht, wenn ● noch nicht übertragene Änderungen anzeigt; ob sie verloren gehen, hängt von Firebase ab. | Gerätetest (Flugmodus, Schicht, abmelden, wieder anmelden); falls verloren, im Bestätigungstext nennen. | Klein |
| FC-009 | P1 | [Belegt] | Verdrahtung / Navigation | Zurück-Taste nach Monat aus «Jahr»; `src/zurueck.js` `zurueckZiel` (bekannt: A1) | Zurück schliesst die App, statt zu «Jahr» zurückzukehren. | Zurück führt zu «Jahr», wenn man von dort kam. | Klein |
| FC-010 | P1 | [Belegt] | Verdrahtung / Doppeltipp | Monat, Tageszeile; `src/main.js` `tagKlick`, `tagZeichnen` (bekannt: D17) | Doppeltipp auf «Frei» oder die Pille öffnet zusätzlich die Tagesauswahl. | Zweiten Tipp kurz danach auf derselben Zeile ignorieren. | Klein |
| FC-011 | P1 | [Belegt] | Verdrahtung / Fehler-Korrektur | Tagesauswahl › Andere Zeit; `src/main.js` `felderVerbinden` (bekannt: D18) | Eine halbe Zeit («1») wird beim Schliessen als 01:00 gespeichert, ohne «Rückgängig». | Halbe Zeit beim Schliessen verwerfen; gespeicherte Zeit mit «Rückgängig». | Klein |
| FC-012 | P1 | [Belegt] | Verdrahtung | Monat › Nächste Einsätze; `src/main.js` `renderNaechste` (bekannt: L20) | Zeilen sehen antippbar aus, ein Tipp tut nichts. | Tipp öffnet die Tagesauswahl wie in der Liste. | Klein |
| FC-013 | P2 | [Belegt] | Verdrahtung / State-Sync | Kurzmeldung; `src/main.js` `snackbar`, `zeigeTab` (bekannt: A5) | «Rückgängig» bleibt nach dem Tabwechsel bis 6 s sichtbar (wirkt aber richtig). | Kurzmeldung beim Tabwechsel schliessen. | Klein |
| FC-014 | P2 | [Belegt] | Sync | Nur-Lesen; `src/main.js` `schreibFehler` (bekannt: D9) | Eine vom Server abgelehnte Änderung bleibt auf dem Handy stehen. | Änderung zurücknehmen und melden. | Klein |
| FC-015 | P2 | [Belegt] | Sync / Fehlerzustand | Laden; `src/main.js` `startSync` (bekannt: D8) | Fehler beim Laden von Sicherung und Abrechnung werden verschluckt. | Gleiche Kurzmeldung wie bei Parametern und Zeiterfassung. | Klein |
| FC-016 | P2 | [Belegt] | Daten / Auth | Abmelden; `src/main.js` `stopSync` (bekannt: D13) | Lokale Daten bleiben nach dem Abmelden auf dem Handy. | Beim Abmelden lokale Daten leeren (erst nach FC-008 klären). | Klein |
| FC-017 | P2 | [Nicht beurteilbar] | Verdrahtung / Daten | Lohnparameter + Zurück-Taste; `src/main.js` `backButton`, `zeigeTab` (bekannt: D19) | Ob ein gerade getippter Parameter beim Zurück gespeichert wird, hängt von der WebView ab. | Gerätetest; falls verloren, Feld vor dem Wechsel verlassen. | Klein |
| FC-018 | P1 | [Belegt] | Zahlen / Leerzustand | Erster Start; `src/main.js` `kachelNetto` (bekannt: D7) | Ohne geladene Daten «CHF 0.00» und «0.00 h» wie echte Werte. | «–», bis die Parameter geladen sind. | Klein |
| FC-019 | P1 | [Belegt] | Zahlen / Verdrahtung | Monat › Abrechnung prüfen im laufenden Monat; `src/main.js` `renderMonat` (bekannt: D2) | Block erscheint ohne Abrechnung; Zeitkonto «App» weicht von der Kachel ab. | Block erst ab dem Vormonat. | Klein |
| FC-020 | P2 | [Belegt] | Zahlen / Verdrahtung | Monat vor Erfassungsbeginn; `src/main.js` `renderMonat`, `gutschrift` (bekannt: D6) | «Abrechnung prüfen» bedienbar und speichert, Feiertage zählen in der Wochensumme. | Keine Gutschrift, kein Block. | Klein |
| FC-021 | P2 | [Belegt] | State-Sync / Zeit | Jahr, Einstellungen, Monat am neuen Tag; `src/main.js` `visibilitychange` (bekannt: A2) | Nach Neujahr bleiben Jahr, Lohnparameter und (ausser auf «Monat») der Monat-Screen auf dem alten Stand. | Am neuen Tag alle Screens auf heute. | Klein |
| FC-022 | P1 | [Belegt] | Zahlen / Rundung | Lohnberechnung, Arbeitszeit; `src/rechnen.js` `r5`, `r2`, Nacht-Zeitgutschrift | Beträge genau auf der Mitte runden wegen Gleitkomma oft ab statt auf (z. B. Ansatz 8.075 → 8.07, 5 Min. Nacht → 0 statt 1 Min.). Bisher keine echte Abweichung, weil kein Halbwert getroffen wurde. | Exakt runden (zuerst auf Zehntelrappen, dann auf 5 Rp/Rappen/Minuten), mit Test für die Halbwerte. Nicht P0, weil Coops Rundung bei Halbwerten nur wahrscheinlich ist. | Klein |
| FC-023 | P2 | [Wahrscheinlich] | Zahlen / Kappung | Lohnberechnung; `src/rechnen.js` `steuersatz`, `TARIFE` | Über 10'000.00 Brutto bleibt der Quellensteuersatz still auf der letzten Stufe. | Tabelle über den höchsten möglichen Monat (November) erweitern. Wird P0, falls ein Monat über 10'000.00 kommt (Yannic prüft). | Klein |
| FC-024 | P1 | [Belegt] | Zahlen / Periode | Monat-Kachel Zeitsaldo, Jahr; `src/rechnen.js` `vollstaendig` | Ein Feiertag ohne Eintrag macht den Monat nie «vollständig»; Kachel und Jahr rücken nicht auf «Monatsende» vor (betrifft jeden Monat mit Feiertag). | Feiertag ohne Eintrag zählt als erledigt, wie in der Tageszeile. | Klein |
| FC-025 | P1 | [Belegt] | Zahlen / seitenübergreifend | Jahr › Kachel Netto; `src/main.js` `renderJahr`, `src/rechnen.js` `zaehltMonat` | «Netto bis Juli» summiert nur Monate mit Einträgen; mit geplanten Ferien fehlen die Monate dazwischen. Die Zahl passt zu keinem Zeitraum. | Entscheid (Challenge-Frage 1): bis heute summieren oder alle Monate bis zum genannten. | Klein |
| FC-026 | P2 | [Belegt] | Zahlen / Vorzeichen | Kachel Zeitsaldo, Arbeitszeit, Jahr; `src/main.js` `sgn` | Saldo genau 0 zeigt je nach Rechenrauschen «+0.00 h» oder «−0.00 h». | Zuerst runden, dann Vorzeichen; 0.00 ohne Vorzeichen. | Klein |
| FC-027 | P1 | [Belegt] | Zahlen / Daten | Lohnparameter über mehrere Jahre; `src/main.js` `renderParam`, `src/rechnen.js` `paramsFuer` | Monatslohn ist gespeichert, nicht abgeleitet; ändert ein früheres Jahr das Pensum, passen Lohn und Soll im späteren Jahr nicht mehr zusammen. | Monatslohn aus den wirksamen Werten des Jahres ableiten; berührt das Datenmodell (Rückfrage vor dem Bau). | Mittel |
| FC-028 | P2 | [Nicht beurteilbar] | Zahlen / Regel | Arbeitszeit an Sonn-/Feiertagen; `src/rechnen.js` `tagDaten` | Nacht-Zeitgutschrift an Sonn- und Feiertagen 0, weil dort nur der Geldzuschlag gilt. | Mit dem nächsten Monatsjournal prüfen (zusammen mit Backlog R3); erst mit Beleg ändern. | Klein |
| FC-029 | P2 | [Belegt] | Zahlen / Plan vs. Ist | Jahr › Ferien; `src/rechnen.js` `jahresDaten`, `src/main.js` `ferienHtml` | «Bezogen» zählt auch künftige, nur eingetragene Ferien. | Entscheid (Challenge-Frage 1): getrennt zeigen oder Wort anpassen. | Klein |
| FC-030 | P3 | [Belegt] | Zahlen / Teilbeträge | Lohnberechnung; `src/rechnen.js` `monatsDaten` | Mit einem Abs.Entsch.-Betrag, der kein Vielfaches von 5 Rp ist, ergeben die Zeilen nicht den Bruttolohn. | Erst mit einer echten Abrechnung entscheiden (Rechenregel). | Klein |
| FC-031 | P3 | [Belegt] | Zahlen / doppelte Logik | Tagesfenster; `src/rechnen.js` `tagDaten`, `src/main.js` `auswahlNachfuehren` | Zuschlag pro Tag ungerundet, Monat gerundet; Summe der Tage weicht um Rappen ab. | Als Richtwert hinnehmen oder gleich runden. | Klein |
| FC-032 | P2 | [Belegt] | Zahlen / doppelte Logik | Tageszeile, Woche; `src/main.js` `gutschrift`, `tagZustand` | Die Gutschrift pro Tag ist zweimal programmiert und läuft schon auseinander (Ursache von FC-020, FC-037, FC-041). | Gutschrift nur in `src/rechnen.js` rechnen, mit Test. | Mittel |
| FC-033 | P3 | [Belegt] | Zahlen / doppelte Logik | Jahr, Einstellungen; `src/main.js` `ferienHtml`, `renderParam` | Ferienanspruch zweimal gerechnet (heute gleich). | Eine Funktion `ferienAnspruch(jahr)`. | Klein |
| FC-034 | P3 | [Belegt] | Zahlen / Invariante | Lohnparameter; `src/rechnen.js` `monatsDaten`, `jahreslohn` | «Lohnzahlungen 12» und 13. Monatslohn widersprechen sich ohne Folge bei Coop. | Feld klar benennen oder koppeln. | Klein |
| FC-035 | P3 | [Wahrscheinlich] | Zahlen / Regel | Monat mit «Unbezahlt»; `src/rechnen.js` `monatsDaten` | «Unbezahlt» senkt nur das Soll, der Lohn bleibt voll. | Mit Abrechnung klären (Challenge-Frage 4); erst mit Beleg ändern. | Klein |
| FC-036 | P3 | [Nicht beurteilbar] | Zahlen / Kappung | Historische Monate, Hochrechnung; `src/rechnen.js` `monatsDaten` | Sozialabzüge = Rest, still auf 0 gedeckelt; mögliche PK darin. | Zeile «Übrige Abzüge», negativen Rest sichtbar machen. | Klein |
| FC-037 | P1 | [Belegt] | Zahlen / Semantik | Monat, Tageszeile «Unbezahlt»; `src/main.js` `tagZustand` (bekannt: D1, alt P0) | Zeile zeigt das Tagessoll, Woche und Monat zählen 0. Von P0 auf P1, weil Saldo und Lohn stimmen. | Zeile ohne Stunden wie «Frei»; mit Test. | Klein |
| FC-038 | P2 | [Belegt] | Zahlen / Rundung | Monat, Wochensumme; `src/main.js` `updateMonat` (bekannt: D4) | Woche summiert ungerundet (3 × 7.33 = 22.00). | Woche aus gerundeten Tageswerten. | Klein |
| FC-039 | P2 | [Belegt] | Zahlen / Plan vs. Ist | Kachel Zeitsaldo künftiger Monat; `src/rechnen.js` `saldoKachel` (bekannt: D5) | Eine geplante Schicht ergibt ein stark negatives «Plan». | Plan nur bis zum letzten eingetragenen Tag oder «–». | Mittel |
| FC-040 | P3 | [Belegt] | Zahlen / Periode | Lohnparameter; `src/rechnen.js` `paramsFuer` (bekannt: D3, alt P2) | Parameter gelten fürs ganze Jahr, auch rückwirkend. Bewusste Abwägung, darum P3. | Entscheid D3/I1 bleibt offen; neue Funktion nur auf Wunsch. | Gross |
| FC-041 | P1 | [Belegt] | Listen / Gruppensumme | Monat, Feiertag mit Schicht; `src/main.js` `tagZustand`, `updateMonat` | Zeile zeigt nur die Arbeitsstunden, die Woche zählt das Tagessoll dazu; Zeilen ergeben die Wochensumme nicht. | Zeile und Woche zeigen dieselbe Zahl. | Klein |
| FC-042 | P2 | [Belegt] | Semantik / Vorzeichen | Lohnberechnung, Hochrechnung; `src/main.js` `updateMonat`, `renderJahr` | Abzug 0 erscheint als «−0.00» (z. B. Pensionskasse unter der Schwelle). | 0.00 ohne Minus oder Zeile weglassen. | Klein |
| FC-043 | P2 | [Belegt] | Semantik / Vorzeichen | Abrechnung prüfen; `src/main.js` `abgleich` | Differenz = Abrechnung − App, Richtung nirgends sichtbar. | Entscheid (Challenge-Frage 5): Spaltenkopf zeigen oder Richtung umdrehen. | Klein |
| FC-044 | P3 | [Belegt] | Listen / Zähler | Monat, Wochenzeile; `src/main.js` `tagZustand` | Heute ohne Eintrag zählt schon am Morgen als «offen». | Entscheid (Challenge-Frage 5). | Klein |
| FC-045 | P2 | [Belegt] | Daten / Kaskade | Abrechnung prüfen, «Jahr leeren»; `src/main.js` `renderMonat`, `renderParam` (`#rst`) | Abs.Entsch. Ferien liegt in den Parametern; «Jahr leeren» lässt ihn stehen, Brutto enthält ihn weiter. | «Jahr leeren» entfernt ihn auch (oder der Text sagt, dass er bleibt). | Klein |
| FC-046 | P1 | [Belegt] | Daten / Kaskade | Einstellungen › Parameter zurücksetzen; `src/main.js` `renderParam` (`#pres`), `src/rechnen.js` `paramsFuer` | Zurücksetzen eines Jahres ändert still spätere Jahre, die Werte erben (Beispiel: Tagessoll 2027 wird 0.00 h). | Entscheid (Challenge-Frage 3): Folgejahre im Text nennen oder geerbte Werte vorher übertragen. | Mittel |
| FC-047 | P2 | [Wahrscheinlich] | Daten / Eingabe | Lohnparameter › Ferien; `src/main.js` `renderParam`, `ferienHtml` | In einem Jahr mit abweichendem Anspruch wirkt «Ferientage pro Jahr» nicht, wird aber als gültig gespeichert. | Feld zeigt und ändert den Anspruch des Jahres, oder ist gesperrt. | Klein |
| FC-048 | P1 | [Belegt] | Daten / Eingabe | Tagesauswahl › Andere Zeit; `src/main.js` `parseZeit`, `autoFormat` | Getippt «143» zeigt «14:3», gespeichert wird 01:43. Anzeige und Speicherung widersprechen sich. | Anzeige und Lesart gleich, oder «14:3» als unvollständig ablehnen. | Klein |
| FC-049 | P2 | [Belegt] | Daten / Eingabe | Lohnparameter; `src/parameter.js` `leseParameter` | Keine Obergrenzen (z. B. Pause 8 h, Wochenstunden 4625, Pensum 0.8 statt 80). | Einfache Grenzen je Feld. | Klein |
| FC-050 | P2 | [Belegt] | Daten / Import | Import-Dialog; `src/main.js` `#imp` (bekannt: D11) | Datei ohne Tage meldet «Neu: 0 Tageseinträge», die Tage bleiben aber. | «Tage bleiben unverändert.» | Klein |
| FC-051 | P1 | [Belegt] | Daten / Import / Absturz | Import, Start; `src/main.js` `#imp`, Startablauf, `src/rechnen.js` `hhmm` (bekannt: D12, alt P3) | Ein falsch geformter Tag im Import macht die App bei jedem Start leer, auf beiden Handys, ohne Weg zum Zurückholen in der App. Wirkung wie P0, aber nur mit fremder oder bearbeiteter Datei, darum P1. | Formprüfung vor dem Überschreiben; `hhmm` robust. | Mittel |
| FC-052 | P3 | [Belegt] | Daten / Import | Start, Import; `src/main.js` `pruneAlt` (bekannt: D10) | Alte Tage vor `datenAb` kommen über Import oder Firestore zurück, ohne Folgen für Zahlen. | So lassen oder auch in Firebase bereinigen. | Klein |
| FC-053 | P2 | [Belegt] | Wording / Zeitraum | Monat › Kachel Zeitsaldo; `src/main.js` `kachelSaldo` | Unter «Zeitsaldo» steht einmal der Saldo bis heute, einmal der ganze Monat, ohne Unterschied. | Zeitraum erkennbar ohne neue Zeile (Challenge-Frage 1, wegen T4). | Klein |
| FC-054 | P2 | [Belegt] | Wording / Plan vs. Ist | Monat › Arbeitszeit in Plan-Monaten; `src/main.js` `zeitKarte` | Karte nennt Planwerte «Zeitsaldo Monat» und «Zeitkonto». | «Zeitsaldo Plan», «Zeitkonto Plan». | Klein |
| FC-055 | P3 | [Belegt] | Wording | Monat › Arbeitszeit; `src/main.js` `zeitKarte` | Herleitung Feiertage als nackte Zahl. | «2 × 7.40 h». | Klein |
| FC-056 | P2 | [Belegt] | Wording / Bedeutung | Jahr › Hochrechnung; `src/main.js` `renderJahr` | «davon Zuschläge» enthält nur erfasste Zuschläge. | «davon Zuschläge (erfasst)». | Klein |
| FC-057 | P3 | [Belegt] | Wording / Fehlertext | Anmeldung; `src/main.js` `initLogin` | «Für die erste Anmeldung braucht es Internet», gilt für jede. | «Für die Anmeldung braucht es Internet.» | Klein |
| FC-058 | P2 | [Belegt] | Wording / Fehlertext | Kurzmeldung Nur-Lesen; `src/main.js` `applyReadOnly` | «Nur Lesezugriff» sagt nicht, dass die letzte Änderung nicht gespeichert wurde. | Siehe Pflicht-Output 4. | Klein |
| FC-059 | P1 | [Belegt] | Wording / destruktiv | Einstellungen › Sicherung zurückholen; `src/main.js` `zurueckholen` | Dialog nennt nicht, dass beide Handys überschrieben werden; normaler statt roter Knopf. | Umfang nennen, roter Knopf wie beim Import. | Klein |
| FC-060 | P2 | [Belegt] | Wording / Terminologie | Sicherung; `src/main.js` `zurueckholen`, `#bkr` | «zurückholen» und «wiederherstellen» gemischt. | Überall «zurückholen». | Klein |
| FC-061 | P2 | [Belegt] | Wording / Terminologie | Tipp auf ●; `src/main.js` `SYNCTEXT` | «lokal gesichert» klingt nach Sicherung. | «Noch nicht übertragen, auf diesem Handy gespeichert.» | Klein |
| FC-062 | P3 | [Belegt] | Wording / Plural | Import-Dialog; `src/main.js` `#imp` | «1 Tageseinträge». | «1 Tageseintrag». | Klein |
| FC-063 | P2 | [Belegt] | Wording / Terminologie | Lohnparameter; `src/main.js` `renderParam` | «Teilzeitfaktor» im Block «Lohn und Pensum». | «Pensum». | Klein |
| FC-064 | P2 | [Belegt] | Wording / Terminologie | Lohnparameter; `src/main.js` `renderParam` | «Monat 13. Lohn» gegenüber «13. Monatslohn». | «13. Monatslohn im Monat». | Klein |
| FC-065 | P2 | [Belegt] | Wording / Terminologie | Parameter, Lohnberechnung, Abgleich; `src/main.js` | Sonn- und Feiertagszuschlag heisst meist nur «Sonntag». | Entscheid (Challenge-Frage 4): Wort der Abrechnung. | Klein |
| FC-066 | P2 | [Belegt] | Wording / Einheit | Lohnparameter › PK; `src/main.js` `renderParam` | «Eintrittsschwelle» ohne Hinweis auf Jahreslohn. | «Eintrittsschwelle (Jahreslohn)». | Klein |
| FC-067 | P3 | [Belegt] | Wording / Lokalisierung | `index.html` | `lang="de"` statt de-CH. | `lang="de-CH"`. | Klein |
| FC-068 | P1 | [Belegt] | Wording / destruktiv | Einstellungen › Jahr leeren; `src/main.js` `#rst` (bekannt: C1, alt P0) | Text nennt nur «Einträge», gelöscht werden auch Abrechnungswerte. Von P0 auf P1, weil vorher gesichert wird (Grenze siehe FC-005). | Text nennt Schichten, Absenzen und Abrechnungswerte. | Klein |
| FC-069 | P2 | [Belegt] | Wording / Terminologie | Abgleich, Lohnberechnung; `src/main.js` (bekannt: C2) | «Abs.Entsch. Ferien» in drei Schreibweisen. | Eine Schreibweise (Challenge-Frage 4). | Klein |
| FC-070 | P2 | [Belegt] | Wording / Terminologie | Tagesauswahl, Tageszeile; `src/main.js` `ARTNAME` (bekannt: C3) | Knopf «Krank», Zeile «Krankheit». | «Krank» in Zeile und Kurzmeldung. | Klein |
| FC-071 | P2 | [Belegt] | Wording / Terminologie | Monat; `src/main.js` `tagZeichnen`, `renderNaechste` (bekannt: C4) | «Schicht», «Einsatz», «Eintrag» gemischt; Pille «Eintragen» trägt nichts ein. | «Nächste Schichten», Pille «Schicht», «Tag leeren». | Klein |
| FC-072 | P2 | [Belegt] | Wording / Terminologie | Monat, Wochenzeile; `src/main.js` `updateMonat` (bekannt: C5, alt P1) | «1 prüfen» gegenüber «Ende fehlt» in der Zeile. Reine Wortwahl, darum P2. | «1 Fehler». | Klein |
| FC-073 | P2 | [Belegt] | Wording / Datum | Kachel Netto; `src/main.js` `kachelNetto` (bekannt: C6) | «25.: … · 10.: …» ohne Monat. | «25.12. … · 10.1. …». | Klein |
| FC-074 | P2 | [Belegt] | Wording / Datum | Ganze App; `src/main.js` (bekannt: C7) | Datumsformate gemischt («5.01.», «05.01.2027»). | «5.1.» bzw. «5.1.2027, 14:05». | Klein |
| FC-075 | P1 | [Belegt] | Semantik / Vorzeichen | Ganze App; `src/main.js` `chf` (bekannt: C8) | Negative Beträge mit Bindestrich statt «−» (Regel `CLAUDE.md`). | Wie `std()`: echtes Minus. | Klein |
| FC-076 | P3 | [Belegt] | Wording / Satzzeichen | Meldungen; `src/main.js` (bekannt: C9) | «—» und «–» gemischt. | Punkt statt Strich. | Klein |
| FC-077 | P3 | [Belegt] | Wording / Fehlertext | Import-Meldung; `src/main.js` `#imp` (bekannt: C10) | «kein gültiges JSON». | «Der Text ist keine Pesito-Sicherung.» | Klein |
| FC-078 | P2 | [Belegt] | Wording / Fehlertext | Anmeldung; `src/main.js` `initLogin` (bekannt: C11) | Jeder Fehler = «E-Mail oder Passwort stimmt nicht», auch bei zu vielen Versuchen. | Eigener Text für zu viele Versuche. | Klein |
| FC-079 | P2 | [Belegt] | Wording / destruktiv | Parameter zurücksetzen; `src/main.js` `#pres` (bekannt: C12) | «Werte des Vorjahres» auch im ersten Jahr; Folgejahre nicht erwähnt. | Erstes Jahr «Grundwerte»; Folgejahre je nach FC-046. | Klein |
| FC-080 | P2 | [Belegt] | Wording / Regel | Lohnparameter › Zuschläge; `src/main.js`, `src/rechnen.js` `splitStunden` (bekannt: C13) | «Abend 20–23 Uhr», gilt aber nur bei Ende nach 21:30. | «Abend 20–23 Uhr (Ende nach 21:30)». | Klein |
| FC-081 | P3 | [Belegt] | Wording / Format | Prozente; `src/main.js` `pct` (bekannt: C14) | «80.00%» ohne Abstand. | Entscheid (Challenge-Frage 5). | Klein |

Zusammenfassung: P0 = 2 (FC-001, FC-002), P1 = 19, P2 = 43, P3 = 17; zusammen 81.

### Pflicht-Output 4: Terminologie- und Wording-Korrekturtabelle

Nur Deutsch (de-CH), keine weiteren Sprachen. Alle Beispielwerte erfunden. Kein Vorschlag fügt eine neue Hinweiszeile hinzu.

| ID | Wo (Screen & Datei/Key) | Aktuelles Wording | Problem / Abweichung zum Code | Exakter Textvorschlag (DE) |
|---|---|---|---|---|
| FC-025 | Jahr, Kachel Netto (`renderJahr`) | «Netto bis Juli» | Summe enthält nur Monate mit Einträgen | Nach Entscheid: Summe bis heute und Titel «Netto bis Dezember» bzw. «Netto 2027»; bleibt die Summe, «Netto gezählte Monate» |
| FC-029 | Jahr, Ferien (`ferienHtml`) | «Bezogen» | Zählt auch künftige Ferien | «Eingetragen 12 von 25 Tagen», oder zwei Zeilen «Bezogen» und «Geplant» |
| FC-036 | Monat und Hochrechnung, historische Monate | «Sozialabzüge» | Enthält alle übrigen Abzüge | «Übrige Abzüge» |
| FC-043 | Abrechnung prüfen, Spalte Differenz (`renderMonat`) | nur Vorlesetext «Differenz» | Richtung Abrechnung − App nicht sichtbar | sichtbarer Spaltenkopf «Abr. − App» |
| FC-050 | Import-Bestätigung (`#imp`) | «Neu: 0 Tageseinträge» | Tage bleiben unverändert | «Tage bleiben unverändert.» |
| FC-053 | Kachel Zeitsaldo (`kachelSaldo`) | «Konto +12.50 h» | Zeitraum (bis heute / ganzer Monat) nicht sichtbar | im laufenden, unvollständigen Monat «bis heute · Konto +12.50 h», sonst unverändert |
| FC-054 | Karte Arbeitszeit, Plan-Monat (`zeitKarte`) | «Zeitsaldo Monat», «Zeitkonto» | Planwerte wie Ist benannt | «Zeitsaldo Plan», «Zeitkonto Plan» |
| FC-055 | Karte Arbeitszeit, Herleitung (`zeitKarte`) | «2» | Zahl ohne Einheit | «2 × 7.40 h» |
| FC-056 | Jahr, Hochrechnung (`renderJahr`) | «davon Zuschläge» | Nur erfasste Zuschläge | «davon Zuschläge (erfasst)» |
| FC-057 | Anmeldung (`initLogin`) | «Keine Verbindung. Für die erste Anmeldung braucht es Internet.» | Gilt für jede Anmeldung | «Keine Verbindung. Für die Anmeldung braucht es Internet.» |
| FC-058 | Kurzmeldung (`applyReadOnly`) | «Nur Lesezugriff» | Sagt nicht, was mit der Änderung passiert | «Nur Lesen: Die letzte Änderung wurde nicht gespeichert.»; nach Behebung von FC-004 und FC-014 «Nur Lesen: Änderungen werden nicht gespeichert.» |
| FC-059 | Dialog Sicherung zurückholen (`zurueckholen`) | «Stand vom … wiederherstellen …» | Nennt nicht beide Handys, Knopf nicht rot | «Stand vom 30.12.2026, 14:05 (vor dem Import) zurückholen. Überschreibt die Daten auf beiden Handys.\n\nDer aktuelle Stand wird vorher gesichert.», Knopf «Zurückholen» rot |
| FC-060 | Sicherung (`zurueckholen`, `#bkr`) | «wiederherstellen», «Stand wiederhergestellt.», «vor dem Wiederherstellen» | Zwei Wörter für eine Aktion | «Stand vom … zurückholen.», «Sicherung zurückgeholt.», «vor dem Zurückholen» |
| FC-061 | Tipp auf ● (`SYNCTEXT`) | «Nicht synchronisiert – lokal gesichert.» | «gesichert» verwechselbar mit der Sicherung, Fachwort | «Noch nicht übertragen, auf diesem Handy gespeichert.» |
| FC-062 | Import-Bestätigung (`#imp`) | «1 Tageseinträge» | Plural | «1 Tageseintrag», sonst «n Tageseinträge» |
| FC-063 | Lohnparameter (`renderParam`, Key `pensum`) | «Teilzeitfaktor» | Block und Doku sagen «Pensum» | «Pensum» |
| FC-064 | Lohnparameter (Key `dreizehnterMonat`) | «Monat 13. Lohn» | Posten heisst sonst «13. Monatslohn» | «13. Monatslohn im Monat» |
| FC-065 | Parameter, Lohnberechnung, Abgleich (Key `zSonntag`, `soft`) | «Sonn- und Feiertag», «Sonntag», «Ansatz Sonntag», «Sonntagsstunden» | Gerechnet werden Sonn- und Feiertage | Lohnberechnung «Sonn-/Feiertag», Parameter «Ansatz Sonn-/Feiertag»; im Abgleich das Wort der Coop-Abrechnung (Challenge-Frage 4) |
| FC-066 | Lohnparameter (Key `pkSchwelle`) | «Eintrittsschwelle» | Vergleich mit Jahreslohn | «Eintrittsschwelle (Jahreslohn)» |
| FC-067 | `index.html` | `lang="de"` | Zielregion de-CH | `lang="de-CH"` |
| FC-068 | Dialog Jahr leeren (`#rst`) | «Alle Einträge für 2027 löschen, auch auf dem anderen Handy.» | Löscht auch Abrechnungswerte | «Alle Schichten, Absenzen und Abrechnungswerte für 2027 löschen, auch auf dem anderen Handy.\n\nDer Stand wird vorher gesichert.»; bleibt Abs.Entsch. stehen (FC-045), zusätzlich «Abs.Entsch. Ferien bleibt.» |
| FC-069 | Abgleich, Lohnberechnung (Key `fent`) | «Abs.Entsch. Ferien», «Abs.Entsch. Ferien / Feiertage», «Abs.Entsch. Ferien/Feiertage» | Drei Schreibweisen | überall «Abs.Entsch. Ferien/Feiertage» (oder Wort der Abrechnung, Challenge-Frage 4) |
| FC-070 | Tageszeile, Kurzmeldung (`ARTNAME.krankheit`) | «Krankheit» | Knopf heisst «Krank» | «Krank»; in «Jahr» bleibt «Krankheit» als Sammelbegriff |
| FC-071 | Monat (`renderNaechste`, Pille, Tagesauswahl) | «Nächste Einsätze», «Eintragen», «Eintrag löschen» | Drei Wörter für dieselbe Sache; Pille trägt nichts ein | «Nächste Schichten», Pille «Schicht», «Tag leeren» |
| FC-072 | Wochenzeile (`updateMonat`) | «1 prüfen» | Zeile sagt «Ende fehlt» usw. | «1 Fehler» / «2 Fehler» |
| FC-073 | Kachel Netto (`kachelNetto`) | «25.: 3'100.00 · 10.: 40.70» | Monat fehlt, 10. ist im Folgemonat | «25.12. 3'100.00 · 10.1. 40.70» |
| FC-074 | Ganze App (`tagKlick`, `bkDatum`, `renderNaechste`) | «5.01.», «05.01.2027, 14:05», «Ende Nov» | Gemischte Formate | «5.1.», mit Jahr «5.1.2027, 14:05» |
| FC-075 | Ganze App (`chf`) | «-12.60» | Bindestrich statt Minus | «−12.60» |
| FC-076 | Meldungen (`updateMonat`, `renderParam`) | «Vor dem Anstellungsbeginn — dieser Monat wird nicht gerechnet.», «Import erfolgreich — …», «Jahr geleert — …» | Geviertstrich und Halbgeviertstrich gemischt | «Vor dem Anstellungsbeginn. Dieser Monat wird nicht gerechnet.», «Import erfolgreich. Stand vom … gesichert.», «Jahr geleert. Stand vom … gesichert.» |
| FC-077 | Import-Meldung (`#imp`) | «Import fehlgeschlagen: kein gültiges JSON.» | Fachwort | «Import fehlgeschlagen: Der Text ist keine Pesito-Sicherung.» |
| FC-078 | Anmeldung (`initLogin`) | «Anmeldung fehlgeschlagen. E-Mail oder Passwort stimmt nicht.» | Auch bei Sperre nach vielen Versuchen | `auth/too-many-requests`: «Zu viele Versuche. Bitte später nochmals versuchen.»; falsches Passwort wie heute; übrige «Anmeldung fehlgeschlagen.» |
| FC-079 | Dialog Parameter zurücksetzen (`#pres`) | «Eigene Werte für 2026 entfernen. Das Jahr übernimmt wieder die Werte des Vorjahres.» | Im ersten Jahr gibt es kein Vorjahr; Folgejahre ändern mit | erstes Jahr «… Das Jahr übernimmt wieder die Grundwerte.»; je nach Entscheid zu FC-046 «Folgejahre ohne eigene Werte ändern sich mit.» |
| FC-080 | Lohnparameter (Key `zAbend`) | «Abend 20–23 Uhr» | Gilt nur bei Ende nach 21:30 | «Abend 20–23 Uhr (Ende nach 21:30)» |
| FC-081 | Prozente (`pct`) | «80.00%» | Ohne Abstand, Felder mit Abstand | Nach Entscheid «80.00 %» mit schmalem, festem Leerzeichen oder so lassen |

### Pflicht-Output 5: Produkt- und Logik-Challenge-Fragen (noch kein Code)

1. **Geplant oder schon geschehen? (FC-025, FC-029, FC-053)** Wenn ihr künftige Schichten oder Ferien eintragt: Sollen «Netto bis …» im Jahr, «Bezogen» bei den Ferien und die Kachel «Zeitsaldo» nur zählen, was schon war (bis heute), und das Geplante getrennt oder gar nicht zeigen? Heute mischen alle drei Stellen Geplantes und Geschehenes je anders.
2. **Wie lange soll eine Sicherung halten? (FC-005, Backlog Nr. 9)** Heute ersetzt schon die nächste Änderung eines Lohnparameters die Sicherung vor einem Import oder einem geleerten Jahr. Reicht es, wenn diese «grosse» Sicherung nur von einer neuen grossen Aktion ersetzt wird (klein), oder wollt ihr doch mehrere Sicherungen (Backlog Nr. 9, mittel)?
3. **Parameter eines Jahres zurücksetzen (FC-046, FC-079)** Erbt 2027 Werte von 2026 und ihr setzt 2026 zurück, ändert sich 2027 heute still mit (bis Tagessoll 0). Soll die App die geerbten Werte vorher in 2027 übernehmen, oder genügt ein Satz im Bestätigungstext?
4. **Was steht auf der Coop-Abrechnung? (FC-035, FC-065, FC-069)** Bitte bei der nächsten Abrechnung nachsehen: Wie heissen dort die Posten für Sonntagsstunden und für die Ferien-/Feiertagsentschädigung (dieses Wort übernimmt die App dann überall)? Und falls ihr je einen unbezahlten Tag hattet: Hat Coop dafür Lohn abgezogen? Heute senkt «Unbezahlt» nur die Sollzeit.
5. **Drei kleine Anzeige-Entscheide (FC-043, FC-044, FC-081)** (a) Soll die Differenz in «Abrechnung prüfen» als «Abrechnung minus App» bleiben (mit sichtbarem Spaltenkopf) oder umgekehrt? (b) Soll der heutige Tag ohne Eintrag schon am Morgen als «offen» zählen oder erst ab morgen? (c) Prozent als «80.00%» lassen oder «80.00 %»?

### ID-Prüfung (Skript)

Geprüft am 30.12.2026 mit dem Python-Skript unten (lief aus `/tmp`, nicht im Repo): alle fett gesetzten Fund-IDs im Anhang gegen die Zeilen von Pflicht-Output 3 und die Liste «Explizit entkräftet». `FC-082` im Anhang ist nur der Hinweis «Nächste Fund-ID» am Schluss von Pass 3, kein Fund.

```python
import re, sys, collections
t = open(sys.argv[1], encoding='utf-8').read()
anh = t[t.index('## Anhang: Rohfunde Pass 0–3'):]
bl = t[t.index('### Pflicht-Output 3'):t.index('### Pflicht-Output 4')]
ent = t[t.index('**Explizit entkräftet'):t.index('**Blinde Flecken**')]
roh = sorted(set(re.findall(r'\*\*(FC-\d{3})\*\*', anh)))
alle_anh = sorted(set(re.findall(r'FC-\d{3}', anh)))
rows = re.findall(r'^\| (FC-\d{3}) \| (P[0-3]) \|', bl, re.M)
bl_ids = [r[0] for r in rows]
print('Rohfunde im Anhang (fett gesetzte Fund-IDs):', len(roh), roh[0], 'bis', roh[-1])
soll = ['FC-%03d' % i for i in range(1, 82)]
print('Lücken in der Spanne FC-001..FC-081:', [i for i in soll if i not in roh] or 'keine')
print('IDs im Anhang ausserhalb der Spanne:', [i for i in alle_anh if i not in soll] or 'keine')
print('Zeilen im Backlog:', len(bl_ids), '| doppelt:', [k for k,v in collections.Counter(bl_ids).items() if v>1] or 'keine')
print('Unter «Explizit entkräftet» als eigene Fund-ID geführt: 0 (E1–E33 sind geprüfte Stellen ohne Fund-ID)')
fehlt = [i for i in roh if i not in bl_ids]
print('Fehlend (weder Backlog noch entkräftet):', fehlt or 'keine')
print('Im Backlog, aber nicht im Anhang:', [i for i in bl_ids if i not in roh] or 'keine')
c = collections.Counter(r[1] for r in rows)
print('Prio:', ', '.join(f'{p} = {c.get(p,0)}' for p in ['P0','P1','P2','P3']))
```

Ausgabe:

```text
Rohfunde im Anhang (fett gesetzte Fund-IDs): 81 FC-001 bis FC-081
Lücken in der Spanne FC-001..FC-081: keine
IDs im Anhang ausserhalb der Spanne: ['FC-082']
Zeilen im Backlog: 81 | doppelt: keine
Unter «Explizit entkräftet» als eigene Fund-ID geführt: 0 (E1–E33 sind geprüfte Stellen ohne Fund-ID)
Fehlend (weder Backlog noch entkräftet): keine
Im Backlog, aber nicht im Anhang: keine
Prio: P0 = 2, P1 = 19, P2 = 43, P3 = 17
```

---

## Anhang: Rohfunde Pass 0–3

Wortlaut von Pass 0 bis Pass 3 unverändert.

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

---

## Pass 2A: Zahlen-Konsistenz, Arithmetik, Clamping, 4-Fälle-Stresstest und Formel-Spiegel

Stand 30.12.2026, Agent claude, Branch `audit/func-2027-q1`. Kein App-Code geändert. `npm test`: 9 Dateien, 96 Tests grün.
Vorgehen: Jede Kennzahl aus dem Steckbrief von der Formel in `src/rechnen.js` bis zur Anzeige in `src/main.js` verfolgt (Kacheln, Lohnberechnung, Arbeitszeit, Wochensumme, Tagesfenster, Jahr-Tabelle, Hochrechnung, Ferien, Abgleich). Alle Rechenbeispiele mit **erfundenen Werten** (Vollzeit 5'000.00, Pensum 80 %, Wochenstunden 46.25, Tagessoll 7.40 h, Sätze wie in `test/rechnen.test.js`), gerechnet mit Node-Skripten in `/tmp`, die `src/rechnen.js` direkt laden. Ein `AUTO-FUNC-PRESCAN` liegt nicht vor; `Math.min`/`Math.max`/`Math.round`/`toFixed`/`toLocaleString` per Suche vollständig geprüft.
Belegte Rechenregeln (Tagessoll, Nacht-Zeitgutschrift pro Schicht, 13. Monatslohn im November, Zuschlag-Ansätze auf dem Vollzeitlohn, Brutto auf 5 Rappen, Vorauszahlung ohne Zuschläge ab dem 16., Pause 0.50 h) gelten als Soll und werden nicht in Frage gestellt.

### 2A.1 Neue Funde

**FC-022** · [Belegt] · Zahlen / Rundung · `src/rechnen.js` `r5`, `r2` (verwendet in `monatsDaten` für Sozialabzüge, Quellensteuer, Zuschläge, Brutto; in `satzAbend`/`satzNacht`/`satzSonntag`)
- Zitat: `export const r5 = x => Math.round(x * 20) / 20;`
- Zitat: `export const r2 = x => Math.round(x * 100) / 100;`
- Heute: Beide runden mit Gleitkommazahlen ohne Ausgleich. Liegt ein Betrag genau auf der Mitte (z. B. 170.925 oder 8.075), ist er im Rechner oft minimal kleiner gespeichert und wird **ab-** statt aufgerundet. Skript mit erfundenen Werten, alle Bruttolöhne 3'000.00–10'000.00 in 5-Rappen-Schritten: AHV 5.30 % → 15 Fälle (z. B. Brutto 3'225.00: App 170.90 statt 170.95), ALV 1.10 % → 37 Fälle (Brutto 3'075.00: 33.80 statt 33.85), NBU 1.07 % → 3 Fälle; KTG und zwei geprüfte Quellensteuersätze: 0. Bei den Ansätzen (`r2`): Stundenansatz 16.15 × 50 % = 8.075 → App 8.07 statt 8.08 (107 von 4'500 geprüften Ansätzen beim Sonntag, 52 bei der Nacht). Dasselbe bei der Nacht-Zeitgutschrift (`Math.round(t.nachtStd * 60 * (P.zNachtZeit || 0))`, Skript über alle Nachtanteile 1–60 Minuten): 5 Minuten Nacht (Beginn 05:55 oder Ende 23:05) ergeben 0 statt 1 Minute, 35 Minuten (Beginn 05:25 oder Ende 23:35) 3 statt 4 Minuten; 15, 25, 45 und 55 Minuten runden richtig auf. Die echten Abrechnungen und Journale stimmten bisher, weil kein Halbwert getroffen wurde; es kann aber in einem einzelnen Monat 5 Rappen (bzw. beim Ansatz jeden Monat 1 Rappen pro Stunde) Abweichung geben. Dass Coop bei Halbwerten aufrundet, ist [Wahrscheinlich] (kaufmännische Rundung), nicht belegt.
- Soll: Rundung auf exakte Rappen, z. B. erst auf ganze Zehntelrappen runden (`Math.round(x * 1000) / 1000`) und danach auf 5 Rappen bzw. Rappen; mit Test für die Halbwerte oben (auch 5 und 35 Minuten Nacht).

**FC-023** · [Wahrscheinlich] · Zahlen / Kappung · `src/rechnen.js` `steuersatz`, `TARIFE`
- Zitat: `const i = Math.min(T.length - 1, Math.ceil((brutto - 1650) / 50));`
- Heute: Die Tabellen haben 168 Stufen bis 10'000.00 Brutto. Darüber bleibt der Satz still auf der letzten Stufe (2026: 16.59 %, 2027: 16.45 %). Fall C mit erfundenem Monatslohn 7'000.00: November mit 13. Monatslohn = Brutto 14'000.00, gerechnet mit 16.59 %. Die Berner Tabellen gehen über 10'000 hinaus und steigen weiter [Wahrscheinlich]; ob ein echter Monat (vor allem der November) über 10'000 kommt, ist hier nicht beurteilbar (persönliche Werte nicht im Repo).
- Soll: Tabelle über den höchsten möglichen Monatsbrutto (November) hinaus erfassen oder bei Überschreitung sichtbar warnen statt still zu deckeln.

**FC-024** · [Belegt] · Zahlen / Periodenlogik · `src/rechnen.js` `vollstaendig`, `src/main.js` `tagZustand`, `renderJahr` (`kmi`)
- Zitat: `if ((e.t || 'arbeit') === 'arbeit' && !(e.v && e.b)) return false;`
- Zitat: `if (t.feiertag) return {art: 'leer', ruhig: true, text: t.feiertag, std: gutschrift(t)};`
- Heute: Die Tageszeile behandelt einen Feiertag ohne Eintrag als erledigt (nicht «offen», kein Knopf «Frei»). `vollstaendig()` verlangt dagegen für jeden Tag einen Eintrag (Zeile davor: `if (!e) return false;`). Ein Monat mit Feiertag wird darum nie «vollständig», solange man den Feiertag nicht von Hand auf «Frei» setzt. Skript, Dezember 2026, alle Tage erfasst ausser 25./26.: `vollstaendig` = false, Kachel «bis heute» +17.90 h; mit «Frei» an beiden Feiertagen: true, «Monatsende» +18.40 h. Folge: Im laufenden Monat springt die Kachel nicht auf «Monatsende», und in «Jahr» rückt Kachel Zeitkonto («Ende …») und die Spalte Zeitsaldo nicht auf diesen Monat vor.
- Soll: Ein Feiertag ohne Eintrag zählt für `vollstaendig` wie ein erfasster Tag (gleiche Regel wie in der Tageszeile).

**FC-025** · [Belegt] · Zahlen / seitenübergreifend · `src/main.js` `renderJahr` (Kachel Netto), `src/rechnen.js` `jahresDaten`, `zaehltMonat`, `hatEintraege`
- Zitat: `for (let i = 0; i < 12; i++) if (zaehltMonat(Y, i)) bis = i;`
- Zitat: `const bis = m.filter((x,i) => zaehltMonat(jahr, i));`
- Heute: Die Kachel heisst «Netto bis <letzter gezählter Monat>», summiert aber nur die gezählten Monate. Ein künftiger Monat zählt, sobald er einen Eintrag hat, der nicht «Frei» ist, also auch geplante **Ferien**. Skript, Jahr 2027 aus Sicht Dezember 2026: Schicht im Januar, Ferientag im Juli → gezählt werden Januar und Juli, Kachel «Netto bis Juli» = Netto Januar + Netto Juli; Februar bis Juni fehlen. In der Monatstabelle stehen Februar–Juni grau mit «–», Juli mit Betrag. Die Zahl auf der Kachel passt zu keinem Zeitraum.
- Soll: Entweder alle Monate bis und mit dem genannten Monat summieren oder nur bis heute (laufender Monat) und eine geplante Absenz zieht keinen Monat in die laufende Summe. Entscheid in Pass 4 (Challenge-Frage).

**FC-026** · [Belegt] · Zahlen / Vorzeichen · `src/main.js` `sgn`, `std` (Kachel Zeitsaldo, Arbeitszeit, Jahr-Tabelle, Abgleich Zeitkonto)
- Zitat: `const sgn = n => (n>0?'+':'') + std(n);`
- Heute: Das Vorzeichen kommt vom ungerundeten Wert. Saldo, der rechnerisch genau 0 ist, zeigt je nach Rechenrauschen «+0.00 h», «0.00 h» oder «−0.00 h». Skript Februar 2026 (20 Werktage, Soll 148.00 h): 20 Schichten 08:00–15:54 → Saldo 5.7·10⁻¹⁴ → «+0.00 h»; 10 × 08:00–15:57 und 10 × 08:00–15:51 → Saldo −2.8·10⁻¹⁴ → «−0.00 h». Ein Minus bei null ist irreführend (Regel «Abzüge/negative Werte mit Minus»).
- Soll: Zuerst auf 2 Stellen runden, dann Vorzeichen setzen (0.00 ohne Vorzeichen).

**FC-027** · [Belegt] · Zahlen / Daten · `src/main.js` `renderParam` (Parameterfeld `change`), `src/rechnen.js` `paramsFuer`
- Zitat: `neu.monatslohn = r5(vz * pe);`
- Heute: Der Monatslohn wird beim Ändern von Vollzeitlohn oder Teilzeitfaktor einmal ausgerechnet und **im Jahr der Änderung** gespeichert. Ein späteres Jahr mit eigenem Monatslohn, das den Teilzeitfaktor vom Vorjahr erbt, rechnet danach mit zwei Ständen. Skript: 2026 Vollzeit 5'000.00 / 80 %, 2027 eigener Vollzeitlohn 5'200.00 (Monatslohn 4'160.00). Wird danach der Teilzeitfaktor 2026 auf 60 % gesetzt, erbt 2027 60 % (Tagessoll 5.55 h), behält aber Monatslohn 4'160.00 statt 3'120.00. Sollzeit und Lohn 2027 passen nicht mehr zusammen, ohne dass etwas angezeigt wird.
- Soll: Monatslohn aus den wirksamen Werten des Jahres ableiten (oder beim Ändern alle späteren Jahre mit eigenem Monatslohn nachführen). Berührt das Datenmodell, also Rückfrage vor dem Bau.

**FC-028** · [Nicht beurteilbar] · Zahlen / Regel · `src/rechnen.js` `tagDaten`, `monatsDaten` (`zeitNacht`, `naechte`)
- Zitat: `const nachtStd = istSoFt ? 0 : sp.nt;`
- Heute: An Sonn- und Feiertagen setzt `tagDaten` die Nachtstunden auf 0, weil nur der höchste **Geld**zuschlag gilt (GAV Art. 39.1, im Code so begründet). `zeitNacht` (Nacht-Zeitgutschrift, GAV Art. 37.1) und der Zähler `naechte` lesen aber denselben Wert. Folge: Eine Frühschicht 05:00–13:00 am 1.1.2027 (Neujahr) oder am Samstag-Feiertag 26.12.2026 bekommt 0 statt 6 Minuten Zeitgutschrift; eine Sonntagsschicht bis 23:30 0 statt 3 Minuten. Ob Coop die Zeitgutschrift an Sonn- und Feiertagen gibt, ist im Repo nicht belegt (die belegten Journale Sep–Nov 2026 hatten nur den Bettag, einen Sonntag).
- Soll: Mit dem nächsten Monatsjournal prüfen, das eine Schicht vor 06:00 oder nach 23:00 an einem Sonn- oder Feiertag zeigt (z. B. Dezember 2026/Januar 2027). Gibt Coop die Gutschrift, muss `zeitNacht` die Nachtstunden vor der Sonntagsregel (`sp.nt`) nehmen. Verwandt mit Backlog B «R3» (Samstag-Feiertag 26.12.2026) und F5 (Grenze 24 Nächte).

**FC-029** · [Belegt] · Zahlen / Plan vs. Ist · `src/rechnen.js` `jahresDaten`, `src/main.js` `ferienHtml`
- Zitat: `ferienTage: sum('ferienTage'), krankTage: sum('krankTage'), krankKT: sum('krankKT')};`
- Heute: «Bezogen» und «Rest» im Block Ferien zählen alle Ferientage des ganzen Jahres, auch eingetragene künftige. Netto, Zeitsaldo und Zeitkonto im selben Screen zählen dagegen nur bis heute bzw. bis zum letzten gezählten Monat. Wer im Januar Ferien für den Sommer einträgt, sieht sie schon als «Bezogen». Der Rest stimmt als «noch nicht verplant», das Wort «Bezogen» aber nicht.
- Soll: Entscheid: bezogen und geplant getrennt zeigen (z. B. «Bezogen 3, geplant 10 von 25») oder das Wort an die Zahl anpassen (Wortlaut in Pass 3).

**FC-030** · [Belegt] · Zahlen / Teilbeträge = Total · `src/rechnen.js` `monatsDaten`, `src/main.js` `updateMonat` (Karte Lohnberechnung)
- Zitat: `const brutto = r5(grundlohn + dreizehn + sonderBetrag + ferienEntsch + zuschlag);`
- Heute: Grundlohn, 13. Monatslohn und Zuschläge sind schon auf 5 Rappen gerundet, Abs.Entsch. Ferien (`fent`, aus `leseBetrag` auf 2 Stellen) und Sonderposten nicht. Ist ein solcher Wert kein Vielfaches von 5 Rappen, ergeben die Zeilen der Lohnberechnung nicht den Bruttolohn: erfunden 4'000.00 + 123.42 → Zeilensumme 4'123.42, Bruttolohn 4'123.40; Netto und Abgleich weichen dann ebenfalls ab. Ob Coop solche Beträge je mit 1 oder 2 Rappen ausweist, ist nicht beurteilbar.
- Soll: Brutto als exakte Summe der gezeigten Zeilen (nur die einzelnen Zuschlagsbeträge auf 5 Rappen), oder Abs.Entsch. beim Eintippen auf 5 Rappen runden. Erst mit einer echten Abrechnung ändern (Rechenregel).

**FC-031** · [Belegt] · Zahlen / doppelte Rechenlogik · `src/rechnen.js` `tagDaten`, `src/main.js` `auswahlNachfuehren`
- Zitat: `const zuschlag = abendStd * satzAbend() + nachtStd * satzNacht() + soFtStd * satzSonntag();`
- Heute: Das Tagesfenster zeigt neben den Stunden den Zuschlag des Tages ungerundet («+ 14.25»), die Lohnberechnung rechnet pro Kategorie mit der auf 2 Stellen gerundeten Monatssumme der Stunden und rundet den Betrag auf 5 Rappen. Skript: 8 Schichten 14:07–22:52 → je «+ 14.25» (Summe 114.00), Lohnberechnung Abend 113.95. Zwei Rechenwege für denselben Zuschlag.
- Soll: Hinnehmbar als Richtwert; sonst den Tageswert gleich runden wie die Monatsrechnung oder nur die Stunden zeigen. P3.

**FC-032** · [Belegt] · Zahlen / doppelte Rechenlogik · `src/main.js` `gutschrift`, `tagZustand` gegenüber `src/rechnen.js` `monatsDaten`
- Zitat: `return (t.typ === 'ferien' || t.typ === 'krankheit') && wd >= 1 && wd <= 5 ? tagStunden() : 0;`
- Heute: Welche Tage ein Tagessoll gutgeschrieben bekommen, steht zweimal: in `monatsDaten` (Saldo, Kachel, Arbeitszeit) und in `gutschrift`/`tagZustand` (Tageszeile, Wochensumme). `src/main.js` hat keinen Test. Die beiden Stellen laufen heute schon auseinander: «Unbezahlt» in der Tageszeile (FC-037, bekannt D1) und Feiertage vor dem Erfassungsbeginn (FC-020, bekannt D6).
- Soll: Gutschrift pro Tag nur in `src/rechnen.js` rechnen (z. B. Feld in `tagDaten`) und in Zeile, Woche und Monat dieselbe Zahl verwenden; mit Test.

**FC-033** · [Belegt] · Zahlen / doppelte Rechenlogik · `src/main.js` `ferienHtml`, `renderParam` (Block Ferien)
- Zitat: `(S.ferienJahr&&S.ferienJahr[String(Y)]!=null)?S.ferienJahr[String(Y)]:P.ferienTage`
- Heute: Der Ferienanspruch des Jahres wird in «Jahr» (`ferienHtml`, `const anspruchT = (perJahr != null) ? perJahr : P.ferienTage;`) und in den Einstellungen («Anspruch JJJJ») je eigen ausgerechnet. Ergebnis heute gleich, aber die Regel steht zweimal.
- Soll: eine Funktion `ferienAnspruch(jahr)` in `src/rechnen.js`. P3.

**FC-034** · [Belegt] · Zahlen / Invariante · `src/rechnen.js` `monatsDaten`, `jahreslohn`
- Zitat: `const dreizehn = ((mi + 1) === P.dreizehnterMonat) ? r5(dreizehnter(jahr)) : 0;`
- Heute: Der 13. Monatslohn hängt nur an «Monat 13. Lohn», nicht an «Lohnzahlungen». Skript: Lohnzahlungen 12 → November trotzdem mit 13. Monatslohn 4'000.00, während die Pensionskasse mit einem Jahreslohn von 12 Monatslöhnen rechnet. Bei Coop heute ohne Folge (immer 13), aber die beiden Felder können sich widersprechen.
- Soll: entweder Lohnzahlungen 12 = kein 13. Monatslohn, oder das Feld «Lohnzahlungen» nur für die PK benennen. P3.

**FC-035** · [Wahrscheinlich] · Zahlen / Regel · `src/rechnen.js` `monatsDaten` (`unbezahltWT`, `grundlohn`)
- Zitat: `const soll = (wtage - unbezahltWT) * tag;`
- Heute: Ein Tag «Unbezahlt» senkt nur das Soll; der Monatslohn bleibt voll. Skript März 2026: ohne Einträge Brutto 4'000.00, Soll 162.80 h; mit 3 Tagen unbezahlt Brutto 4'000.00, Soll 140.60 h. Rechnerisch wirkt «Unbezahlt» damit wie ein bezahlter freier Tag. Bei Monatslohn zieht der Arbeitgeber unbezahlten Urlaub üblicherweise vom Lohn ab [Wahrscheinlich]; eine Abrechnung mit unbezahltem Tag liegt im Repo nicht vor.
- Soll: Frage an Yannic (nicht dringend, für Pass 4): Kommt «Unbezahlt» vor, und zeigt die Coop-Abrechnung dann einen Lohnabzug? Erst mit Beleg ändern.

**FC-036** · [Nicht beurteilbar] · Zahlen / Kappung · `src/rechnen.js` `monatsDaten` (Zweig `historisch`), `src/main.js` `updateMonat`, `renderJahr` (Hochrechnung)
- Zitat: `soz: Math.max(0, hist.b - hist.q - hist.n), steuer: hist.q, netto: hist.n,`
- Heute: In Monaten aus der Stundenlohn-Zeit sind «Sozialabzüge» der Rest aus Brutto − Quellensteuer − Netto. Darin stecken alle übrigen Abzüge (auch eine allfällige Pensionskasse), und in der Hochrechnung «Jahr» landen sie unter «Sozialabzüge» statt «Pensionskasse». Wäre Netto + Quellensteuer grösser als Brutto (Tippfehler im Import), deckelt `Math.max` still auf 0, und die Zeilen ergeben nicht mehr den Nettolohn. Ob in diesen Monaten PK abgezogen wurde, ist ohne Abrechnung nicht beurteilbar.
- Soll: Zeile im historischen Monat «Übrige Abzüge» nennen oder PK getrennt erfassen; bei negativem Rest nicht deckeln, sondern sichtbar machen. P3.

### 2A.2 Bekannte Punkte, neu geprüft

**FC-037** · [Belegt] · Zahlen / Semantik · bekannt: D1 · `src/main.js` `tagZustand`
- Zitat: `const h = t.feiertag || t.typ === 'frei' ? gutschrift(t) : (wd >= 1 && wd <= 5 ? tagStunden() : 0);`
- Heute: «Unbezahlt» an einem Werktag zeigt in der Zeile das Tagessoll (mit erfundenen Werten 7.40 h), `gutschrift` und `monatsDaten` schreiben 0 gut; die Wochensumme zählt den Tag mit 0. Zeile und Woche widersprechen sich. Bestätigt. Ursache siehe FC-032.
- Soll: wie Backlog D1.

**FC-038** · [Belegt] · Zahlen / Rundung · bekannt: D4 · `src/main.js` `updateMonat` (Wochensumme)
- Zitat: `wsum[w].h += t.total + gutschrift(t);`
- Heute: Die Woche summiert ungerundete Tageswerte, die Zeilen zeigen gerundete. 3 Schichten 08:00–15:50 → je «7.33 h», Woche «22.00 h». Bestätigt.
- Soll: wie Backlog D4.

**FC-039** · [Belegt] · Zahlen / Plan vs. Ist · bekannt: D5 · `src/rechnen.js` `saldoKachel`
- Zitat: `if (ym > hym) return hatEintraege(jahr, mi) ? {wert: M.saldo, notiz: 'Plan'} : {wert: null, notiz: ''};`
- Heute: Ein künftiger Monat mit einer einzigen Schicht (06:00–14:30) zeigt «Plan» −154.80 h, weil das ganze Monatssoll gegen eine Schicht steht. Bestätigt.
- Soll: wie Backlog D5.

**FC-040** · [Belegt] · Zahlen / Periodengültigkeit · bekannt: D3 · `src/rechnen.js` `paramsFuer`
- Zitat: `Object.keys(S.jahre || {}).map(Number).filter(y => !isNaN(y) && y <= jahr).sort((a,b) => a-b)`
- Heute: Parameter gelten pro ganzes Jahr; eine Lohn- oder Pensumänderung im Juni rechnet Januar–Mai rückwirkend neu (Netto, Zeitsaldo, Zeitkonto, Abgleich). Bestätigt; Entscheid zu D3/I1 weiter offen.
- Soll: wie Backlog D3.

### 2A.3 Geprüft und in Ordnung (Kandidaten für «Explizit entkräftet»)
- **Division durch 0 / NaN:** Mit den leeren Grundwerten (`DEFAULTS`, Lohn 0, Pensum 0) rechnen Monat, Zeitkonto, Jahr, Stundenansatz und Tagessoll überall 0, nie `NaN` oder `Infinity` (Skript Fall A). Ferienbalken prüft `anspruchT ? … : 0`, Quellensteuersatz im historischen Monat `hist.b ? … : 0`; Wochenstunden, Pensum, Lohnzahlungen können nicht 0 gespeichert werden (`leseParameter`). Die «CHF 0.00»-Anzeige ist FC-018.
- **Locale-Leak:** Gespeichert und exportiert werden nur JavaScript-Zahlen und ISO-Texte (`JSON.stringify`, `toISOString`, Schlüssel `JJJJ-MM-TT`). `toLocaleString('de-CH')` und `toFixed` nur für die Anzeige. Rücklesen aus Feldern über `leseBetrag` / `leseParameter`, die Apostroph (auch «’»), Leerzeichen und Komma entfernen. Kein Fund.
- **Pause:** `splitStunden` zieht 0.50 h zuerst von Normal-, dann Abend-, dann Nachtstunden ab und wird nie negativ (Schicht kürzer als die Pause = 0 h). Entspricht dem Soll (Pass 0.6, Backlog D15 bleibt als Prüfung).
- **Ende vor Beginn / 24:00:** `parseZeit` lässt nur 00:00–23:59 zu, `splitStunden` gibt bei Ende ≤ Beginn 0, die Zeile zeigt «Endzeit zu früh». Entspricht dem Soll (keine Schichten über Mitternacht).
- **Vorauszahlung + Restzahlung = Netto:** `restNetto = netto - vorNetto` per Konstruktion; Kachel blendet Rest < 0.005 aus. Grenze 15./16.: Schicht am 15. zählt in die Vorauszahlung, am 16. nur in den Rest (Skript Fall D: Rest 0.00 bzw. 10.65).
- **Netto = Brutto − Sozialabzüge − PK − Quellensteuer:** alle drei Abzüge auf 5 Rappen, Netto exakt; Zeilen der Lohnberechnung ergeben das Netto (ausser FC-030 beim Brutto).
- **Zahlen-Deckelung beim Ferienbalken:** `Math.min(100, …)` deckelt nur die Balkenbreite; «Bezogen» und «Rest» zeigen den echten Wert, Rest negativ rot und mit «−». In Ordnung.
- **Weitere `Math.min`/`Math.max`:** `versicherterLohn` (Mindestens zwei Drittel, Regel), `splitStunden` (Zeitfenster), `ANSICHT`-Jahr ≥ `minJahr` (Navigation): kein stilles Abschneiden einer angezeigten Kennzahl.
- **Abgleich mit der Abrechnung:** Toleranz 0.005; Stunden werden ungerundet mit dem zweistelligen Abrechnungswert verglichen, Differenzen unter einem halben Rappen bzw. 0.005 h zeigen ✓. In Ordnung.
- **Nacht-Zeitgutschrift pro Schicht:** Rundung auf ganze Minuten geprüft für alle Nachtanteile 1–60 Minuten (früh vor 06:00 und spät nach 23:00). 15, 25, 45, 55 Minuten runden richtig auf; 5 und 35 Minuten nicht (siehe FC-022).
- **Datum und Perioden:** Alle Tage lokal (`new Date(… + 'T00:00:00')`, `setDate`), keine UTC-Verschiebung; Monatslänge über `new Date(jahr, mi+1, 0)` (Februar, Schaltjahr 2028 korrekt). Kalenderwoche ISO (1.1.2027 = KW 53, Gruppierung im Monat stimmt). Vormonat im Januar = Dezember des Vorjahres. Zeitkonto läuft über den Jahreswechsel (`zeitkonto` Schleife über Jahre). «Nächste Einsätze» über den Jahreswechsel mit den Parametern des Folgejahres (`tagDaten`) und zurückgesetztem `P`. Sommerzeit: N/A, Schichten beginnen frühestens 05:00. Ostern 2026–2030 geprüft (5.4., 28.3., 16.4., 1.4., 21.4.).
- **Rückgängig (Netto-Zustand):** Eintrag setzen und wieder löschen ergibt exakt den Ausgangswert (Skript Fall D: −154.80 → −162.80 h = leer).
- **Quellensteuer-Stufen:** `Math.ceil((brutto − 1650) / 50)` mit Brutto auf 5 Rappen: an den Stufengrenzen keine Gleitkomma-Abweichung (Grenzen sind ganze Franken). Stufenzuordnung selbst ist durch echte Abrechnungen belegt.
- **Konsistenz Netto:** Kachel Monat, Lohnberechnung, Jahr-Tabelle und Hochrechnung nutzen dieselbe `monatsDaten`-Zahl; Kachel «Jahr» siehe FC-025.
- **Konsistenz Zeitsaldo/Zeitkonto:** Kachel, Karte Arbeitszeit und Abgleich nutzen `saldoKachel`, `zeitkonto`, `kontoBis`; die bewusste Abweichung «bis heute» im laufenden Monat ist entschieden (16.12.2026). Abgleich im laufenden Monat ist FC-019 (bekannt D2).
- Nicht in Pass 2A: Bindestrich statt «−» bei negativen Beträgen (`chf`, bekannt C8) und Wortlaut «Bezogen» folgen in Pass 2B/3.

### 2A.4 Seitenübergreifender Zahlen-Abgleich

| Kennzahl | Stellen | Rechenweg | Ergebnis |
|---|---|---|---|
| Netto Monat | Kachel Monat, Lohnberechnung, Jahr-Tabelle, Abgleich | `monatsDaten().netto` überall | gleich |
| Netto Jahr | Kachel Jahr, Hochrechnung | `jahresDaten().netto` (gezählte Monate) bzw. `nettoVoll` (alle 12) | Kachel mit Lücken: FC-025 |
| Brutto | Lohnberechnung, Abgleich, Hochrechnung | `monatsDaten().brutto` | Zeilen ≠ Total möglich: FC-030 |
| Zuschlag | Tagesfenster ↔ Lohnberechnung | `tagDaten().zuschlag` ↔ `zAbendBetrag` usw. | zwei Wege: FC-031 |
| Stunden Tag/Woche/Monat | Tageszeile, Wochensumme, «Nächste Einsätze», Arbeitszeit | `t.total` + `gutschrift` (main.js) ↔ `monatsDaten` | doppelt: FC-032, FC-037, FC-038, FC-020 |
| Zeitsaldo Monat | Kachel, Arbeitszeit, Jahr-Tabelle | `saldoKachel` / `M.saldo` | gleich; Vorzeichen bei 0: FC-026; «vollständig» mit Feiertag: FC-024 |
| Zeitkonto | Kachel-Unterzeile, Arbeitszeit, Abgleich, Kachel Jahr | `zeitkonto` / `kontoBis` | gleich (Zeitpunkt je Screen benannt) |
| Ferien | Jahr «Bezogen/Rest», Einstellungen «Anspruch» | `jahresDaten().ferienTage`, Anspruch doppelt | FC-029, FC-033 |
| Monatslohn | Einstellungen, Lohnberechnung | gespeicherter Wert aus `r5(vz * pe)` | kann veralten: FC-027 |

### 2A.5 4-Fälle-Stresstest und Klartext-Formel-Spiegel
Alle Werte erfunden (Grundwerte wie oben), gerechnet mit `src/rechnen.js`.

| Kennzahl | Klartext-Formel (was der Code buchstäblich rechnet) | A Leer/Null | B Normal | C Extrem | D Gegenbewegung/Grenze |
|---|---|---|---|---|---|
| Brutto Monat | 5-Rp-Rundung von (Monatslohn, falls ab Startmonat) + 13. Monatslohn (nur im Monat «Monat 13. Lohn», = (Grundlöhne vorher + Anzahl Monatslohn-Monate × Monatslohn) / 12, auf 5 Rp) + Sonderposten + Abs.Entsch. Ferien + Σ je Kategorie (Monatsstunden auf 2 Stellen × Ansatz, auf 5 Rp); Sonn-/Feiertag: alle Stunden zum Sonntagsansatz | Grundwerte: 0.00; ohne Einträge: 4'000.00 | März 2026, gemischte Früh-/Spät-/Samstagsschichten, 1 Ferien-, 1 Krankheitstag: 4'154.05 | November, Monatslohn 7'000.00: 14'000.00 (mit 13.) | 1 Schicht 15. + 1 Schicht 16.: 4'105.00; nur 15. (Sonntag): 4'087.00 |
| Netto Monat | Brutto − (AHV, ALV, NBU, KTG je auf 5 Rp) − PK (0 unter Eintrittsschwelle, sonst versicherter Lohn × (Satz × Anteil + Spar) / 12 auf 5 Rp) − Quellensteuer (Brutto × Satz der Stufe, auf 5 Rp; 0 ab Monat nach «qstBis») | 0.00 / 3'100.50 | 3'206.60 | 10'066.90 (Satz bei 16.59 % gedeckelt, FC-023) | 3'172.50 |
| Vorauszahlung / Rest | Vorauszahlung = Netto aus (Brutto ohne Abs.Entsch. und nur mit Zuschlagsstunden vom 1.–15.); Rest = Netto − Vorauszahlung | 0.00 / 3'100.50 + 0.00 | 3'165.90 + 40.70 | 10'066.90 + 0.00 | 3'161.85 + 10.65 (Schicht am 16. nur im Rest) |
| Zeitsaldo Monat | Ist (Σ Stunden nach Pause) + Tagessoll × (Ferien- + Krankheitstage Mo–Fr ohne Feiertag) + Tagessoll × Feiertage Mo–Sa + Nacht-Zeitgutschrift (pro Schicht 10 % der Nachtstunden auf ganze Minuten, nicht an Sonn-/Feiertagen) − Tagessoll × (Werktage Mo–Fr − unbezahlte Werktage); «bis heute» = dasselbe nur bis und mit heute | 0.00 / −162.80 h (bis 15.3.: −74.00 h) | +25.00 h (Monat vollständig → «Monatsende») | Schicht kürzer als Pause = 0 h; Saldo genau 0 → «±0.00»: FC-026 | 31.12. Spätschicht bis 23:30: Nacht 3 Min. gutgeschrieben; 1.1. (Feiertag) 05:00–13:00: 0 Min. (FC-028); setzen + löschen = Ausgangswert |
| Zeitkonto | Σ Zeitsaldo aller Monate ab «zeitkontoAb» bis und mit Monat; im laufenden Monat: Konto Ende Vormonat + Saldo bis heute | 0.00 | Ende März −271.00 h (Januar und Februar ohne Einträge) | – | über den Jahreswechsel fortlaufend |
| Netto Jahr (Kachel) | Σ Netto der Monate, die schon erreicht sind oder einen Eintrag haben, der nicht «Frei» ist; Titel «Netto bis <letzter solcher Monat>» | Grundwerte 0.00; künftiges Jahr ohne Einträge «–» | Jahr 2026 komplett: alle 12 Monate | – | Januar + Juli (Ferien geplant): «Netto bis Juli» = 2 Monate (FC-025) |
| Ferien Rest | Anspruch (Ferientage pro Jahr bzw. abweichender Anspruch des Jahres) − Σ Ferientage Mo–Fr ohne Feiertag im ganzen Jahr (auch künftige) | Anspruch = Rest | 25 − 1 = 24 Tage | mehr Ferien als Anspruch: Rest negativ, rot mit «−», Balken bei 100 % | künftige Ferien zählen schon als «Bezogen» (FC-029) |

### 2A.6 Geprüfte Dateien Pass 2A
13 Dateien: `src/rechnen.js` (vollständig), `src/main.js` (alle Rechen- und Anzeigestellen: `chf`, `std`, `sgn`, `pct`, `parseZeit`, `gutschrift`, `tagZustand`, `updateMonat`, `kachelNetto`, `kachelSaldo`, `zeitKarte`, `renderNaechste`, `abgleich`, `zeigeBetrag`, `renderJahr`, `ferienHtml`, `feldWert`, `renderParam`, Import, `pruneAlt`), `src/parameter.js`, `src/betrag.js`, `src/tage.js`, `src/wochen.js`, `test/rechnen.test.js`, `test/parameter.test.js`, `test/betrag.test.js`, `test/tage.test.js`, `test/vorschlag.test.js`, `test/wochen.test.js`, `test/sicherung.test.js`. Dazu als Soll: `CLAUDE.md`, `docs/entscheidungen.md`, `docs/ui-standards.md`, `docs/backlog.md`.

Ergebnis Pass 2A: **19 Funde, FC-022 bis FC-040** (15 neu, 4 bekannt und neu geprüft). Fragen an Yannic: keine, die Pass 2B blockiert. Für Pass 4 vorgemerkt: FC-025 (welcher Zeitraum für «Netto bis …»), FC-029 (geplante Ferien als «Bezogen»), FC-035 (Lohnabzug bei «Unbezahlt»?). Nächste Fund-ID: `FC-041`.

---

## Pass 2B: Listen-Logik, Entitäten-Semantik, CRUD-Kaskaden, Eingaben und Backup/Migration

Stand 30.12.2026, Agent claude, Branch `audit/func-2027-q1`. Kein App-Code geändert. `npm test`: 9 Dateien, 96 Tests grün.
Vorgehen: Jede Liste (Tage pro Woche, «Frühere Wochen», «Nächste Einsätze», übliche Schichten der Tagesauswahl, Monatstabelle und Ferien in «Jahr», Abrechnungstabelle) von der Datenquelle über Filter, Sortierung und Gruppierung bis zu Zählern und Summen verfolgt. Dazu Erstellen → Bearbeiten → Löschen → Rückgängig eines Tages, die Kaskaden von «Jahr leeren», «Parameter JJJJ zurücksetzen», Import und «Sicherung zurückholen» sowie alle Eingabefelder (`parseZeit`/`autoFormat`, `leseBetrag`, `leseParameter`). Prüfskripte in `/tmp` mit **erfundenen Werten** (Vollzeit 5'000.00, Pensum 80 %, Wochenstunden 46.25), die `src/rechnen.js`, `src/parameter.js` und die Funktionen `parseZeit`/`autoFormat` aus `src/main.js` laden.
Funde mit «bekannt: …» stehen schon in `docs/backlog.md` Abschnitt D und wurden hier neu am Code geprüft. Ursachen, die schon in Pass 1 oder 2A stehen, sind nur verwiesen.

### 2B.1 Neue Funde

**FC-041** · [Belegt] · Listen / Gruppensumme · `src/main.js` `tagZustand` (Zweig Schicht), `updateMonat` (Wochensumme)
- Zitat: `` return {art: 'erfasst', text: `${ent.v}–${ent.b}`, std: t.total, zuschlag: t.zuschlag}; ``
- Heute: Arbeitet man an einem Feiertag von Montag bis Samstag (z. B. Berchtoldstag oder Stephanstag), zeigt die Tageszeile nur die gearbeiteten Stunden. Die Wochensumme rechnet aber `t.total + gutschrift(t)` und zählt das Tagessoll für den Feiertag dazu. Skript, Freitag 2.1.2026, Schicht 08:00–16:30: Zeile «8.00 h», Beitrag zur Woche 15.40 h. Die sichtbaren Zeilen ergeben die Wochensumme nicht mehr. Der Zeitsaldo des Monats stimmt (gleiche Regel wie `monatsDaten`), nur die Zeile verschweigt die Gutschrift. Dasselbe gilt für einen Feiertag mit fehlerhafter Zeit («Ende fehlt»): Die Zeile zeigt keine Stunden, die Woche zählt 7.40 h. Ursache verwandt mit FC-032 (Gutschrift an zwei Orten), aber eigene Stelle.
- Soll: Zeile und Woche zeigen für einen Feiertag mit Schicht dieselbe Zahl, z. B. Stunden plus «Feiertag 7.40 h» in der Zeile oder die Woche ohne unsichtbaren Anteil.

**FC-042** · [Belegt] · Semantik / Vorzeichen · `src/main.js` `updateMonat` (Karte Lohnberechnung), `renderJahr` (Hochrechnung)
- Zitat: `+ row('Pensionskasse', '−'+chf(M.pk))`
- Heute: Abzüge erhalten ihr Minus als fest vorangestelltes Zeichen, auch wenn der Betrag 0 ist. Liegt der Jahreslohn unter der Eintrittsschwelle, zeigt die Lohnberechnung «Pensionskasse −0.00»; ohne geladene Parameter (FC-018) auch «Sozialabzüge −0.00»; in der Hochrechnung «Jahr» «Pensionskasse −0.00» und «Quellensteuer −0.00» (diese wird dort im Gegensatz zum Monat nicht ausgeblendet, wenn sie 0 ist). Ein Minus vor Null ist irreführend; anderes Codestück als FC-026 (dort `sgn`).
- Soll: Abzug 0 ohne Minus zeigen («0.00») oder die Zeile weglassen wie die Quellensteuer im Monat.

**FC-043** · [Belegt] · Semantik / Vorzeichen · `src/main.js` `abgleich`, `updateMonat` (Spalte Differenz), `renderMonat` (Tabellenkopf)
- Zitat: `const d = (calc == null || v === undefined || v === null || v === '' || isNaN(v)) ? null : Number(v) - calc;`
- Heute: Die Differenz in «Abrechnung prüfen» ist Abrechnung minus App. «+0.05» heisst also «die Abrechnung zeigt 5 Rappen mehr als die App». Die Spalte hat keine sichtbare Überschrift (nur für Vorleser: «Differenz»), und die Zeile «App» steht links. Wer von links nach rechts liest, versteht «+0.05» leicht als «die App rechnet 5 Rappen zu viel». Rot und das Vorzeichen sind über alle Zeilen einheitlich, nur die Richtung ist nirgends erkennbar.
- Soll: Entscheid (Pass 4): Richtung beibehalten und die Spalte sichtbar benennen, oder Vorzeichen als «App minus Abrechnung». Kein neuer Hinweistext nötig, falls der Spaltenkopf reicht.

**FC-044** · [Belegt] · Listen / Zähler · `src/main.js` `tagZustand`, `updateMonat` (Zähler «offen»)
- Zitat: `return {art: t.d <= heuteD && !gesperrt ? 'offen' : 'leer', knoepfe: !gesperrt, text: '–', ruhig: true};`
- Heute: Der heutige Tag ohne Eintrag gilt schon am Morgen als «offen» (Punkt beim Datum, Zähler «1 offen» in der Woche), auch wenn die Schicht erst am Abend ist. Der bestätigte Steckbrief nennt «offen» als «vergangen, ohne Eintrag».
- Soll: Entscheid: «offen» erst ab dem Folgetag (`<`), oder heute bewusst mitzählen und den Steckbrief anpassen. P3.

**FC-045** · [Belegt] · Daten / Kaskade / Semantik · `src/main.js` `renderMonat` (Feld `fent`), `renderParam` (`#rst` «Jahr leeren»)
- Zitat: `S.ferienEntsch = Object.assign({}, S.ferienEntsch);`
- Heute: «Abs.Entsch. Ferien» steht als erste Zeile in der Tabelle «Abrechnung prüfen», wird aber nicht wie die übrigen Abrechnungswerte in `abrechnung/JJJJ-MM` gespeichert, sondern in den Parametern (`settings/main`). Folgen: (1) «Jahr JJJJ leeren» löscht Tage und Abrechnungswerte (`A`), lässt aber `S.ferienEntsch` des Jahres stehen; nach dem Leeren steht der Betrag weiter im Feld, und Bruttolohn und Nettolohn der Monate enthalten ihn weiter. (2) Für diesen Wert gilt die Konfliktregel der Parameter (ganzes Dokument), nicht die der Abrechnung (pro Monat): Trägt ein Handy den Betrag ein, während das andere einen Lohnparameter ändert, kann einer der beiden Werte verloren gehen (selten, Konfliktregel als Soll akzeptiert). Verwandt mit bekannt: C1 (Text von «Jahr leeren»).
- Soll: «Jahr leeren» entfernt auch `ferienEntsch` der Monate dieses Jahres (oder der Bestätigungstext sagt, dass der Betrag bleibt). Ein Umzug nach `abrechnung/` wäre eine Datenmodell-Änderung mit Migration und Rückfrage.

**FC-046** · [Belegt] · Daten / Kaskade · `src/main.js` `renderParam` (`#pres` «Parameter JJJJ zurücksetzen»), `src/rechnen.js` `paramsFuer`
- Zitat: `S.jahre = Object.assign({}, S.jahre); delete S.jahre[String(Y)];`
- Heute: Das Zurücksetzen entfernt alle eigenen Werte des Jahres. Spätere Jahre, die einzelne Werte von diesem Jahr erben, ändern sich mit, ohne dass der Bestätigungstext das sagt («Eigene Werte für JJJJ entfernen. Das Jahr übernimmt wieder die Werte des Vorjahres.»). Skript mit erfundenen Werten: 2026 mit Vollzeitlohn, Pensum 80 %, Wochenstunden 46.25; 2027 nur mit eigenem Vollzeit- und Monatslohn. Nach «Parameter 2026 zurücksetzen» rechnet 2027 mit Pensum 0 und Wochenstunden 41 aus den Grundwerten: Tagessoll 0.00 h, Soll März 0.00 h statt 170.20 h, Bruttolohn unverändert 4'160.00. Im ersten Jahr (2026) gibt es kein Vorjahr; es gelten die Stammwerte in `S` (je nach Datenstand leer). Abgefedert durch die Sicherung davor (aber siehe FC-005). Verwandt mit bekannt: C12 (Wortlaut im ersten Jahr) und FC-027.
- Soll: Bestätigungstext nennt die betroffenen Folgejahre, oder die geerbten Werte werden vor dem Entfernen in das nächste Jahr mit eigenen Werten übernommen. Entscheid in Pass 4.

**FC-047** · [Wahrscheinlich] · Eingabe / Wirkung · `src/main.js` `renderParam` (Block Ferien), `ferienHtml`
- Zitat: `${fld('ferienTage','Ferientage pro Jahr','','1')}`
- Heute: Hat ein Jahr einen abweichenden Anspruch in `S.ferienJahr` (Eintrittsjahr, GAV Art. 41.3; nur per Import oder alter Migration gesetzt, in der App nicht änderbar), ändert das Feld «Ferientage pro Jahr» für dieses Jahr weder «Anspruch JJJJ» noch «Rest» in «Jahr». Die Eingabe wird gespeichert und als gültig angezeigt, wirkt aber erst ab dem Folgejahr. Ob `S.ferienJahr` für 2026 gesetzt ist, ist ohne die echten Daten nicht beurteilbar; der Code-Weg ist belegt. Verwandt mit FC-033 (Anspruch doppelt gerechnet).
- Soll: In einem Jahr mit abweichendem Anspruch zeigt das Feld diesen Anspruch und ändert ihn, oder das Feld ist für dieses Jahr gesperrt.

**FC-048** · [Belegt] · Eingabe / Zeit · `src/main.js` `parseZeit`, `autoFormat`, `felderVerbinden`
- Zitat: `else if (dig.length === 3){ h = +dig.slice(0,1); m = +dig.slice(1); }`
- Heute: Beim Tippen setzt `autoFormat` den Doppelpunkt nach zwei Ziffern, `parseZeit` liest drei Ziffern aber als H:MM. Was man sieht, ist nicht, was gespeichert wird. Skript: «143» → Anzeige «14:3» → gespeichert 01:43; «223» → «22:3» → 02:23; «930» → «93:0» → 09:30 (richtig gemeint, aber unlesbar angezeigt). Mit FC-011 (Speichern beim Verlassen) wird eine angefangene Eingabe «14:3» als 01:43 gespeichert. Das Feld zeigt danach «01:43», der Fehler ist also sichtbar; bei einem Ende wie 02:23 erscheint «Endzeit zu früh».
- Soll: Anzeige und Lesart gleich: entweder `autoFormat` setzt bei drei Ziffern «9:30», oder `parseZeit` lehnt «14:3» als unvollständig ab (rot statt Speichern).

**FC-049** · [Belegt] · Eingabe / Plausibilität · `src/parameter.js` `leseParameter`
- Zitat: `if (prozent && v > 100) return null;`
- Heute: Ausser Prozenten (höchstens 100) und «Monat 13. Lohn» (1–12, ganz) haben die Felder keine Obergrenze und keine Ganzzahl-Prüfung. Angenommen werden z. B. «Pause pro Schicht» 8 h (alle Schichten fast 0 h), «Wochenstunden» 4625 (vergessener Punkt; Tagessoll 740 h), «Lohnzahlungen» 12.5, «Teilzeitfaktor» 0.8 (gemeint 80 %, gespeichert 0.8 %, Monatslohn 40.00). Jede solche Eingabe rechnet sofort alle Monate des Jahres und der erbenden Folgejahre neu. Die Sicherung vor Parameteränderungen fängt das ab (siehe FC-005).
- Soll: Einfache Grenzen je Feld (z. B. Pause 0–2 h, Wochenstunden 1–60, Lohnzahlungen 12 oder 13, Teilzeitfaktor ab 10 %), sonst «Ungültiger Wert, nicht gespeichert.» wie heute. P2.

### 2B.2 Bekannte Punkte, neu geprüft

**FC-050** · [Belegt] · Daten / Import · bekannt: D11 · `src/main.js` `renderParam` (`#imp`)
- Zitat: `const neu = d.E ? Object.keys(d.E).length : 0;`
- Heute: Enthält die Datei keine Tage (`E` fehlt), meldet die Bestätigung «Neu: 0 Tageseinträge», obwohl die Tage unverändert bleiben (`if (d.E) E = d.E;`). Bestätigt.
- Soll: wie Backlog D11.

**FC-051** · [Belegt] · Daten / Import / Absturz · bekannt: D12 · `src/main.js` `renderParam` (`#imp`), Start (`localLoad` → `renderAll`), `src/rechnen.js` `hhmm`
- Zitat: `export function hhmm(t){ if(!t) return null; const [h,m]=t.split(':').map(Number); return h + m/60; }`
- Heute: Der Import prüft nur, ob `S`, `E` oder `A` vorhanden sind, nicht ihre Form. Skript mit erfundenen Tagen: Ein Tag `{v: 800, b: 1630}` (Zahl statt Text) bricht `zeitkonto` mit «t.split is not a function» ab; ein Tag `{v: '8', b: '16:30'}` ergibt Zeitkonto `NaN`. Der Import speichert vorher schon (`push` ruft `localSave`), und `renderAll()` steht beim Start auf oberster Ebene vor `initLogin()` und `startFirebase()`. Folge [Belegt am Code, auf dem Handy nicht geprüft]: Die App bleibt bei jedem Start leer, auch die Einstellungen mit «Sicherung zurückholen» erscheinen nicht, und über Firestore erreicht der kaputte Tag auch das andere Handy. Nur bei einer von Hand bearbeiteten oder fremden Datei wahrscheinlich, dann aber schwer zu beheben. Höhere Wirkung als im alten Audit (P3) angenommen.
- Soll: wie Backlog D12 (Formprüfung vor dem Überschreiben: `E` nur Tage `JJJJ-MM-TT` mit `v`/`b` im Format `HH:MM` oder leer und `t` aus den bekannten Arten); dazu `hhmm` robust gegen Nicht-Text.

**FC-052** · [Belegt] · Daten / Import · bekannt: D10 · `src/main.js` `pruneAlt`, Import, `startSync` (Empfang `monate`)
- Zitat: `Object.keys(E).forEach(k => { if (k < S.datenAb){ delete E[k]; w = true; } });`
- Heute: Tage vor `datenAb` werden nur beim Start lokal entfernt. Ein Import oder der Empfang von Firestore bringt sie wieder zurück, und sie werden auch in `monate/JJJJ-MM` geschrieben. Auf Summen wirkt das nicht, weil diese Monate leer gerechnet werden (`leerMonat`). Bestätigt, ohne Folgen für Zahlen.
- Soll: wie Backlog D10.

### 2B.3 Klartext-Filter- und Sortier-Regeln (für den Formel-Spiegel)

| Liste | Quelle | Filter | Sortierung / Tie-Breaker | Gruppierung / Grenzen | Zähler und Summen |
|---|---|---|---|---|---|
| Tage im Monat | `monatsDaten().tage` | alle Kalendertage 1. bis Monatsende | Datum aufsteigend (Schleife über die Tage), kein Gleichstand möglich | ISO-Kalenderwoche (`kw`), angeschnittene Wochen am Monatsrand nur mit den Tagen dieses Monats; jeder Tag genau einmal | Woche = Σ (Stunden + Gutschrift) ungerundet (FC-038, FC-041); «n prüfen» = Tage mit fehlerhafter Zeit; «n offen» = Tage bis und mit heute ohne Eintrag, ohne Feiertag (FC-044) |
| Frühere Wochen | Wochen vor der Woche mit heute | nur im laufenden Monat und erst ab zwei früheren Wochen | wie oben | Klappblock enthält die Wochen-Klappblöcke; Tage zählen in ihre Woche **und** in «Frühere Wochen» (gewollt, zwei getrennte Anzeigen) | Σ aller Tage der früheren Wochen |
| Nächste Einsätze | Tage ab heute | höchstens 21 Tage voraus, Art «Arbeit» mit Stunden > 0; die heutige Schicht nur bis zu ihrem Ende; ganze Liste weg, wenn die erste Schicht in einer offenen Woche sichtbar ist | Datum aufsteigend, höchstens 3 | über Monats- und Jahresgrenze | Stunden wie die Tageszeile (`t.total`), ohne Feiertagsgutschrift |
| Übliche Schichten (Tagesauswahl) | 56 Tage vor dem Tag | nur vollständige Schichten (`HH:MM`, Ende nach Beginn), keine Absenzen | zuerst die jüngste Schicht (= Vorschlag der Zeile), dann nach Häufigkeit; Gleichstand: jüngere zuerst (stabile Sortierung, getestet) | – | höchstens 3, jede einmal |
| Monate im Jahr | `jahresDaten().monate` | Monate vor dem Erfassungsbeginn (`leer`) ausgeblendet | Januar bis Dezember | – | Netto nur für gezählte Monate (`zaehltMonat`), Zeitsaldo nur bis Kachel-Monat `kmi` und nicht historisch; Σ der sichtbaren Netto = Kachel (ausgeblendete Monate haben 0), Zeitraum der Kachel siehe FC-025 |
| Ferien | `jahresDaten().ferienTage` | Ferien Mo–Fr ohne Feiertag, ganzes Jahr inkl. künftiger (FC-029) | – | Kalenderjahr | Rest = Anspruch − Bezogen; Anspruch siehe FC-033, FC-047 |
| Abrechnung prüfen | feste Liste von 8 Posten | nur bis laufender Monat (FC-019), auch vor Erfassungsbeginn (FC-020) | feste Reihenfolge | – | Differenz = Abrechnung − App, ✓ unter 0.005 (FC-043) |

### 2B.4 Geprüft und in Ordnung (Kandidaten für «Explizit entkräftet»)
- **Suche, Filter, Sortierwahl:** Die App hat keine Suche, keine Filter und keine wählbare Sortierung; «0 Treffer» gegen «0 Daten» ist N/A. Leere Woche zeigt «–», leere «Nächste Einsätze» verschwinden.
- **Gruppengrenzen:** Jeder Tag gehört genau einer Kalenderwoche; Wochen über den Monatswechsel erscheinen in beiden Monaten nur mit den eigenen Tagen (Spanne im Kopf, z. B. «29.–31.12.»). Kein Tag fällt heraus oder erscheint doppelt (ausser gewollt in «Frühere Wochen»).
- **Tageszeile, Woche und Monat bei Absenzen:** Ferien und Krankheit Mo–Fr = Tagessoll, Sa/So 0; Ferien oder Krankheit an einem Feiertag = nur die Feiertagsgutschrift, zählt nicht als Ferientag (GAV Art. 41.2). Zeile, Woche, Monat und «Bezogen» stimmen überein. Ausnahmen: «Unbezahlt» (FC-037) und Schicht am Feiertag (FC-041).
- **Einheitliche Identität:** Schichten, Absenzen und Feiertage werden in Tageszeile, Tagesauswahl (Stunden neben dem Titel), «Nächste Einsätze» und Lohnberechnung aus derselben Funktion `tagDaten` gelesen; die Farbe der Pillen ist für alle Schichten gleich (Entscheid 27.12.2026), Fehler rot mit Text. Ferien-Rest negativ rot mit «−».
- **Erstellen → Bearbeiten → Löschen → Rückgängig (Tag):** Pille, «Frei», übliche Schicht, Art und «Eintrag löschen» laufen alle über `tagSetzen` mit «Rückgängig» (Ausnahme FC-011). Ein Wechsel von einer Art zurück zu einer Schicht setzt `t: 'arbeit'` (`mitSchicht`); ein Eintrag ohne Zeiten und ohne Art wird gelöscht statt leer gespeichert. Rückgängig stellt genau den alten Wert her (Kopie `tagWert`), auch nach einem Tabwechsel (FC-013).
- **Kaskade Import / Zurückholen / Jahr leeren für Tage und Abrechnung:** Geschrieben werden alle Monate von vorher **und** nachher (`monate`-Set, `abrechnungsMonate`), entfernte Monate werden in Firestore geleert und kommen nicht vom anderen Handy zurück. Vorher wird gesichert. Ausnahme `ferienEntsch` (FC-045).
- **Keine Kategorien oder Konten:** Es gibt keine übergeordneten Objekte mit Verknüpfungen (Kategorie, Konto); verwaiste Referenzen sind N/A. Einzige Vererbung: Lohnparameter von Jahr zu Jahr (FC-046, FC-027).
- **Export → Import (Rundreise):** Skript mit erfundenen Werten (Schicht, Ferien, Frei, `ferienEntsch`, eigene Werte 2027, ein Abrechnungswert): `JSON.stringify` und Import (`Object.assign({}, DEFAULTS, d.S)`) ergeben dasselbe Netto Dezember, dasselbe Zeitkonto und denselben Bruttolohn Januar 2027. Der Export enthält alle Felder von `S`, `E`, `A`; nicht enthalten sind die Sicherung und die Darstellung (nur pro Handy, gewollt).
- **Import älterer Sicherungen:** `migriere()` hebt `S.v` auf 8; ältere Stände behalten eigenen Lohn, eigene Positionen und eigenen Ferienanspruch (getestet in `test/parameter.test.js`). `S.jahr` wird nach dem Import auf die Ansicht gesetzt. Import ohne Verbindung: gleiche Ursache wie FC-002.
- **Beträge eintippen (`leseBetrag`):** «1'000.50», «1’000.50», «12,50», «12.60-», «−12.60», «CHF 12» werden richtig gelesen (getestet); «1,000.50» und «1.234,50» werden rot abgelehnt statt falsch gelesen. Leer = Wert entfernen.
- **Lohnparameter eintippen (`leseParameter`):** Apostroph (auch «’»), Leerzeichen, Komma; leer, negativ, Text und unerlaubte 0 werden nicht gespeichert, der alte Wert kommt zurück (getestet). Grenzen siehe FC-049.
- **Sonderzeichen und Länge:** Zeitfelder haben `maxlength="5"` und lesen nur Ziffern (Emojis und Buchstaben fallen weg, ohne Ziffern rot). Freitexte gibt es nur im Import-Textfeld; angezeigte Texte aus den Daten (Art, Feiertag, Sonderposten) laufen durch `esc`.

### 2B.5 Geprüfte Dateien Pass 2B
16 Dateien: `src/main.js` (vollständig), `src/rechnen.js` (vollständig), `src/tage.js`, `src/parameter.js`, `src/betrag.js`, `src/sicherung.js`, `src/wochen.js`, `src/firebase.js`, `src/style.css` (Zustand «offen»), `index.html`, `firebase/firestore.rules`, `test/tage.test.js`, `test/vorschlag.test.js`, `test/parameter.test.js`, `test/betrag.test.js`, `test/sicherung.test.js`. Dazu als Soll: `CLAUDE.md`, `docs/entscheidungen.md`, `docs/ui-standards.md`, `docs/backlog.md`.

Ergebnis Pass 2B: **12 Funde, FC-041 bis FC-052** (9 neu, 3 bekannt und neu geprüft). Fragen an Yannic: keine, die Pass 3 blockiert. Für Pass 4 vorgemerkt: FC-043 (Richtung der Differenz), FC-044 (zählt heute als «offen»?), FC-046 (Zurücksetzen mit erbenden Folgejahren). Nächste Fund-ID: `FC-053`.

---

## Pass 3: Wording, Bedeutungs-Wahrheit, Terminologie, Schweizer «ss» und Lokalisierung

Stand 30.12.2026, Agent claude, Branch `audit/func-2027-q1`. Kein App-Code geändert. `npm test`: 9 Dateien, 96 Tests grün.
Vorgehen: Alle sichtbaren Texte (Labels, Knöpfe, Titel, Kurzmeldungen, Bestätigungen, Fehlertexte, Platzhalter, Vorlesetexte `aria-label`) in `index.html`, `src/*.js`, `android/app/src/main/res/values/strings.xml` und `capacitor.config.json` gesammelt und jeder Text gegen den Code-Weg dahinter geprüft (was passiert wirklich, für welchen Zeitraum, mit welchem Umfang). Ein `AUTO-FUNC-PRESCAN` liegt nicht vor; das scharfe S (U+00DF), «Sie/Ihr/du», Striche «—»/«–» und Plural per Suche geprüft. Die Regel «Aufgeräumt: keine zusätzlichen Hinweistexte» gilt: Textvorschläge ersetzen bestehende Texte und fügen keine neuen Hinweiszeilen hinzu.
Funde mit «bekannt: …» stehen schon in `docs/backlog.md` Abschnitt D und wurden hier neu am Code geprüft. Ursachen aus Pass 1–2B sind nur verwiesen (Abschnitt 3.3).

### 3.1 Neue Funde

**FC-053** · [Belegt] · Wording / Zeitraum · `src/main.js` `kachelSaldo`, `src/rechnen.js` `saldoKachel`
- Zitat: ``return kpi('Zeitsaldo', sgn(k.wert)+' h', k.notiz === 'Plan' ? k.notiz : `Konto ${sgn(konto)} h`);``
- Heute: `saldoKachel` liefert die Notiz «Monatsende», «bis heute» oder «Plan». Die Kachel zeigt nur «Plan»; «bis heute» und «Monatsende» ersetzt sie durch «Konto …» (seit T4, 26.12.2026). Im laufenden Monat steht damit unter demselben Titel «Zeitsaldo» einmal der Saldo bis heute (Monat unvollständig) und einmal der Saldo des ganzen Monats mit den geplanten Schichten (Monat vollständig, siehe FC-024), ohne dass man den Unterschied sieht. Die Karte Arbeitszeit darunter sagt dagegen «Zeitsaldo bis heute» (Entscheid 16.12.2026: «wie die Kachel»).
- Soll: Der Zeitraum ist in der Kachel erkennbar, ohne neue Zeile.
- Textvorschlag: Unterzeile im laufenden, unvollständigen Monat «bis heute · Konto +12.50 h» (erfundener Wert), sonst unverändert «Konto +12.50 h». Entscheid nötig, weil T4 die Notiz bewusst ersetzt hat.

**FC-054** · [Belegt] · Wording / Plan vs. Ist · `src/main.js` `zeitKarte`
- Zitat: `+ row(heute ? 'Zeitkonto bis heute' : 'Zeitkonto',`
- Heute: In einem künftigen Monat mit Einträgen zeigt die Kachel nur «Plan» (ohne Konto). Die Karte Arbeitszeit nennt dieselben Werte aber «Zeitsaldo Monat» und «Zeitkonto», wie in einem abgeschlossenen Monat. Das «Zeitkonto» dort ist das Konto am Ende des künftigen Monats, gerechnet mit dem vollen Soll aller Monate dazwischen (oft stark negativ, vgl. FC-039).
- Soll: Planwerte heissen in der Karte gleich wie in der Kachel.
- Textvorschlag: in Plan-Monaten «Zeitsaldo Plan» und «Zeitkonto Plan» statt «Zeitsaldo Monat» und «Zeitkonto».

**FC-055** · [Belegt] · Wording / Herleitung · `src/main.js` `zeitKarte`
- Zitat: `+ (Z.feiertagStd ? row('Feiertage', std(Z.feiertagStd), String(Z.ftRed)) : '')`
- Heute: In der Karte Arbeitszeit steht in der Spalte «Herleitung» eine nackte Zahl (z. B. «2») ohne Einheit. Die Zuschlagszeilen der Lohnberechnung zeigen dort «12.00 h × 3.25». Die «2» ist die Anzahl Feiertage Mo–Sa, die je ein Tagessoll gutgeschrieben bekommen; das ist aus dem Text nicht ablesbar.
- Soll: Herleitung im selben Muster wie die Zuschläge.
- Textvorschlag: «2 × 7.40 h» (Anzahl × Tagessoll, erfundene Werte).

**FC-056** · [Belegt] · Wording / Bedeutungs-Wahrheit · `src/main.js` `renderJahr` (Klappblock «Brutto und Abzüge (Hochrechnung)»), `src/rechnen.js` `jahresDaten`
- Zitat: `${row('davon Zuschläge', chf(J.zuschlagVoll))}`
- Heute: Die «Hochrechnung» summiert alle 12 Monate (`bruttoVoll`, `zuschlagVoll`). Künftige Monate ohne Einträge haben den vollen Monatslohn, aber keine Zuschläge. «davon Zuschläge» und damit Brutto, Abzüge und Nettolohn der Hochrechnung enthalten also nur die bisher erfassten Zuschläge und keine Schätzung für den Rest des Jahres. Wer im Januar schaut, sieht ein Jahr ohne Abend-, Nacht- und Sonntagszuschläge.
- Soll: Der Text sagt, dass die Zuschläge nur erfasste Schichten enthalten.
- Textvorschlag: Zeile «davon Zuschläge (erfasst)»; Titel unverändert.

**FC-057** · [Belegt] · Wording / Fehlertext · `src/main.js` `initLogin`
- Zitat: `? 'Keine Verbindung. Für die erste Anmeldung braucht es Internet.'`
- Heute: Die Maske erscheint nur abgemeldet, und jede Anmeldung mit Passwort braucht Internet (`signIn`, Fehler `auth/network-request-failed`), nicht nur die erste. Der Abmelden-Dialog sagt das auch so («Für die nächste Anmeldung brauchst du … Internet»). «erste» lässt vermuten, eine spätere Anmeldung ginge offline.
- Textvorschlag: «Keine Verbindung. Für die Anmeldung braucht es Internet.»

**FC-058** · [Belegt] · Wording / Fehlertext · `src/main.js` `applyReadOnly`, `schreibFehler`
- Zitat: `if (!roGemeldet){ roGemeldet = true; snackbar('Nur Lesezugriff'); }`
- Heute: Die Meldung erscheint, wenn der Server eine Änderung abgelehnt hat (`permission-denied`). Sie sagt nicht, was das für die eben gemachte Eingabe heisst: Die abgelehnte Änderung bleibt auf diesem Handy stehen, kommt aber nie beim Server an (FC-014, bekannt D9). Der Text ist nicht handlungsorientiert.
- Textvorschlag: «Nur Lesen: Änderungen werden nicht gespeichert.» (gilt erst ganz, wenn FC-014 und FC-004 behoben sind; bis dahin «Nur Lesen: Die letzte Änderung wurde nicht gespeichert.»)

**FC-059** · [Belegt] · Wording / destruktive Bestätigung · `src/main.js` `zurueckholen`
- Zitat: ``+ `Der aktuelle Stand wird vorher gesichert.`, 'Zurückholen')) return;``
- Heute: «Sicherung zurückholen» ersetzt Parameter, alle Tage und alle Abrechnungswerte und schreibt sie auf den Server (`saveSettings`, `saveMonth`, `saveAbr`), also auf beiden Handys; alles seit der Sicherung Erfasste ist danach weg (nur über die neue Sicherung wieder holbar, siehe FC-005). Der Dialog sagt nur «Stand vom … wiederherstellen» und hat einen normalen Hauptknopf (`bestaetigen` ohne `gefaehrlich`). Import und «Jahr leeren» mit vergleichbarer Wirkung nennen «beide Handys» bzw. «das andere Handy» und haben einen roten Knopf.
- Soll: Umfang und Folge wie beim Import nennen.
- Textvorschlag: «Stand vom 30.12.2026, 14:05 (vor dem Import) zurückholen. Überschreibt die Daten auf beiden Handys.\n\nDer aktuelle Stand wird vorher gesichert.» (erfundenes Datum), Knopf «Zurückholen» rot wie bei Import.

**FC-060** · [Belegt] · Terminologie · `src/main.js` `zurueckholen`, `renderParam` (`#bkr`)
- Zitat: `setStatus('Stand wiederhergestellt.');`
- Zitat: `const vorher = sichern('vor dem Wiederherstellen');`
- Heute: Dieselbe Aktion heisst im Knopf und Dialogtitel «Sicherung zurückholen», im Dialogtext «wiederherstellen», in der Kurzmeldung «Stand wiederhergestellt» und als Grund der neuen Sicherung «vor dem Wiederherstellen» (erscheint später in «Stand vom … (vor dem Wiederherstellen)»).
- Textvorschlag: überall «zurückholen»: Dialog «Stand vom … zurückholen.», Kurzmeldung «Sicherung zurückgeholt.», Grund «vor dem Zurückholen».

**FC-061** · [Belegt] · Terminologie · `src/main.js` `SYNCTEXT` (Tipp auf ●, `schreibFehler`)
- Zitat: `const SYNCTEXT = 'Nicht synchronisiert – lokal gesichert.';`
- Heute: «gesichert» heisst hier «im Speicher dieses Handys» (`localSave`). Überall sonst in der App heisst «Sicherung/gesichert» die eine Sicherung zum Zurückholen («Der Stand wird vorher gesichert», «Letzte Sicherung»). Wer ● antippt, kann meinen, es sei eine Sicherung entstanden. «synchronisiert» ist zudem ein Fachwort.
- Textvorschlag: «Noch nicht übertragen, auf diesem Handy gespeichert.»

**FC-062** · [Belegt] · Plural · `src/main.js` `renderParam` (`#imp`)
- Zitat: ``  `Überschreibt die Daten auf beiden Handys.\n\nBisher: ${alt} Tageseinträge\nNeu: ${neu} Tageseinträge\n\n` ``
- Heute: Bei genau einem Tag steht «Bisher: 1 Tageseinträge» bzw. «Neu: 1 Tageseinträge». Selten (eine Datei mit einem Tag), aber falsch.
- Textvorschlag: «1 Tageseintrag», sonst «n Tageseinträge». Zusammen mit FC-050 (bekannt D11) ändern.

**FC-063** · [Belegt] · Terminologie · `src/main.js` `renderParam` (Block «Lohn und Pensum»)
- Zitat: `${fld('pensum','Teilzeitfaktor','','0.01','%')}`
- Heute: Der Block heisst «Lohn und Pensum», das Feld darin «Teilzeitfaktor», der Schlüssel im Code `pensum`, `CLAUDE.md` und der Steckbrief sagen «Pensum». In der Lohnberechnung steht der Wert ohne Namen als Prozent neben «Monatslohn». Zwei Wörter für denselben Wert.
- Textvorschlag: Feld «Pensum» (Block bleibt «Lohn und Pensum»).

**FC-064** · [Belegt] · Terminologie · `src/main.js` `renderParam` (Block «Lohn und Pensum»)
- Zitat: `${fld('dreizehnterMonat','Monat 13. Lohn','','1')}`
- Heute: Das Feld heisst «Monat 13. Lohn», drei Zeilen tiefer und in der Lohnberechnung heisst derselbe Posten «13. Monatslohn». «Monat 13. Lohn» liest sich auch als «13. Lohnmonat». Gemeint ist die Nummer des Auszahlungsmonats (11 = November).
- Textvorschlag: «13. Monatslohn im Monat».

**FC-065** · [Belegt] · Terminologie · `src/main.js` `renderParam` (Zuschläge), `updateMonat` (Lohnberechnung), `renderMonat` (Abgleich)
- Zitat: `${fld('zSonntag','Sonn- und Feiertag','','0.01','%')}`
- Zitat: `['soft','Sonntagsstunden'],['brutto','Bruttolohn'],['netto','Nettolohn'],`
- Heute: Der Zuschlag heisst in den Parametern «Sonn- und Feiertag», in der Lohnberechnung «Sonntag», als Ansatz «Ansatz Sonntag» und im Abgleich «Sonntagsstunden». Gerechnet werden überall Sonn- **und** Feiertagsstunden (`istSoFt` in `tagDaten`). Wer an einem Feiertag arbeitet, sucht die Stunden unter «Sonntag» nicht. Falls die Coop-Abrechnung den Posten «Sonntag…» nennt, ist das für den Abgleich ein Grund, dort beim Abrechnungswort zu bleiben [Nicht beurteilbar ohne Abrechnung].
- Textvorschlag: Lohnberechnung «Sonn-/Feiertag», Parameter «Ansatz Sonn-/Feiertag»; im Abgleich das Wort der Abrechnung.

**FC-066** · [Belegt] · Wording / Einheit · `src/main.js` `renderParam` (Block Pensionskasse), `src/rechnen.js` `pkAbzug`
- Zitat: `${fld('pkSchwelle','Eintrittsschwelle','','10')}`
- Heute: Das Feld zeigt einen Betrag ohne Bezug; der Code vergleicht ihn mit dem **Jahres**lohn (`if (jahreslohn() <= P.pkSchwelle) return 0;`). Die übrigen Beträge in den Lohnparametern sind Monatswerte (Vollzeitlohn, Monatslohn brutto). Ein Monatsbetrag im Feld würde still den PK-Abzug einschalten.
- Textvorschlag: «Eintrittsschwelle (Jahreslohn)».

**FC-067** · [Belegt] · Lokalisierung · `index.html`
- Zitat: `<html lang="de">`
- Heute: Die Seite ist als allgemeines Deutsch ausgezeichnet, nicht als de-CH. Die Texte nutzen Silbentrennung (`hyphens:auto` in `src/style.css`, z. B. `.row .l`) und Vorlesen nach dieser Sprache. Wirkung klein [Wahrscheinlich]; Beträge sind davon nicht betroffen (`toLocaleString('de-CH')` ist fest).
- Soll: `lang="de-CH"`, passend zur Zielregion im Steckbrief.

### 3.2 Bekannte Punkte, neu geprüft

**FC-068** · [Belegt] · Wording / destruktive Bestätigung · bekannt: C1 · `src/main.js` `renderParam` (`#rst`)
- Zitat: ``  `Alle Einträge für ${Y} löschen, auch auf dem anderen Handy.\n\nDer Stand wird vorher gesichert.`, ``
- Heute: Der Code löscht Tage **und** Abrechnungswerte des Jahres (`A` gefiltert, `saveAbr`), der Text nennt nur «Einträge». «Abs.Entsch. Ferien» bleibt stehen (FC-045). Bestätigt.
- Textvorschlag: «Alle Schichten, Absenzen und Abrechnungswerte für 2027 löschen, auch auf dem anderen Handy.\n\nDer Stand wird vorher gesichert.» Bleibt `ferienEntsch` nach dem Entscheid zu FC-045 stehen, zusätzlich «Abs.Entsch. Ferien bleibt.» anhängen.

**FC-069** · [Belegt] · Terminologie · bekannt: C2 · `src/main.js` `renderMonat` (Abgleich), `updateMonat` (Lohnberechnung)
- Zitat: `+ (M.ferienEntsch ? row('Abs.Entsch. Ferien/Feiertage', chf(M.ferienEntsch)) : '')`
- Heute: Drei Schreibweisen für denselben Wert: «Abs.Entsch. Ferien» (Zeile im Abgleich), «Abs.Entsch. Ferien / Feiertage» (Vorlesetext des Feldes), «Abs.Entsch. Ferien/Feiertage» (Lohnberechnung). Bestätigt.
- Textvorschlag: überall «Abs.Entsch. Ferien/Feiertage», weil der Abgleich das Wort der Abrechnung braucht [Wahrscheinlich, so auf der Coop-Abrechnung]; Alternative aus dem alten Audit «Ferienentschädigung».

**FC-070** · [Belegt] · Terminologie · bekannt: C3 · `src/main.js` `ARTEN`, `ARTNAME`
- Zitat: `const ARTNAME = {frei:'Frei', ferien:'Ferien', krankheit:'Krankheit', unbezahlt:'Unbezahlt'};`
- Heute: Knopf «Krank», Tageszeile und Kurzmeldung «Krankheit». «Unbez.» gegenüber «Unbezahlt» ist eine Kürzung wegen der Breite (Entscheid 17.12.2026) und kein Bruch. Bestätigt.
- Textvorschlag: `ARTNAME.krankheit` = «Krank» (Zeile «Krank», Kurzmeldung «5.1. Krank»); in «Jahr» bleibt die Zeile «Krankheit» als Sammelbegriff.

**FC-071** · [Belegt] · Terminologie · bekannt: C4 · `src/main.js` `tagZeichnen`, `renderNaechste`, `tagAuswahl`
- Zitat: ``: `<button data-auf aria-label="${dat} Schicht eintragen"><span class="pille neu">Eintragen</span></button>`)``
- Heute: Dieselbe Sache heisst «Schicht» (Vorlesetext, Tagesauswahl), «Einsatz» («Nächste Einsätze») und «Eintrag» («Eintrag löschen», «Tageseinträge»). Die Pille «Eintragen» trägt nichts ein, sondern öffnet die Auswahl. Bestätigt.
- Textvorschlag: «Nächste Schichten»; Pille «Schicht» (das «+» davor kommt aus dem Stil); «Eintrag löschen» → «Tag leeren».

**FC-072** · [Belegt] · Terminologie · bekannt: C5 · `src/main.js` `updateMonat` (Wochenzeile)
- Zitat: ``el.innerHTML = (x.f ? `<i class="e">${x.f} prüfen</i>` : '') + (x.o ? `<i class="w">${x.o} offen</i>` : '')``
- Heute: Die Woche sagt «1 prüfen», die Zeile darin «Ende fehlt», «Beginn fehlt» oder «Endzeit zu früh». Bestätigt.
- Textvorschlag: «1 Fehler» / «2 Fehler» (deckt alle drei Zeilentexte ab, gleiche Form in Ein- und Mehrzahl).

**FC-073** · [Belegt] · Wording / Datum · bekannt: C6 · `src/main.js` `kachelNetto`
- Zitat: `const note = !M.vorNetto ? '' : nb('25.: '+chf(M.vorNetto))`
- Heute: «25.: … · 10.: …» ohne Monat; der 10. ist im Folgemonat. Bestätigt.
- Textvorschlag: «25.12. 3'100.00 · 10.1. 40.70» (erfundene Beträge, Monat aus dem angezeigten Monat bzw. Folgemonat).

**FC-074** · [Belegt] · Format / Datum · bekannt: C7 · `src/main.js` `tagKlick`, `bkDatum`, `renderNaechste`, `renderJahr`
- Zitat: ``const ds = zl.id.slice(2), dat = `${+ds.slice(8)}.${ds.slice(5,7)}.`, ent = E[ds] || {};``
- Heute: Kurzmeldung und Vorlesetext «5.01.», «Nächste Einsätze» «5.01.», Wochenspanne «29.–31.12.», Tagesauswahl «Montag, 5. Januar», Sicherung «05.01.2027, 14:05», Kachel Zeitkonto «Ende Nov». Bestätigt.
- Textvorschlag: Kurzformat überall «5.1.», mit Jahr «5.1.2027, 14:05»; ausgeschriebene Monate nur in Titeln.

**FC-075** · [Belegt] · Format / Vorzeichen · bekannt: C8 · `src/main.js` `chf`
- Zitat: `const chf = n => (n==null||isNaN(n)) ? '–' : n.toLocaleString('de-CH',`
- Heute: `toLocaleString('de-CH')` gibt negativen Beträgen einen Bindestrich «-12.60» (Node-Skript, ICU 78). Sichtbar bei negativer Restzahlung (Kachel «10.:», Zeile «Restzahlung»), negativer Abs.Entsch. Ferien («12.60-» ist erlaubt) und negativen Sonderposten. `std()` ersetzt den Strich schon durch «−». Bestätigt.
- Soll: wie `std()`: `.replace('-', '−')`.

**FC-076** · [Belegt] · Satzzeichen · bekannt: C9 · `src/main.js` `updateMonat`, `renderParam`, `SYNCTEXT`
- Zitat: `'Vor dem Anstellungsbeginn — dieser Monat wird nicht gerechnet.';`
- Heute: Geviertstrich «—» in drei Texten (dazu «Import erfolgreich — …», «Jahr geleert — …»), Halbgeviertstrich «–» in `SYNCTEXT`. Bestätigt.
- Textvorschlag: Punkt statt Strich: «Vor dem Anstellungsbeginn. Dieser Monat wird nicht gerechnet.», «Import erfolgreich. Stand vom … gesichert.», «Jahr geleert. Stand vom … gesichert.»; `SYNCTEXT` siehe FC-061.

**FC-077** · [Belegt] · Fehlertext · bekannt: C10 · `src/main.js` `renderParam` (`#imp`)
- Zitat: `catch(e){ setStatus('Import fehlgeschlagen: kein gültiges JSON.'); return; }`
- Heute: Fachwort «JSON» in der Meldung. Bestätigt.
- Textvorschlag: «Import fehlgeschlagen: Der Text ist keine Pesito-Sicherung.»

**FC-078** · [Belegt] · Fehlertext · bekannt: C11 · `src/main.js` `initLogin`
- Zitat: `: 'Anmeldung fehlgeschlagen. E-Mail oder Passwort stimmt nicht.';`
- Heute: Jeder Fehler ausser `auth/network-request-failed` ergibt «E-Mail oder Passwort stimmt nicht», auch eine Sperre nach zu vielen Versuchen (`auth/too-many-requests`) oder ein gesperrtes Konto (`auth/user-disabled`). Wer dann das richtige Passwort nochmals tippt, bekommt wieder dieselbe falsche Erklärung. Bestätigt.
- Textvorschlag: `auth/too-many-requests` «Zu viele Versuche. Bitte später nochmals versuchen.»; `auth/invalid-credential`, `auth/wrong-password`, `auth/user-not-found` wie heute; alle übrigen «Anmeldung fehlgeschlagen.».

**FC-079** · [Belegt] · Wording / destruktive Bestätigung · bekannt: C12 · `src/main.js` `renderParam` (`#pres`)
- Zitat: ``  `Eigene Werte für ${Y} entfernen. Das Jahr übernimmt wieder die Werte des Vorjahres.`, 'Zurücksetzen', true)) return;``
- Heute: Im ersten Jahr (`minJahr`) gibt es kein Vorjahr; es gelten die Stammwerte in `S`. Ausserdem ändern sich spätere Jahre mit, die Werte dieses Jahres erben (FC-046). Bestätigt.
- Textvorschlag: erstes Jahr «Eigene Werte für 2026 entfernen. Das Jahr übernimmt wieder die Grundwerte.»; sonst «… die Werte des Vorjahres.»; je nach Entscheid zu FC-046 zusätzlich «Folgejahre ohne eigene Werte ändern sich mit.»

**FC-080** · [Belegt] · Wording / Regel · bekannt: C13 · `src/main.js` `renderParam` (Zuschläge), `src/rechnen.js` `splitStunden`
- Zitat: `${fld('zAbend','Abend 20–23 Uhr','','0.01','%')}`
- Zitat: `const aok = b > 21.5 ? 1 : 0;`
- Heute: Der Abendzuschlag gilt nur, wenn die Schicht nach 21:30 endet; sonst zählen die Stunden 20–23 Uhr als normale Stunden. Das Label sagt nur «20–23 Uhr». Die Regel selbst ist durch Abrechnungen belegt und bleibt. Bestätigt.
- Textvorschlag: «Abend 20–23 Uhr (Ende nach 21:30)».

**FC-081** · [Belegt] · Format / Prozent · bekannt: C14 · `src/main.js` `pct`, `renderParam`
- Zitat: `const pct = n => (n*100).toLocaleString('de-CH',{minimumFractionDigits:2,maximumFractionDigits:2}) + '%';`
- Heute: «80.00%» ohne Abstand, ebenso «Vollzeitlohn (100%)»; die Eingabefelder zeigen «%» getrennt rechts. Bestätigt, bewusste Abwägung (Schweizer Praxis uneinheitlich).
- Soll: Entscheid: so lassen oder «80.00 %» mit schmalem, nicht umbrechendem Leerzeichen.

### 3.3 Wortlaut zu Funden aus Pass 2A und 2B (keine neue ID)
- **FC-025** («Netto bis …» summiert Monate mit Lücken): Wird der Zeitraum auf «bis heute» festgelegt, Titel «Netto bis Dezember» bzw. «Netto 2027» unverändert lassen; bleibt die Summe wie heute, Titel «Netto gezählte Monate». Entscheid in Pass 4.
- **FC-029** («Bezogen» zählt geplante Ferien): «Bezogen» → «Eingetragen» («Eingetragen 12 von 25 Tagen»), wenn die Zahl bleibt; oder zwei Zeilen «Bezogen» und «Geplant», wenn getrennt gerechnet wird.
- **FC-036** (historische Monate): Zeile «Sozialabzüge» → «Übrige Abzüge».
- **FC-043** (Richtung der Differenz): sichtbarer Spaltenkopf «Abr. − App» statt nur Vorlesetext «Differenz», falls die Richtung bleibt.
- **FC-045** und **FC-046**: Textvorschläge siehe FC-068 und FC-079.
- **FC-050** (bekannt D11): «Tage bleiben unverändert.» statt «Neu: 0 Tageseinträge», wenn die Datei keine Tage enthält.

### 3.4 Geprüft und in Ordnung (Kandidaten für «Explizit entkräftet»)
- **Schweizer «ss»:** Kein scharfes S (U+00DF) in `index.html`, `src/*.js`, `strings.xml` und `capacitor.config.json`; einziger Treffer ist die Buchstaben-Zeichenklasse im regulären Ausdruck von `row` (`src/main.js`), kein sichtbarer Text. «Schliessen», «Anmeldung», «gemäss» usw. richtig.
- **Ansprache:** Kein «Sie/Ihr». Einzige direkte Ansprache ist «du» im Abmelden-Dialog; alle übrigen Texte sind unpersönlich. Einheitlich.
- **Übersetzungen:** Nur Deutsch, keine Sprachdateien; `strings.xml` enthält nur App-Name und Paket-ID, `capacitor.config.json` nur `appName` «Pesito». Fehlende oder verwaiste Schlüssel: N/A.
- **Plural:** Ferien «1 Tag» / «n Tage» (`tage` in `ferienHtml`); Zähler «n offen» ohne Hauptwort. «von 1 Tagen» und «Anspruch 1 Tage» wären falsch, ein Anspruch von 1 Tag kommt aber nicht vor. Einzige echte Lücke: FC-062.
- **Validierung:** «Ungültiger Wert, nicht gespeichert.» stimmt mit dem Code (alter Wert kommt zurück, `defaultValue`); Zeit- und Betragsfelder werden nur rot, ohne Text (Entscheid «Aufgeräumt»). «Endzeit zu früh», «Ende fehlt», «Beginn fehlt» decken alle Fehlerzweige von `tagZustand` ab und stimmen mit `splitStunden` (Ende ≤ Beginn = 0 h).
- **Destruktive Dialoge:** Titel nennen Objekt und Jahr («Jahr 2027 leeren», «Parameter 2027 zurücksetzen», «Daten importieren»), Knöpfe nennen die Aktion statt «OK»; Import und Leeren sind rot. Ausnahmen: FC-059, FC-068, FC-079.
- **Navigation und Vorlesetexte:** ‹ › heissen auf «Monat» «Vormonat/Folgemonat», auf «Jahr» «Vorjahr/Folgejahr» (`kopfSetzen`); Tabellenzeilen in «Jahr» «Juli 2027 öffnen». Tageszeilen mit Datum im Vorlesetext.
- **Feiertagsnamen:** Kanton Bern vollständig und richtig geschrieben (Neujahr, Berchtoldstag, Karfreitag, Ostersonntag, Ostermontag, Auffahrt, Pfingstmontag, Bundesfeier, Bettag, Weihnachten, Stephanstag).
- **Beträge:** `toLocaleString('de-CH')` gibt mit ICU 78 «1'234.50» mit geradem Apostroph wie im Soll `5'294.05`. Ob die WebView auf dem Handy dasselbe Zeichen nimmt (ältere ICU-Stände nutzten «’»), ist [Nicht beurteilbar]; `leseBetrag` und `leseParameter` lesen beide Zeichen. «CHF» nur in Kacheln (`kpi`), Abzüge mit «−» (ausser bei 0, FC-042).
- **Kurzmeldungen der Tagesänderung:** «5.01. 08:00–16:30», «5.01. Frei», «5.01. gelöscht» nennen Tag und Wirkung, jeweils mit «Rückgängig» (Datumsformat siehe FC-074).
- **Monat vor dem Erfassungsbeginn:** «Kein Arbeitsverhältnis» / «Vor dem Anstellungsbeginn» stimmt mit dem Entscheid 16.12.2026 überein, der den Beginn der Daten als Anstellungsbeginn behandelt (Monate mit Stundenlohn stehen in `historie`).
- **Leerzustände:** Leere Woche «–», künftiger Monat ohne Einträge Zeitsaldo «–» ohne Unterzeile, Jahr ohne gezählte Monate «Netto –», «Nächste Einsätze» verschwinden ohne Schicht, «Sicherung zurückholen» ohne Sicherung gesperrt, Konto «Nicht angemeldet». Kein `null`, `NaN` oder roher Fehlercode sichtbar (`chf`/`std` geben «–»). Leerer Start mit «CHF 0.00» ist FC-018 (bekannt D7).
- Nicht in Pass 3: C15 (toter Stil) ist Code-Hygiene ohne Text, gehört zu Guide 3.

### 3.5 Geprüfte Dateien Pass 3
14 Dateien: `index.html`, `src/main.js` (vollständig), `src/rechnen.js` (Feiertagsnamen, Notizen von `saldoKachel`, `splitStunden`, `pkAbzug`, `jahresDaten`), `src/parameter.js`, `src/sicherung.js`, `src/tage.js`, `src/sync.js`, `src/wochen.js`, `src/zurueck.js`, `src/betrag.js`, `src/firebase.js`, `src/style.css` (`content:`-Texte, `hyphens`), `android/app/src/main/res/values/strings.xml`, `capacitor.config.json`. Dazu als Soll: `CLAUDE.md`, `docs/entscheidungen.md`, `docs/ui-standards.md`, `docs/backlog.md`.

Ergebnis Pass 3: **29 Funde, FC-053 bis FC-081** (15 neu, 14 bekannt und neu geprüft). Fragen an Yannic: keine, die Pass 4 blockiert. Für Pass 4 vorgemerkt: FC-053 (Zeitraum in der Kachel trotz T4?), FC-065 und FC-069 (Wortlaut der Coop-Abrechnung massgebend?), FC-081 (Prozent mit Abstand?). Nächste Fund-ID: `FC-082`.
