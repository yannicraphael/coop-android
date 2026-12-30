# Funktions-Audit Pesito – Master (2027-q1)

Playbook: `docs/vorlagen/functional-audit-playbook.md` (v4.1), Pass 5. Branch `audit/func-2027-q1`. Grundlage: `docs/func-audit-claude.md` (FC-001 bis FC-081) und `docs/func-audit-gemini.md` (FG-001 bis FG-038, unverändert übernommen am 30.12.2026). Kein App-Code geändert. Alle Beträge und Stunden in diesem Bericht sind erfunden.

Stand: **Pass 5A, 5B und 5C erledigt** (30.12.2026). Ergebnis: 85 Master-Funde, davon **70 [VERIFIZIERT]**, **2 [ENTKRÄFTET]** und **13 offen** (4 [OFFEN – Gerätetest], 9 [OFFEN – Entscheid]). Verifiziert nach Prio: P0 = 2, P1 = 15, P2 = 41, P3 = 12. Wichtigstes zuerst: FM-27Q1-001 (leere Grundwerte können die Parameter auf dem Server überschreiben) und FM-27Q1-002 (Schicht direkt nach dem Öffnen verschwindet). Nächster Schritt: Yannic beantwortet die fünf Challenge-Fragen und wählt die PR-Pakete (unten).

## So liest du diesen Bericht

- **Master-ID** `FM-27Q1-…`: eine Zeile pro Fehlerursache. Die Spalte **Quellen** zeigt, wer den Punkt gefunden hat (`FC-…` = Claude, `FG-…` = Gemini).
- **Prio** P0 = sofort, P1 = wichtig, P2 = Verbesserung, P3 = Kleinkram oder bewusste Abwägung. Haben die zwei Berichte verschiedene Prioritäten, gilt vorläufig die höhere.
- **Status** (ab Pass 5B): `[VERIFIZIERT]` = im Code nachgewiesen, `[ENTKRÄFTET]` = Gegenbeweis im Code, `[OFFEN – Gerätetest]` = nur auf dem Handy prüfbar, `[OFFEN – Entscheid]` = du musst sagen, was richtig ist.

## 5A.1 Vollständigkeit der beiden Berichte (Skript)

Das Skript lief aus `/tmp` (nicht im Repo). Es vergleicht alle Fund-IDs im Anhang «Rohfunde» mit den Zeilen im Backlog jedes Berichts und sucht nach `FORTSETZUNG AB`.

```text

docs/func-audit-claude.md
  Rohfunde im Anhang: 81 FC-001 bis FC-081
  Lücken in der Spanne: keine
  Backlog-Zeilen: 81 | doppelt: keine
  Rohfund fehlt im Backlog: keine
  Backlog ohne Rohfund: keine
  «FORTSETZUNG AB» im Text: 0
  Prio: P0 = 2, P1 = 19, P2 = 43, P3 = 17
docs/func-audit-gemini.md
  Rohfunde im Anhang: 38 FG-001 bis FG-038
  Lücken in der Spanne: keine
  Backlog-Zeilen: 38 | doppelt: keine
  Rohfund fehlt im Backlog: keine
  Backlog ohne Rohfund: keine
  «FORTSETZUNG AB» im Text: 0
  Prio: P0 = 2, P1 = 9, P2 = 21, P3 = 6
```

Ergebnis: Beide Berichte sind vollständig. Keine Lücke, keine abgebrochene Antwort, keine fehlenden IDs. Der Gemini-Bericht hat den Rohfunde-Anhang, die Vollständigkeit ist also beweisbar.

Hinweis: Gemini schreibt «bekannt: D1», «A1», «C1», «L20» usw. Diese Kürzel stammen aus dem alten Backlog (vor dem Umbau am 30.12.2026, PR 59) und bezeichnen dieselben Punkte wie «bekannt: …» im Claude-Bericht.

## 5A.2 Zusammenführung

Regel: Zusammengeführt wird nur bei gleicher Datei **und** gleicher Ursache.

- 35 der 38 Gemini-Funde decken sich mit einem Claude-Fund (gleiche Datei, gleiche Ursache).
- `FC-020` hatte zwei verschiedene Ursachen in einem Fund (Block «Abrechnung prüfen» in `renderMonat` und Feiertags-Gutschrift in `updateMonat`). Er ist hier in zwei Zeilen geteilt: FM-27Q1-033 (mit FG-004) und FM-27Q1-034 (mit FG-019).
- Neu nur bei Gemini: FG-002 (Schreibfehler der Sicherung umgehen das Sync-Symbol), FG-014 (Abmelden innert 600 ms), FG-021 (Pause bei kurzen Schichten; bei Claude als geprüft und in Ordnung unter E11 geführt).
- Nur bei Claude: 47 Funde (alle ohne FG-Quelle in der Tabelle unten).
- Höhere Prio übernommen: FM-27Q1-003 (Gemini P0, Claude P1), FM-27Q1-004 (Gemini P0, Claude P1), FM-27Q1-019 (Claude P1, Gemini P3), FM-27Q1-021 (Gemini P1, Claude P2), FM-27Q1-043 (Gemini P2, Claude P3).
- Ergebnis: **85 Master-Funde**: P0 = 4, P1 = 19, P2 = 45, P3 = 17.

## 5A.3 Master-Backlog

| Master-ID | Quellen | Prio | Kategorie | Wo | Heute | Soll | Aufwand | Status |
|---|---|---|---|---|---|---|---|---|
| FM-27Q1-001 | FC-001 | P0 | Sync / Daten | Start nach Neuinstallation; `src/main.js` `startSync`, `src/firebase.js` `wrap` | Meldet der erste Empfang «kein Parameter-Dokument» (z. B. offline aus dem leeren Zwischenspeicher), schreibt die App ihre leeren Grundwerte auf den Server und überschreibt die echten Parameter beider Handys, ohne vorher zu sichern. | Nur schreiben, wenn der Server selbst bestätigt, dass das Dokument fehlt; sonst auf den nächsten Empfang warten. Gerätetest nur mit Testkonto. | Klein | [VERIFIZIERT] |
| FM-27Q1-002 | FC-002 | P0 | Sync / Daten | Monat, kurz nach dem Öffnen; `src/main.js` `saveTag`, `push`, `startSync` | Eine Schicht oder Änderung in den ersten Momenten nach dem Start (vor der Rückmeldung der Anmeldung) wird nur lokal gespeichert und vom ersten Empfang wieder überschrieben; sie verschwindet. | Änderungen vor der Verbindung werden nachgeschickt, sobald die Verbindung steht, oder die Eingabe ist so lange gesperrt. | Mittel | [VERIFIZIERT] |
| FM-27Q1-003 | FC-037 / FG-017 | P1 (vorher P0) | Zahlen / Semantik | Monat, Tageszeile «Unbezahlt»; `src/main.js` `tagZustand` (bekannt: D1, alt P0) | Zeile zeigt das Tagessoll, Woche und Monat zählen 0. Von P0 auf P1, weil Saldo und Lohn stimmen. | Zeile ohne Stunden wie «Frei»; mit Test. | Klein | [VERIFIZIERT] |
| FM-27Q1-004 | FC-068 / FG-025 | P1 (vorher P0) | Wording / destruktiv | Einstellungen › Jahr leeren; `src/main.js` `#rst` (bekannt: C1, alt P0) | Text nennt nur «Einträge», gelöscht werden auch Abrechnungswerte. Von P0 auf P1, weil vorher gesichert wird (Grenze siehe FC-005). | Text nennt Schichten, Absenzen und Abrechnungswerte. | Klein | [VERIFIZIERT] |
| FM-27Q1-005 | FC-005 | P1 | Daten / Fehler-Korrektur | Einstellungen › Sicherung; `src/sicherung.js` `parameterSicherungFaellig` | Die einzige Sicherung vor Import, «Jahr leeren» oder Zurückholen wird schon von der nächsten Parameteränderung (auch vom anderen Handy) ersetzt; der Fehler lässt sich dann nicht mehr rückgängig machen. | Eine Sicherung vor einer grossen Aktion bleibt erhalten, bis bewusst eine neue grosse Aktion kommt; Entscheid zusammen mit Backlog Nr. 9 (Challenge-Frage 2). | Mittel | [VERIFIZIERT] |
| FM-27Q1-006 | FC-009 / FG-006 | P2 (vorher P1) | Verdrahtung / Navigation | Zurück-Taste nach Monat aus «Jahr»; `src/zurueck.js` `zurueckZiel` (bekannt: A1) | Zurück schliesst die App, statt zu «Jahr» zurückzukehren. | Zurück führt zu «Jahr», wenn man von dort kam. | Klein | [OFFEN – Entscheid] |
| FM-27Q1-007 | FC-010 / FG-011 | P1 | Verdrahtung / Doppeltipp | Monat, Tageszeile; `src/main.js` `tagKlick`, `tagZeichnen` (bekannt: D17) | Doppeltipp auf «Frei» oder die Pille öffnet zusätzlich die Tagesauswahl. | Zweiten Tipp kurz danach auf derselben Zeile ignorieren. | Klein | [VERIFIZIERT] |
| FM-27Q1-008 | FC-011 / FG-007 | P1 | Verdrahtung / Fehler-Korrektur | Tagesauswahl › Andere Zeit; `src/main.js` `felderVerbinden` (bekannt: D18) | Eine halbe Zeit («1») wird beim Schliessen als 01:00 gespeichert, ohne «Rückgängig». | Halbe Zeit beim Schliessen verwerfen; gespeicherte Zeit mit «Rückgängig». | Klein | [VERIFIZIERT] |
| FM-27Q1-009 | FC-012 / FG-003 | P1 | Verdrahtung | Monat › Nächste Einsätze; `src/main.js` `renderNaechste` (bekannt: L20) | Zeilen sehen antippbar aus, ein Tipp tut nichts. | Tipp öffnet die Tagesauswahl wie in der Liste. | Klein | [VERIFIZIERT] |
| FM-27Q1-010 | FC-018 / FG-010 | P2 (vorher P1) | Zahlen / Leerzustand | Erster Start; `src/main.js` `kachelNetto` (bekannt: D7) | Ohne geladene Daten «CHF 0.00» und «0.00 h» wie echte Werte. | «–», bis die Parameter geladen sind. | Klein | [VERIFIZIERT] |
| FM-27Q1-011 | FC-019 / FG-015 | P1 | Zahlen / Verdrahtung | Monat › Abrechnung prüfen im laufenden Monat; `src/main.js` `renderMonat` (bekannt: D2) | Block erscheint ohne Abrechnung; Zeitkonto «App» weicht von der Kachel ab. | Block erst ab dem Vormonat. | Klein | [VERIFIZIERT] |
| FM-27Q1-012 | FC-022 | P1 | Zahlen / Rundung | Lohnberechnung, Arbeitszeit; `src/rechnen.js` `r5`, `r2`, Nacht-Zeitgutschrift | Beträge genau auf der Mitte runden wegen Gleitkomma oft ab statt auf (z. B. Ansatz 8.075 → 8.07, 5 Min. Nacht → 0 statt 1 Min.). Bisher keine echte Abweichung, weil kein Halbwert getroffen wurde. | Exakt runden (zuerst auf Zehntelrappen, dann auf 5 Rp/Rappen/Minuten), mit Test für die Halbwerte. Nicht P0, weil Coops Rundung bei Halbwerten nur wahrscheinlich ist. | Klein | [VERIFIZIERT] |
| FM-27Q1-013 | FC-024 | P2 (vorher P1) | Zahlen / Periode | Monat-Kachel Zeitsaldo, Jahr; `src/rechnen.js` `vollstaendig` | Ein Feiertag ohne Eintrag macht den Monat nie «vollständig»; Kachel und Jahr rücken nicht auf «Monatsende» vor (betrifft jeden Monat mit Feiertag). | Feiertag ohne Eintrag zählt als erledigt, wie in der Tageszeile. | Klein | [VERIFIZIERT] |
| FM-27Q1-014 | FC-025 | P1 | Zahlen / seitenübergreifend | Jahr › Kachel Netto; `src/main.js` `renderJahr`, `src/rechnen.js` `zaehltMonat` | «Netto bis Juli» summiert nur Monate mit Einträgen; mit geplanten Ferien fehlen die Monate dazwischen. Die Zahl passt zu keinem Zeitraum. | Entscheid (Challenge-Frage 1): bis heute summieren oder alle Monate bis zum genannten. | Klein | [VERIFIZIERT] |
| FM-27Q1-015 | FC-027 | P2 (vorher P1) | Zahlen / Daten | Lohnparameter über mehrere Jahre; `src/main.js` `renderParam`, `src/rechnen.js` `paramsFuer` | Monatslohn ist gespeichert, nicht abgeleitet; ändert ein früheres Jahr das Pensum, passen Lohn und Soll im späteren Jahr nicht mehr zusammen. | Monatslohn aus den wirksamen Werten des Jahres ableiten; berührt das Datenmodell (Rückfrage vor dem Bau). | Mittel | [VERIFIZIERT] |
| FM-27Q1-016 | FC-041 | P1 | Listen / Gruppensumme | Monat, Feiertag mit Schicht; `src/main.js` `tagZustand`, `updateMonat` | Zeile zeigt nur die Arbeitsstunden, die Woche zählt das Tagessoll dazu; Zeilen ergeben die Wochensumme nicht. | Zeile und Woche zeigen dieselbe Zahl. | Klein | [VERIFIZIERT] |
| FM-27Q1-017 | FC-046 | P1 | Daten / Kaskade | Einstellungen › Parameter zurücksetzen; `src/main.js` `renderParam` (`#pres`), `src/rechnen.js` `paramsFuer` | Zurücksetzen eines Jahres ändert still spätere Jahre, die Werte erben (Beispiel: Tagessoll 2027 wird 0.00 h). | Entscheid (Challenge-Frage 3): Folgejahre im Text nennen oder geerbte Werte vorher übertragen. | Mittel | [VERIFIZIERT] |
| FM-27Q1-018 | FC-048 | P1 | Daten / Eingabe | Tagesauswahl › Andere Zeit; `src/main.js` `parseZeit`, `autoFormat` | Getippt «143» zeigt «14:3», gespeichert wird 01:43. Anzeige und Speicherung widersprechen sich. | Anzeige und Lesart gleich, oder «14:3» als unvollständig ablehnen. | Klein | [VERIFIZIERT] |
| FM-27Q1-019 | FC-051 / FG-023 | P1 | Daten / Import / Absturz | Import, Start; `src/main.js` `#imp`, Startablauf, `src/rechnen.js` `hhmm` (bekannt: D12, alt P3) | Ein falsch geformter Tag im Import macht die App bei jedem Start leer, auf beiden Handys, ohne Weg zum Zurückholen in der App. Wirkung wie P0, aber nur mit fremder oder bearbeiteter Datei, darum P1. | Formprüfung vor dem Überschreiben; `hhmm` robust. | Mittel | [VERIFIZIERT] |
| FM-27Q1-020 | FC-059 | P1 | Wording / destruktiv | Einstellungen › Sicherung zurückholen; `src/main.js` `zurueckholen` | Dialog nennt nicht, dass beide Handys überschrieben werden; normaler statt roter Knopf. | Umfang nennen, roter Knopf wie beim Import. | Klein | [VERIFIZIERT] |
| FM-27Q1-021 | FC-072 / FG-032 | P2 (vorher P1) | Wording / Terminologie | Monat, Wochenzeile; `src/main.js` `updateMonat` (bekannt: C5, alt P1) | «1 prüfen» gegenüber «Ende fehlt» in der Zeile. Reine Wortwahl, darum P2. | «1 Fehler». | Klein | [VERIFIZIERT] |
| FM-27Q1-022 | FC-075 / FG-022 | P1 | Semantik / Vorzeichen | Ganze App; `src/main.js` `chf` (bekannt: C8) | Negative Beträge mit Bindestrich statt «−» (Regel `CLAUDE.md`). | Wie `std()`: echtes Minus. | Klein | [VERIFIZIERT] |
| FM-27Q1-023 | FG-014 | – (vorher P1) | Sync | Einstellungen › Abmelden (`src/main.js` · `saveTag`/`push`/`stopSync`) | Abmelden innert 600 ms nach einer Eingabe setzt `DB = null`, laufender Timer wirft `TypeError` und Änderung geht verloren. | Laufende Schreib-Timer vor dem Abmelden sofort flushen oder sauber abbrechen/leeren. | Klein | [ENTKRÄFTET] |
| FM-27Q1-024 | FC-003 | P2 | Verdrahtung | Tagesauswahl; `src/main.js` Wischen (`touchend`) | Waagrechtes Wischen im offenen Fenster wechselt dahinter den Monat; die Stunden im Fenster ziehen nicht mehr nach. | Bei offenem Fenster kein Monatswechsel durch Wischen. | Klein | [VERIFIZIERT] |
| FM-27Q1-025 | FC-004 | P2 | Verdrahtung / Sync | Einstellungen › Daten bei Nur-Lesen; `src/main.js` `applyReadOnly` | Import, «Jahr leeren» und «Parameter zurücksetzen» bleiben bedienbar und melden Erfolg, obwohl nichts beim Server ankommt. | Bei Nur-Lesen alle Knöpfe sperren, die Daten ändern. | Klein | [VERIFIZIERT] |
| FM-27Q1-026 | FC-006 | P2 | Verdrahtung / Doppeltipp | Import-Dialog; `src/main.js` `renderParam` (`#imp`), `bestaetigen` | Ein Doppeltipp auf «Importieren» trifft wahrscheinlich gleich den roten Knopf der Bestätigung. | Bestätigungsknopf reagiert erst nach kurzer Sperrzeit oder steht an anderer Stelle. | Klein | [OFFEN – Gerätetest] |
| FM-27Q1-027 | FC-008 | P2 | Sync / Auth | Abmelden; `src/main.js` `initLogin`, `stopSync` | Abmelden warnt nicht, wenn ● noch nicht übertragene Änderungen anzeigt; ob sie verloren gehen, hängt von Firebase ab. | Gerätetest (Flugmodus, Schicht, abmelden, wieder anmelden); falls verloren, im Bestätigungstext nennen. | Klein | [OFFEN – Gerätetest] |
| FM-27Q1-028 | FC-013 / FG-008 | P2 | Verdrahtung / State-Sync | Kurzmeldung; `src/main.js` `snackbar`, `zeigeTab` (bekannt: A5) | «Rückgängig» bleibt nach dem Tabwechsel bis 6 s sichtbar (wirkt aber richtig). | Kurzmeldung beim Tabwechsel schliessen. | Klein | [VERIFIZIERT] |
| FM-27Q1-029 | FC-014 / FG-012 | P2 | Sync | Nur-Lesen; `src/main.js` `schreibFehler` (bekannt: D9) | Eine vom Server abgelehnte Änderung bleibt auf dem Handy stehen. | Änderung zurücknehmen und melden. | Klein | [VERIFIZIERT] |
| FM-27Q1-030 | FC-015 / FG-001 | P2 | Sync / Fehlerzustand | Laden; `src/main.js` `startSync` (bekannt: D8) | Fehler beim Laden von Sicherung und Abrechnung werden verschluckt. | Gleiche Kurzmeldung wie bei Parametern und Zeiterfassung. | Klein | [VERIFIZIERT] |
| FM-27Q1-031 | FC-016 / FG-013 | P2 | Daten / Auth | Abmelden; `src/main.js` `stopSync` (bekannt: D13) | Lokale Daten bleiben nach dem Abmelden auf dem Handy. | Beim Abmelden lokale Daten leeren (erst nach FC-008 klären). | Klein | [VERIFIZIERT] |
| FM-27Q1-032 | FC-017 / FG-005 | P2 | Verdrahtung / Daten | Lohnparameter + Zurück-Taste; `src/main.js` `backButton`, `zeigeTab` (bekannt: D19) | Ob ein gerade getippter Parameter beim Zurück gespeichert wird, hängt von der WebView ab. | Gerätetest; falls verloren, Feld vor dem Wechsel verlassen. | Klein | [OFFEN – Gerätetest] |
| FM-27Q1-033 | FC-020 (Teil Abrechnung) / FG-004 | P2 | Verdrahtung | Monat vor Erfassungsbeginn und historische Monate; `src/main.js` `renderMonat` | Block «Abrechnung prüfen» ist bei `M.leer` (FC-020, FG-004) und bei `M.historisch` (nur FG-004) sichtbar und speichert Werte. | Kein Block in Monaten, die nicht gerechnet werden. | Klein | [VERIFIZIERT] |
| FM-27Q1-034 | FC-020 (Teil Feiertage) / FG-019 | P2 | Zahlen | Monat vor Erfassungsbeginn; `src/main.js` `updateMonat`, `gutschrift`, `tagZustand` | Feiertage zählen in Tageszeile und Wochensumme mit dem Tagessoll, obwohl Soll und Saldo des Monats 0 sind. | In Monaten vor Erfassungsbeginn keine Gutschrift anzeigen oder summieren. | Klein | [VERIFIZIERT] |
| FM-27Q1-035 | FC-021 / FG-009 | P2 | State-Sync / Zeit | Jahr, Einstellungen, Monat am neuen Tag; `src/main.js` `visibilitychange` (bekannt: A2) | Nach Neujahr bleiben Jahr, Lohnparameter und (ausser auf «Monat») der Monat-Screen auf dem alten Stand. | Am neuen Tag alle Screens auf heute. | Klein | [VERIFIZIERT] |
| FM-27Q1-036 | FC-023 | P2 | Zahlen / Kappung | Lohnberechnung; `src/rechnen.js` `steuersatz`, `TARIFE` | Über 10'000.00 Brutto bleibt der Quellensteuersatz still auf der letzten Stufe. | Tabelle über den höchsten möglichen Monat (November) erweitern. Wird P0, falls ein Monat über 10'000.00 kommt (Yannic prüft). | Klein | [VERIFIZIERT] |
| FM-27Q1-037 | FC-026 | P2 | Zahlen / Vorzeichen | Kachel Zeitsaldo, Arbeitszeit, Jahr; `src/main.js` `sgn` | Saldo genau 0 zeigt je nach Rechenrauschen «+0.00 h» oder «−0.00 h». | Zuerst runden, dann Vorzeichen; 0.00 ohne Vorzeichen. | Klein | [VERIFIZIERT] |
| FM-27Q1-038 | FC-028 | P2 | Zahlen / Regel | Arbeitszeit an Sonn-/Feiertagen; `src/rechnen.js` `tagDaten` | Nacht-Zeitgutschrift an Sonn- und Feiertagen 0, weil dort nur der Geldzuschlag gilt. | Mit dem nächsten Monatsjournal prüfen (zusammen mit Backlog R3); erst mit Beleg ändern. | Klein | [OFFEN – Entscheid] |
| FM-27Q1-039 | FC-029 | P2 | Zahlen / Plan vs. Ist | Jahr › Ferien; `src/rechnen.js` `jahresDaten`, `src/main.js` `ferienHtml` | «Bezogen» zählt auch künftige, nur eingetragene Ferien. | Entscheid (Challenge-Frage 1): getrennt zeigen oder Wort anpassen. | Klein | [VERIFIZIERT] |
| FM-27Q1-040 | FC-032 | P2 | Zahlen / doppelte Logik | Tageszeile, Woche; `src/main.js` `gutschrift`, `tagZustand` | Die Gutschrift pro Tag ist zweimal programmiert und läuft schon auseinander (Ursache von FC-020, FC-037, FC-041). | Gutschrift nur in `src/rechnen.js` rechnen, mit Test. | Mittel | [VERIFIZIERT] |
| FM-27Q1-041 | FC-038 / FG-016 | P2 | Zahlen / Rundung | Monat, Wochensumme; `src/main.js` `updateMonat` (bekannt: D4) | Woche summiert ungerundet (3 × 7.33 = 22.00). | Woche aus gerundeten Tageswerten. | Klein | [VERIFIZIERT] |
| FM-27Q1-042 | FC-039 / FG-018 | P2 | Zahlen / Plan vs. Ist | Kachel Zeitsaldo künftiger Monat; `src/rechnen.js` `saldoKachel` (bekannt: D5) | Eine geplante Schicht ergibt ein stark negatives «Plan». | Plan nur bis zum letzten eingetragenen Tag oder «–». | Mittel | [OFFEN – Entscheid] |
| FM-27Q1-043 | FC-040 / FG-020 | P3 (vorher P2) | Zahlen / Periode | Lohnparameter; `src/rechnen.js` `paramsFuer` (bekannt: D3, alt P2) | Parameter gelten fürs ganze Jahr, auch rückwirkend. Bewusste Abwägung, darum P3. | Entscheid D3/I1 bleibt offen; neue Funktion nur auf Wunsch. | Gross | [OFFEN – Entscheid] |
| FM-27Q1-044 | FC-042 | P2 | Semantik / Vorzeichen | Lohnberechnung, Hochrechnung; `src/main.js` `updateMonat`, `renderJahr` | Abzug 0 erscheint als «−0.00» (z. B. Pensionskasse unter der Schwelle). | 0.00 ohne Minus oder Zeile weglassen. | Klein | [VERIFIZIERT] |
| FM-27Q1-045 | FC-043 | P2 | Semantik / Vorzeichen | Abrechnung prüfen; `src/main.js` `abgleich` | Differenz = Abrechnung − App, Richtung nirgends sichtbar. | Entscheid (Challenge-Frage 5): Spaltenkopf zeigen oder Richtung umdrehen. | Klein | [OFFEN – Entscheid] |
| FM-27Q1-046 | FC-045 | P2 | Daten / Kaskade | Abrechnung prüfen, «Jahr leeren»; `src/main.js` `renderMonat`, `renderParam` (`#rst`) | Abs.Entsch. Ferien liegt in den Parametern; «Jahr leeren» lässt ihn stehen, Brutto enthält ihn weiter. | «Jahr leeren» entfernt ihn auch (oder der Text sagt, dass er bleibt). | Klein | [VERIFIZIERT] |
| FM-27Q1-047 | FC-047 | P2 | Daten / Eingabe | Lohnparameter › Ferien; `src/main.js` `renderParam`, `ferienHtml` | In einem Jahr mit abweichendem Anspruch wirkt «Ferientage pro Jahr» nicht, wird aber als gültig gespeichert. | Feld zeigt und ändert den Anspruch des Jahres, oder ist gesperrt. | Klein | [OFFEN – Gerätetest] |
| FM-27Q1-048 | FC-049 | P2 | Daten / Eingabe | Lohnparameter; `src/parameter.js` `leseParameter` | Keine Obergrenzen (z. B. Pause 8 h, Wochenstunden 4625, Pensum 0.8 statt 80). | Einfache Grenzen je Feld. | Klein | [VERIFIZIERT] |
| FM-27Q1-049 | FC-050 / FG-026 | P2 | Daten / Import | Import-Dialog; `src/main.js` `#imp` (bekannt: D11) | Datei ohne Tage meldet «Neu: 0 Tageseinträge», die Tage bleiben aber. | «Tage bleiben unverändert.» | Klein | [VERIFIZIERT] |
| FM-27Q1-050 | FC-053 | P2 | Wording / Zeitraum | Monat › Kachel Zeitsaldo; `src/main.js` `kachelSaldo` | Unter «Zeitsaldo» steht einmal der Saldo bis heute, einmal der ganze Monat, ohne Unterschied. | Zeitraum erkennbar ohne neue Zeile (Challenge-Frage 1, wegen T4). | Klein | [VERIFIZIERT] |
| FM-27Q1-051 | FC-054 | P2 | Wording / Plan vs. Ist | Monat › Arbeitszeit in Plan-Monaten; `src/main.js` `zeitKarte` | Karte nennt Planwerte «Zeitsaldo Monat» und «Zeitkonto». | «Zeitsaldo Plan», «Zeitkonto Plan». | Klein | [VERIFIZIERT] |
| FM-27Q1-052 | FC-056 | P2 | Wording / Bedeutung | Jahr › Hochrechnung; `src/main.js` `renderJahr` | «davon Zuschläge» enthält nur erfasste Zuschläge. | «davon Zuschläge (erfasst)». | Klein | [VERIFIZIERT] |
| FM-27Q1-053 | FC-058 | P2 | Wording / Fehlertext | Kurzmeldung Nur-Lesen; `src/main.js` `applyReadOnly` | «Nur Lesezugriff» sagt nicht, dass die letzte Änderung nicht gespeichert wurde. | Siehe Pflicht-Output 4. | Klein | [VERIFIZIERT] |
| FM-27Q1-054 | FC-060 | P2 | Wording / Terminologie | Sicherung; `src/main.js` `zurueckholen`, `#bkr` | «zurückholen» und «wiederherstellen» gemischt. | Überall «zurückholen». | Klein | [VERIFIZIERT] |
| FM-27Q1-055 | FC-061 | P2 | Wording / Terminologie | Tipp auf ●; `src/main.js` `SYNCTEXT` | «lokal gesichert» klingt nach Sicherung. | «Noch nicht übertragen, auf diesem Handy gespeichert.» | Klein | [VERIFIZIERT] |
| FM-27Q1-056 | FC-063 | P2 | Wording / Terminologie | Lohnparameter; `src/main.js` `renderParam` | «Teilzeitfaktor» im Block «Lohn und Pensum». | «Pensum». | Klein | [VERIFIZIERT] |
| FM-27Q1-057 | FC-064 | P2 | Wording / Terminologie | Lohnparameter; `src/main.js` `renderParam` | «Monat 13. Lohn» gegenüber «13. Monatslohn». | «13. Monatslohn im Monat». | Klein | [VERIFIZIERT] |
| FM-27Q1-058 | FC-065 | P2 | Wording / Terminologie | Parameter, Lohnberechnung, Abgleich; `src/main.js` | Sonn- und Feiertagszuschlag heisst meist nur «Sonntag». | Entscheid (Challenge-Frage 4): Wort der Abrechnung. | Klein | [VERIFIZIERT] |
| FM-27Q1-059 | FC-066 | P2 | Wording / Einheit | Lohnparameter › PK; `src/main.js` `renderParam` | «Eintrittsschwelle» ohne Hinweis auf Jahreslohn. | «Eintrittsschwelle (Jahreslohn)». | Klein | [VERIFIZIERT] |
| FM-27Q1-060 | FC-069 / FG-029 | P2 | Wording / Terminologie | Abgleich, Lohnberechnung; `src/main.js` (bekannt: C2) | «Abs.Entsch. Ferien» in drei Schreibweisen. | Eine Schreibweise (Challenge-Frage 4). | Klein | [VERIFIZIERT] |
| FM-27Q1-061 | FC-070 / FG-030 | P2 | Wording / Terminologie | Tagesauswahl, Tageszeile; `src/main.js` `ARTNAME` (bekannt: C3) | Knopf «Krank», Zeile «Krankheit». | «Krank» in Zeile und Kurzmeldung. | Klein | [VERIFIZIERT] |
| FM-27Q1-062 | FC-071 / FG-031 | P2 | Wording / Terminologie | Monat; `src/main.js` `tagZeichnen`, `renderNaechste` (bekannt: C4) | «Schicht», «Einsatz», «Eintrag» gemischt; Pille «Eintragen» trägt nichts ein. | «Nächste Schichten», Pille «Schicht», «Tag leeren». | Klein | [VERIFIZIERT] |
| FM-27Q1-063 | FC-073 / FG-035 | P2 | Wording / Datum | Kachel Netto; `src/main.js` `kachelNetto` (bekannt: C6) | «25.: … · 10.: …» ohne Monat. | «25.12. … · 10.1. …». | Klein | [VERIFIZIERT] |
| FM-27Q1-064 | FC-074 / FG-036 | P2 | Wording / Datum | Ganze App; `src/main.js` (bekannt: C7) | Datumsformate gemischt («5.01.», «05.01.2027»). | «5.1.» bzw. «5.1.2027, 14:05». | Klein | [VERIFIZIERT] |
| FM-27Q1-065 | FC-078 / FG-033 | P2 | Wording / Fehlertext | Anmeldung; `src/main.js` `initLogin` (bekannt: C11) | Jeder Fehler = «E-Mail oder Passwort stimmt nicht», auch bei zu vielen Versuchen. | Eigener Text für zu viele Versuche. | Klein | [VERIFIZIERT] |
| FM-27Q1-066 | FC-079 / FG-027 | P2 | Wording / destruktiv | Parameter zurücksetzen; `src/main.js` `#pres` (bekannt: C12) | «Werte des Vorjahres» auch im ersten Jahr; Folgejahre nicht erwähnt. | Erstes Jahr «Grundwerte»; Folgejahre je nach FC-046. | Klein | [VERIFIZIERT] |
| FM-27Q1-067 | FC-080 / FG-028 | P2 | Wording / Regel | Lohnparameter › Zuschläge; `src/main.js`, `src/rechnen.js` `splitStunden` (bekannt: C13) | «Abend 20–23 Uhr», gilt aber nur bei Ende nach 21:30. | «Abend 20–23 Uhr (Ende nach 21:30)». | Klein | [VERIFIZIERT] |
| FM-27Q1-068 | FG-002 | P2 | Sync | Sync / Sicherung (`src/main.js` · `sichern`/`startSync`) | Schreibfehler bei `sicherung/auto` und Erst-Init `settings/main` umgehen `SYNC.verfolge` und `schreibFehler`. | Über `SYNC.verfolge` und `schreibFehler` führen, damit `●` und Fehler sichtbar werden. | Klein | [VERIFIZIERT] |
| FM-27Q1-069 | FC-007 | P3 | Verdrahtung / Zeit | Monat über Mitternacht offen; `src/main.js` `visibilitychange` | «heute», offene Wochen und «bis heute» bleiben beim alten Tag, bis man etwas ändert. | Beim Datumswechsel im Vordergrund neu aufbauen. | Klein | [VERIFIZIERT] |
| FM-27Q1-070 | FC-030 | P3 | Zahlen / Teilbeträge | Lohnberechnung; `src/rechnen.js` `monatsDaten` | Mit einem Abs.Entsch.-Betrag, der kein Vielfaches von 5 Rp ist, ergeben die Zeilen nicht den Bruttolohn. | Erst mit einer echten Abrechnung entscheiden (Rechenregel). | Klein | [OFFEN – Entscheid] |
| FM-27Q1-071 | FC-031 | P3 | Zahlen / doppelte Logik | Tagesfenster; `src/rechnen.js` `tagDaten`, `src/main.js` `auswahlNachfuehren` | Zuschlag pro Tag ungerundet, Monat gerundet; Summe der Tage weicht um Rappen ab. | Als Richtwert hinnehmen oder gleich runden. | Klein | [VERIFIZIERT] |
| FM-27Q1-072 | FC-033 | P3 | Zahlen / doppelte Logik | Jahr, Einstellungen; `src/main.js` `ferienHtml`, `renderParam` | Ferienanspruch zweimal gerechnet (heute gleich). | Eine Funktion `ferienAnspruch(jahr)`. | Klein | [VERIFIZIERT] |
| FM-27Q1-073 | FC-034 | P3 | Zahlen / Invariante | Lohnparameter; `src/rechnen.js` `monatsDaten`, `jahreslohn` | «Lohnzahlungen 12» und 13. Monatslohn widersprechen sich ohne Folge bei Coop. | Feld klar benennen oder koppeln. | Klein | [VERIFIZIERT] |
| FM-27Q1-074 | FC-035 | P3 | Zahlen / Regel | Monat mit «Unbezahlt»; `src/rechnen.js` `monatsDaten` | «Unbezahlt» senkt nur das Soll, der Lohn bleibt voll. | Mit Abrechnung klären (Challenge-Frage 4); erst mit Beleg ändern. | Klein | [OFFEN – Entscheid] |
| FM-27Q1-075 | FC-036 | P3 | Zahlen / Kappung | Historische Monate, Hochrechnung; `src/rechnen.js` `monatsDaten` | Sozialabzüge = Rest, still auf 0 gedeckelt; mögliche PK darin. | Zeile «Übrige Abzüge», negativen Rest sichtbar machen. | Klein | [VERIFIZIERT] |
| FM-27Q1-076 | FC-044 | P3 | Listen / Zähler | Monat, Wochenzeile; `src/main.js` `tagZustand` | Heute ohne Eintrag zählt schon am Morgen als «offen». | Entscheid (Challenge-Frage 5). | Klein | [OFFEN – Entscheid] |
| FM-27Q1-077 | FC-052 / FG-024 | P3 | Daten / Import | Start, Import; `src/main.js` `pruneAlt` (bekannt: D10) | Alte Tage vor `datenAb` kommen über Import oder Firestore zurück, ohne Folgen für Zahlen. | So lassen oder auch in Firebase bereinigen. | Klein | [VERIFIZIERT] |
| FM-27Q1-078 | FC-055 | P3 | Wording | Monat › Arbeitszeit; `src/main.js` `zeitKarte` | Herleitung Feiertage als nackte Zahl. | «2 × 7.40 h». | Klein | [VERIFIZIERT] |
| FM-27Q1-079 | FC-057 | P3 | Wording / Fehlertext | Anmeldung; `src/main.js` `initLogin` | «Für die erste Anmeldung braucht es Internet», gilt für jede. | «Für die Anmeldung braucht es Internet.» | Klein | [VERIFIZIERT] |
| FM-27Q1-080 | FC-062 | P3 | Wording / Plural | Import-Dialog; `src/main.js` `#imp` | «1 Tageseinträge». | «1 Tageseintrag». | Klein | [VERIFIZIERT] |
| FM-27Q1-081 | FC-067 | P3 | Wording / Lokalisierung | `index.html` | `lang="de"` statt de-CH. | `lang="de-CH"`. | Klein | [VERIFIZIERT] |
| FM-27Q1-082 | FC-076 / FG-037 | P3 | Wording / Satzzeichen | Meldungen; `src/main.js` (bekannt: C9) | «—» und «–» gemischt. | Punkt statt Strich. | Klein | [VERIFIZIERT] |
| FM-27Q1-083 | FC-077 / FG-034 | P3 | Wording / Fehlertext | Import-Meldung; `src/main.js` `#imp` (bekannt: C10) | «kein gültiges JSON». | «Der Text ist keine Pesito-Sicherung.» | Klein | [VERIFIZIERT] |
| FM-27Q1-084 | FC-081 / FG-038 | P3 | Wording / Format | Prozente; `src/main.js` `pct` (bekannt: C14) | «80.00%» ohne Abstand. | Entscheid (Challenge-Frage 5). | Klein | [OFFEN – Entscheid] |
| FM-27Q1-085 | FG-021 | – (vorher P3) | Zahlen | Rechenkern (`src/rechnen.js` · `splitStunden`) | Pause 0.50 h wird pauschal auch bei kurzen Schichten voll abgezogen (bekannt: D15). | Anhand eines echten Coop-Monatsjournals mit kurzer Schicht prüfen, erst dann ändern. | Klein | [ENTKRÄFTET] |

## 5A.4 Gemeinsamer Klartext-Formel-Spiegel

Grundlage: Pflicht-Output 2 beider Berichte. Wo beide dasselbe beschreiben, steht es einmal. Die letzte Spalte zeigt, wo die Berichte auseinandergehen.

| Kennzahl / Liste | Klartext-Formel (was der Code rechnet bzw. filtert) | 4-Fälle-Check (Leer / Normal / Extrem / Gegenbewegung) | Master-IDs | Unterschied Claude / Gemini |
|---|---|---|---|---|
| Schichtstunden | Normal 06–20 Uhr (bis 23 Uhr, wenn die Schicht spätestens 21:30 endet), Abend 20–23 Uhr nur bei Ende nach 21:30, Nacht 23–06 Uhr; Pause 0.50 h zuerst von Normal, dann Abend, dann Nacht; an Sonn-/Feiertagen alles Sonntagsstunden | leer 0 / 14–22 = 7.50 h, davon 2.00 Abend / 30-Min.-Schicht = 0.00 h / Ende 21:30 ohne, 21:31 mit Abend | FM-27Q1-067, FM-27Q1-085 | gleich; Gemini führt die Pause als Fund, Claude als «in Ordnung» (E11) |
| Brutto Monat | 5-Rp-Rundung von Monatslohn + 13. Monatslohn (November) + Sonderposten + Abs.Entsch. Ferien + Σ je Zuschlagsart (Stunden auf 2 Stellen × Ansatz, auf 5 Rp) | 0.00 bzw. Monatslohn / OK / über 10'000 OK / Grenze 15./16. OK | FM-27Q1-012, FM-27Q1-043, FM-27Q1-070, FM-27Q1-073 | gleich |
| Netto Monat | Brutto − AHV, ALV, NBU, KTG (je 5 Rp) − PK (0 unter Eintrittsschwelle) − Quellensteuer (Brutto × Satz der Stufe, 5 Rp) | 0.00 / OK / Satz über 10'000 auf letzter Stufe / OK | FM-27Q1-012, FM-27Q1-015, FM-27Q1-036, FM-27Q1-044 | gleich; Gemini sieht die Kappung über 10'000 als korrekt, Claude als Fund (FC-023) |
| Vorauszahlung / Rest | Vorauszahlung = Netto ohne Abs.Entsch. und nur mit Zuschlagsstunden 1.–15.; Rest = Netto − Vorauszahlung | Rest ausgeblendet unter 0.005 / OK / OK / negative Abs.Entsch. → negativer Rest mit Bindestrich | FM-27Q1-022, FM-27Q1-063 | gleich |
| Zuschlag pro Tag | Tagesfenster: Stunden je Art × Ansatz, ungerundet | – / OK / – / Summe der Tage ≠ Monatsbetrag um Rappen | FM-27Q1-071 | nur Claude |
| Ansätze | Vollzeitlohn / Monatsstunden × Zuschlag, auf Rappen | – / OK / Halbwert 8.075 → 8.07 / – | FM-27Q1-012 | nur Claude prüft die Halbwerte |
| Stunden Tag / Woche | Zeile: Schicht nach Pause, Ferien/Krank Mo–Fr Tagessoll; Woche: Σ ungerundet (Stunden + Gutschrift) | leere Woche «–» / 3 × 7.33 = 22.00 / Feiertag mit Schicht: Zeile ≠ Woche / «Unbezahlt» zeigt Tagessoll | FM-27Q1-003, FM-27Q1-016, FM-27Q1-034, FM-27Q1-040, FM-27Q1-041 | gleich; Feiertag mit Schicht (FC-041) nur Claude |
| Zeitsaldo Monat | Ist + Tagessoll × (Ferien + Krankheit Mo–Fr ohne Feiertag) + Tagessoll × Feiertage Mo–Sa + Nacht-Zeitgutschrift (pro Schicht, ganze Minuten) − Tagessoll × (Werktage − unbezahlte Werktage); laufender Monat «bis heute», ausser Monat vollständig | vor Erfassungsbeginn «–» / OK / exakt 0 zeigt «±0.00» / Feiertag ohne Eintrag verhindert «vollständig» | FM-27Q1-013, FM-27Q1-037, FM-27Q1-038, FM-27Q1-050, FM-27Q1-074 | gleich; «vollständig» und Vorzeichen bei 0 nur Claude |
| Zeitsaldo Plan (künftiger Monat) | ganzer Monat, sobald ein Eintrag ausser «Frei» existiert | ohne Eintrag «–» / – / eine Schicht → stark negativ / – | FM-27Q1-042, FM-27Q1-051 | gleich |
| Zeitkonto | Σ Zeitsaldo ab Sept. 2026; laufender Monat: Ende Vormonat + Saldo bis heute; «Abrechnung prüfen» rechnet bis Monatsende | 0.00 / OK / – / über Jahreswechsel fortlaufend | FM-27Q1-011, FM-27Q1-013 | gleich |
| Netto Jahr (Kachel) | Σ Netto der Monate, die erreicht sind oder einen Eintrag ausser «Frei» haben | künftiges Jahr «–» / OK / – / Januar + Juli geplant = 2 Monate «bis Juli» | FM-27Q1-014 | nur Claude; Gemini: «konsistent» |
| Hochrechnung Jahr | Σ aller 12 Monate, künftige mit Monatslohn, aber nur erfasste Zuschläge | – / OK / – / Zuschläge fehlen künftig | FM-27Q1-044, FM-27Q1-052 | nur Claude |
| Ferien | Rest = Anspruch des Jahres − Σ Ferientage Mo–Fr ohne Feiertag im ganzen Jahr; Balken auf 100 % gedeckelt, Zahl nicht | Rest = Anspruch / 10 von 25 → 15 / 27 von 25 → −2 rot / Ferien an Feiertag oder Wochenende = 0 | FM-27Q1-039, FM-27Q1-047, FM-27Q1-072 | Gemini: OK; Claude: künftige Ferien zählen als «Bezogen» |
| Monatslohn | beim Ändern einmal `r5(Vollzeitlohn × Pensum)` gespeichert | – / OK / – / veraltet, wenn ein früheres Jahr das Pensum ändert | FM-27Q1-015, FM-27Q1-017 | nur Claude |
| Historischer Monat | Sozialabzüge = max(0, Brutto − Quellensteuer − Netto) | – / OK / Tippfehler → still 0 / – | FM-27Q1-075 | Gemini: Deckelung korrekt; Claude: Fund |
| Liste Tage im Monat | alle Tage aufsteigend, nach ISO-KW gruppiert, «Frühere Wochen» ab 2 früheren Wochen; «n prüfen» = fehlerhafte Zeit, «n offen» = bis heute ohne Eintrag | – / OK / – / heute zählt am Morgen als «offen» | FM-27Q1-016, FM-27Q1-021, FM-27Q1-041, FM-27Q1-076 | gleich |
| Liste Nächste Einsätze | ab heute 21 Tage, nur Arbeit mit Stunden > 0, höchstens 3, aufsteigend; ausgeblendet, wenn die erste schon in einer offenen Woche steht | verschwindet / OK / über Jahreswechsel OK / – | FM-27Q1-009, FM-27Q1-062 | gleich |
| Liste Übliche Schichten | 56 Tage zurück, nur vollständige Schichten, jüngste zuerst, dann Häufigkeit, Gleichstand jüngere zuerst | nur «Andere Zeit» / OK (getestet) / – / – | – | gleich, beide ohne Fund |
| Liste Monate im Jahr | Monate vor Erfassungsbeginn ausgeblendet; Netto nur gezählte Monate | – / OK / – / Lücken bei geplanten Einträgen | FM-27Q1-014 | gleich |
| Liste Abrechnung prüfen | Abs.Entsch. Ferien + 7 feste Posten, sichtbar bis laufender Monat (auch vor Erfassungsbeginn und historisch); Differenz = Abrechnung − App, ✓ unter 0.005 | – / OK / – / laufender Monat ohne Abrechnung | FM-27Q1-011, FM-27Q1-033, FM-27Q1-045, FM-27Q1-046 | gleich |
| Vorzeichen | `sgn`: «+» bei > 0 vom ungerundeten Wert; Abzüge mit festem «−»; `chf` negativ mit Bindestrich; `std` mit «−» | 0 → «+0.00»/«−0.00» / OK / – / – | FM-27Q1-022, FM-27Q1-037, FM-27Q1-044 | gleich |

## 5A.5 Gemeinsame Wording-Tabelle

Vorschläge beider Berichte nebeneinander. Gibt es nur einen, ist die andere Spalte leer. Welcher Vorschlag gilt, entscheidet Pass 5C bzw. du.

| Master-ID | Wo | Aktuelles Wording | Problem | Vorschlag Claude | Vorschlag Gemini |
|---|---|---|---|---|---|
| FM-27Q1-004 | Dialog Jahr leeren (`#rst`) | «Alle Einträge für 2027 löschen, auch auf dem anderen Handy.» | Löscht auch Abrechnungswerte | «Alle Schichten, Absenzen und Abrechnungswerte für 2027 löschen, auch auf dem anderen Handy.\n\nDer Stand wird vorher gesichert.»; bleibt Abs.Entsch. stehen (FC-045), zusätzlich «Abs.Entsch. Ferien bleibt.» | `Alle Schichten und Abrechnungswerte für ${Y} löschen, auch auf dem anderen Handy.` |
| FM-27Q1-014 | Jahr, Kachel Netto (`renderJahr`) | «Netto bis Juli» | Summe enthält nur Monate mit Einträgen | Nach Entscheid: Summe bis heute und Titel «Netto bis Dezember» bzw. «Netto 2027»; bleibt die Summe, «Netto gezählte Monate» |  |
| FM-27Q1-020 | Dialog Sicherung zurückholen (`zurueckholen`) | «Stand vom … wiederherstellen …» | Nennt nicht beide Handys, Knopf nicht rot | «Stand vom 30.12.2026, 14:05 (vor dem Import) zurückholen. Überschreibt die Daten auf beiden Handys.\n\nDer aktuelle Stand wird vorher gesichert.», Knopf «Zurückholen» rot |  |
| FM-27Q1-021 | Wochenzeile (`updateMonat`) | «1 prüfen» | Zeile sagt «Ende fehlt» usw. | «1 Fehler» / «2 Fehler» | `${x.f} unvollständig` (bzw. bei genau 1 fehlendem Ende: `1 Ende fehlt`) |
| FM-27Q1-022 | Ganze App (`chf`) | «-12.60» | Bindestrich statt Minus | «−12.60» |  |
| FM-27Q1-039 | Jahr, Ferien (`ferienHtml`) | «Bezogen» | Zählt auch künftige Ferien | «Eingetragen 12 von 25 Tagen», oder zwei Zeilen «Bezogen» und «Geplant» |  |
| FM-27Q1-045 | Abrechnung prüfen, Spalte Differenz (`renderMonat`) | nur Vorlesetext «Differenz» | Richtung Abrechnung − App nicht sichtbar | sichtbarer Spaltenkopf «Abr. − App» |  |
| FM-27Q1-049 | Import-Bestätigung (`#imp`) | «Neu: 0 Tageseinträge» | Tage bleiben unverändert | «Tage bleiben unverändert.» | Bei fehlendem `d.E`: `Tage bleiben unverändert.` |
| FM-27Q1-050 | Kachel Zeitsaldo (`kachelSaldo`) | «Konto +12.50 h» | Zeitraum (bis heute / ganzer Monat) nicht sichtbar | im laufenden, unvollständigen Monat «bis heute · Konto +12.50 h», sonst unverändert |  |
| FM-27Q1-051 | Karte Arbeitszeit, Plan-Monat (`zeitKarte`) | «Zeitsaldo Monat», «Zeitkonto» | Planwerte wie Ist benannt | «Zeitsaldo Plan», «Zeitkonto Plan» |  |
| FM-27Q1-052 | Jahr, Hochrechnung (`renderJahr`) | «davon Zuschläge» | Nur erfasste Zuschläge | «davon Zuschläge (erfasst)» |  |
| FM-27Q1-053 | Kurzmeldung (`applyReadOnly`) | «Nur Lesezugriff» | Sagt nicht, was mit der Änderung passiert | «Nur Lesen: Die letzte Änderung wurde nicht gespeichert.»; nach Behebung von FC-004 und FC-014 «Nur Lesen: Änderungen werden nicht gespeichert.» |  |
| FM-27Q1-054 | Sicherung (`zurueckholen`, `#bkr`) | «wiederherstellen», «Stand wiederhergestellt.», «vor dem Wiederherstellen» | Zwei Wörter für eine Aktion | «Stand vom … zurückholen.», «Sicherung zurückgeholt.», «vor dem Zurückholen» |  |
| FM-27Q1-055 | Tipp auf ● (`SYNCTEXT`) | «Nicht synchronisiert – lokal gesichert.» | «gesichert» verwechselbar mit der Sicherung, Fachwort | «Noch nicht übertragen, auf diesem Handy gespeichert.» |  |
| FM-27Q1-056 | Lohnparameter (`renderParam`, Key `pensum`) | «Teilzeitfaktor» | Block und Doku sagen «Pensum» | «Pensum» |  |
| FM-27Q1-057 | Lohnparameter (Key `dreizehnterMonat`) | «Monat 13. Lohn» | Posten heisst sonst «13. Monatslohn» | «13. Monatslohn im Monat» |  |
| FM-27Q1-058 | Parameter, Lohnberechnung, Abgleich (Key `zSonntag`, `soft`) | «Sonn- und Feiertag», «Sonntag», «Ansatz Sonntag», «Sonntagsstunden» | Gerechnet werden Sonn- und Feiertage | Lohnberechnung «Sonn-/Feiertag», Parameter «Ansatz Sonn-/Feiertag»; im Abgleich das Wort der Coop-Abrechnung (Challenge-Frage 4) |  |
| FM-27Q1-059 | Lohnparameter (Key `pkSchwelle`) | «Eintrittsschwelle» | Vergleich mit Jahreslohn | «Eintrittsschwelle (Jahreslohn)» |  |
| FM-27Q1-060 | Abgleich, Lohnberechnung (Key `fent`) | «Abs.Entsch. Ferien», «Abs.Entsch. Ferien / Feiertage», «Abs.Entsch. Ferien/Feiertage» | Drei Schreibweisen | überall «Abs.Entsch. Ferien/Feiertage» (oder Wort der Abrechnung, Challenge-Frage 4) | Einheitlich: `Ferienentschädigung` |
| FM-27Q1-061 | Tageszeile, Kurzmeldung (`ARTNAME.krankheit`) | «Krankheit» | Knopf heisst «Krank» | «Krank»; in «Jahr» bleibt «Krankheit» als Sammelbegriff | Einheitlich: `Krankheit` (oder überall `Krank`, falls Breite knapp) |
| FM-27Q1-062 | Monat (`renderNaechste`, Pille, Tagesauswahl) | «Nächste Einsätze», «Eintragen», «Eintrag löschen» | Drei Wörter für dieselbe Sache; Pille trägt nichts ein | «Nächste Schichten», Pille «Schicht», «Tag leeren» | `Nächste Schichten`, `+ Schicht`, `Tag leeren` |
| FM-27Q1-063 | Kachel Netto (`kachelNetto`) | «25.: 3'100.00 · 10.: 40.70» | Monat fehlt, 10. ist im Folgemonat | «25.12. 3'100.00 · 10.1. 40.70» | `25.12.: 3'176.00 · 10.1.: 120.50` |
| FM-27Q1-064 | Ganze App (`tagKlick`, `bkDatum`, `renderNaechste`) | «5.01.», «05.01.2027, 14:05», «Ende Nov» | Gemischte Formate | «5.1.», mit Jahr «5.1.2027, 14:05» | Einheitlich ohne führende Nullen: `1.1.` bzw. `1.1.2027` |
| FM-27Q1-065 | Anmeldung (`initLogin`) | «Anmeldung fehlgeschlagen. E-Mail oder Passwort stimmt nicht.» | Auch bei Sperre nach vielen Versuchen | `auth/too-many-requests`: «Zu viele Versuche. Bitte später nochmals versuchen.»; falsches Passwort wie heute; übrige «Anmeldung fehlgeschlagen.» | Bei `auth/too-many-requests`: `Zu viele Versuche. Bitte später erneut probieren.` Sonst: `E-Mail oder Passwort stimmt nicht.` |
| FM-27Q1-066 | Dialog Parameter zurücksetzen (`#pres`) | «Eigene Werte für 2026 entfernen. Das Jahr übernimmt wieder die Werte des Vorjahres.» | Im ersten Jahr gibt es kein Vorjahr; Folgejahre ändern mit | erstes Jahr «… Das Jahr übernimmt wieder die Grundwerte.»; je nach Entscheid zu FC-046 «Folgejahre ohne eigene Werte ändern sich mit.» | Für `Y === minJahr()`: `Eigene Werte für ${Y} entfernen. Das Jahr übernimmt wieder die Grundwerte.` |
| FM-27Q1-067 | Lohnparameter (Key `zAbend`) | «Abend 20–23 Uhr» | Gilt nur bei Ende nach 21:30 | «Abend 20–23 Uhr (Ende nach 21:30)» | `Abend 20–23 Uhr (Ende nach 21:30)` |
| FM-27Q1-075 | Monat und Hochrechnung, historische Monate | «Sozialabzüge» | Enthält alle übrigen Abzüge | «Übrige Abzüge» |  |
| FM-27Q1-078 | Karte Arbeitszeit, Herleitung (`zeitKarte`) | «2» | Zahl ohne Einheit | «2 × 7.40 h» |  |
| FM-27Q1-079 | Anmeldung (`initLogin`) | «Keine Verbindung. Für die erste Anmeldung braucht es Internet.» | Gilt für jede Anmeldung | «Keine Verbindung. Für die Anmeldung braucht es Internet.» |  |
| FM-27Q1-080 | Import-Bestätigung (`#imp`) | «1 Tageseinträge» | Plural | «1 Tageseintrag», sonst «n Tageseinträge» |  |
| FM-27Q1-081 | `index.html` | `lang="de"` | Zielregion de-CH | `lang="de-CH"` |  |
| FM-27Q1-082 | Meldungen (`updateMonat`, `renderParam`) | «Vor dem Anstellungsbeginn — dieser Monat wird nicht gerechnet.», «Import erfolgreich — …», «Jahr geleert — …» | Geviertstrich und Halbgeviertstrich gemischt | «Vor dem Anstellungsbeginn. Dieser Monat wird nicht gerechnet.», «Import erfolgreich. Stand vom … gesichert.», «Jahr geleert. Stand vom … gesichert.» | Einheitlich Halbgeviertstrich `–` (z. B. `Import erfolgreich – Stand vom … gesichert.`) |
| FM-27Q1-083 | Import-Meldung (`#imp`) | «Import fehlgeschlagen: kein gültiges JSON.» | Fachwort | «Import fehlgeschlagen: Der Text ist keine Pesito-Sicherung.» | `Import fehlgeschlagen: Text ist keine Pesito-Sicherung.` |
| FM-27Q1-084 | Prozente (`pct`) | «80.00%» | Ohne Abstand, Felder mit Abstand | Nach Entscheid «80.00 %» mit schmalem, festem Leerzeichen oder so lassen | `80.00\u00a0%`, `Vollzeitlohn (100\u00a0%)` (oder bewusst ohne Leerzeichen belassen) |

## Pass 5B: Prüfung im Code

Jeder Fund wurde im Code nachgelesen, Doppeltreffer genauso skeptisch wie Einzeltreffer. Zeilen beziehen sich auf den Stand dieses Branches (App-Code unverändert seit `main` @ `4b9c8d9`). Regel für den Status: `[VERIFIZIERT]`, wenn der Fehler selbst im Code nachweisbar ist, auch wenn es für die Behebung mehrere Wege gibt. `[OFFEN – Entscheid]` nur, wenn der Code genau das tut, was ein Kommentar, Test oder Entscheid als Absicht beschreibt, und offen ist, ob diese Absicht stimmt. Spalte «Prio» = Prio nach der Prüfung.

### Block 1: FM-27Q1-001 bis FM-27Q1-015 (P0 und erste P1)

| Master-ID | Status | Prio | Nachweis | Testfall / Begründung |
|---|---|---|---|---|
| FM-27Q1-001 | [VERIFIZIERT] | P0 | `src/main.js:1358` `else if (!settingsSeen && CANWRITE){ db.doc('settings/main').set({S})…`; `src/firebase.js:24` `snapDoc` gibt nur `exists` weiter, nicht `metadata.fromCache`; `src/parameter.js:9` `monatslohn: 0` | Neu installiert, angemeldet, Verbindung bricht ab, bevor der Server antwortet: Der erste Empfang aus dem leeren Zwischenspeicher meldet «gibt es nicht», `S` sind die leeren Grundwerte, sie werden ohne `sichern()` geschrieben und überschreiben später die Parameter beider Handys. Der Auslöser ist eng (Anmeldung braucht Internet), die Folge aber Totalverlust der Parameter ohne Sicherung. Prio bleibt P0. Zusätzlich Gerätetest nur mit Testkonto. |
| FM-27Q1-002 | [VERIFIZIERT] | P0 | `src/main.js:1297` `if (!DB \|\| !CANWRITE) return;` (vor `OFFEN.add`); `src/main.js:1334` `renderAll()` vor `startFirebase()` (`src/main.js:1430`); `src/tage.js:17` `uebernimmMonat` löscht alle Tage, die nicht in `offen` stehen | Testfall: App öffnen, sofort auf die Vorschlags-Pille tippen, bevor die Anmeldung zurückgemeldet ist. `E` hat den Tag nur lokal, `OFFEN` ist leer. Der erste Empfang von `monate/` (aus dem Zwischenspeicher, sofort) ersetzt den Monat, der Tag verschwindet, `localSave()` speichert den Verlust. Gilt ebenso für `push()` (`src/main.js:1281`). Schnellerfassung ist der Hauptweg, darum P0. |
| FM-27Q1-003 | [VERIFIZIERT] | P1 | `src/main.js:274` `const h = t.feiertag \|\| t.typ === 'frei' ? gutschrift(t) : (wd >= 1 && wd <= 5 ? tagStunden() : 0);`; `src/main.js:264` `gutschrift` gibt für `unbezahlt` 0 | Montag «Unbezahlt», Tagessoll 7.40 h (erfunden): Zeile zeigt «7.40 h», Wochensumme +0.00, Monatssoll −7.40. Saldo und Lohn stimmen, nur die Zeile ist falsch. Von P0 (Gemini) auf P1. |
| FM-27Q1-004 | [VERIFIZIERT] | P1 | `src/main.js:933` Text `Alle Einträge für ${Y} löschen…`; `src/main.js:938` `A = Object.fromEntries(… !ym.startsWith(Y+'-'))` | Der Text verschweigt, dass auch alle Abrechnungswerte des Jahres gelöscht werden. Vorher läuft `sichern()` (`src/main.js:935`), der Schaden ist über «Sicherung zurückholen» umkehrbar, solange FM-27Q1-005 nicht greift. Darum P1 statt P0. |
| FM-27Q1-005 | [VERIFIZIERT] | P1 | `src/sicherung.js:10` `if (!backup \|\| backup.grund !== GRUND_PARAMETER) return true;`; `src/main.js:849` `sichern(GRUND_PARAMETER)`; `src/main.js:1378` übernimmt jede neuere Sicherung des anderen Handys | Testfall: Import (Sicherung «vor dem Import»), danach ein Parameterfeld ändern: Grund ist nicht `GRUND_PARAMETER`, also neue Sicherung, der Stand vor dem Import ist weg. Dasselbe, wenn das andere Handy einen Parameter ändert. |
| FM-27Q1-006 | [OFFEN – Entscheid] | P2 | `src/zurueck.js:1-6` Kommentar «Offenes Fenster schliessen, sonst zu «Monat», sonst App in den Hintergrund»; `src/main.js:1196` `App.minimizeApp()` | Der Code tut genau, was der Kommentar und `test/zurueck.test.js` als Absicht festhalten. Ob Zurück nach einem Monat aus «Jahr» wieder zu «Jahr» führen soll, ist eine Produktfrage (Gemini-Frage 5). Prio bis zum Entscheid P2. |
| FM-27Q1-007 | [VERIFIZIERT] | P1 | `src/main.js:337` `if ('frei' in b.dataset) return tagSetzen(…)`; `src/main.js:311` neue Zeile `<button class="zeile" data-auf>`; `src/main.js:335` `if ('auf' in b.dataset) return tagAuswahl(ds);` | Erster Tipp auf «Frei» zeichnet die Zeile sofort als Knopf mit `data-auf` neu; der zweite Tipp an derselben Stelle öffnet die Tagesauswahl. Es gibt keine Sperrzeit. |
| FM-27Q1-008 | [VERIFIZIERT] | P1 | `src/main.js:419` `el.addEventListener('blur', () => commit(el, false));`; `src/main.js:77` `if (dig.length <= 2){ h = +dig; m = 0; }`; `src/main.js:402` `tagSetzen(ds, …)` ohne Meldung | Testfall: «Andere Zeit», Beginn «1» tippen, neben das Fenster tippen. `parseZeit('1')` = `01:00`, gespeichert ohne Kurzmeldung und ohne «Rückgängig». |
| FM-27Q1-009 | [VERIFIZIERT] | P1 | `src/main.js:601` `renderNaechste` erzeugt `<div class="day"><div class="zeile">…`; Klick-Handler hängt nur an der Tagesliste (`tagKlick`, `src/main.js:328`), der Container von «Nächste Einsätze» hat keinen | Tipp auf einen Eintrag tut nichts, obwohl er wie eine Tageszeile aussieht. |
| FM-27Q1-010 | [VERIFIZIERT] | P2 | `src/main.js:436` `return kpi('Netto', 'CHF '+chf(M.netto), note);`; `src/parameter.js:9` `monatslohn: 0` | Nur beim allerersten Start ohne lokale Daten, bis die Parameter geladen sind (meist Sekunden). Zeigt «CHF 0.00» wie einen echten Wert. Von P1 auf P2, weil kurz und nur nach Neuinstallation. |
| FM-27Q1-011 | [VERIFIZIERT] | P1 | `src/main.js:618-619` `abgleich`: `zeitkonto(ANSICHT.jahr, ANSICHT.monat)` (Monatsende); `src/main.js:442` Kachel: `kontoBis(…)` im laufenden Monat; `src/main.js:191` Block sichtbar bei `mk <= jetztMk` | Laufender Monat, 10 Werktage noch offen, Tagessoll 7.40 h (erfunden): Kachel «Konto +3.00 h», «Abrechnung prüfen» rechnet mit 74.00 h fehlendem Soll, also rund −71.00 h. Zwei Zeitkonten auf demselben Screen. |
| FM-27Q1-012 | [VERIFIZIERT] | P1 | `src/rechnen.js:136` `r2 = x => Math.round(x * 100) / 100`; `src/rechnen.js:239` `Math.round(t.nachtStd * 60 * (P.zNachtZeit \|\| 0)) / 60` | Skript (Node): `r2(8.075)` = 8.07. Nacht-Zeitgutschrift bei Halbwerten uneinheitlich: Schichtende 23:05 → 0.4999… → 0 Min., 23:15 → 1.5 → 2 Min., 23:25 → 2.5000…1 → 3 Min., Beginn 05:25 → 3.4999… → 3 Min. Gleiche Halbwerte runden also mal auf, mal ab. Schichtenden 23:05 und 23:25 sind im Alltag möglich. Ob Coop Halbwerte aufrundet, ist nicht belegt (Rechenregel nur mit Beleg ändern). |
| FM-27Q1-013 | [VERIFIZIERT] | P2 | `src/rechnen.js:387` `if (!e) return false;` in `vollstaendig`; Tageszeile zählt Feiertag ohne Eintrag als erledigt (`src/main.js:287`); Verwendung `src/rechnen.js:350`, `src/main.js:646` | Dezember 2026 komplett erfasst, 25. und 26.12. ohne Eintrag: `vollstaendig` = false, Kachel bleibt «bis heute», Jahr rückt das Zeitkonto nicht auf Ende Dezember vor. Vergangene Monate sind nicht betroffen (dort gilt immer «Monatsende», `src/rechnen.js:348`). Darum P2 statt P1. |
| FM-27Q1-014 | [VERIFIZIERT] | P1 | `src/main.js:650-653` (Titel Zeile 653) `'Netto bis '+MON[bis]` aus dem letzten `zaehltMonat`; `src/rechnen.js:403-406` `netto: sumBis('netto')` nur über gezählte Monate | Im Dezember 2026 für 2027 Januar und Juli eingetragen: Kachel «Netto bis Juli» summiert nur 2 Monate. Titel und Summe passen nicht zusammen. Welcher Zeitraum gelten soll, ist Challenge-Frage 1. |
| FM-27Q1-015 | [VERIFIZIERT] | P2 | `src/main.js:854-857` `neu.monatslohn = r5(vz * pe)` nur beim Ändern; `src/rechnen.js:126-128` `paramsFuer` erbt jeden Key einzeln | Testfall: 2027 eigener Vollzeitlohn (speichert Monatslohn mit Pensum 80 %), danach Pensum 2026 auf 60 %: 2027 erbt Pensum 60 %, behält aber den Monatslohn zu 80 %. Lohn und Soll widersprechen sich. Ein früheres Jahr nachträglich ändern ist selten, darum P2. |

### Block 2: FM-27Q1-016 bis FM-27Q1-030

| Master-ID | Status | Prio | Nachweis | Testfall / Begründung |
|---|---|---|---|---|
| FM-27Q1-016 | [VERIFIZIERT] | P1 | `src/main.js:282` Zeile zeigt bei Schicht `std: t.total`; `src/main.js:493` Woche `wsum[w].h += t.total + gutschrift(t);`; `src/main.js:264` `gutschrift` gibt am Feiertag Mo–Sa das Tagessoll | Ostermontag 08:00–16:30 (erfunden): Zeile «8.00 h», Woche zählt 8.00 + 7.40 = 15.40 h. Der Monatssaldo rechnet wie die Woche, nur die Zeile weicht ab. |
| FM-27Q1-017 | [VERIFIZIERT] | P1 | `src/main.js:928` `delete S.jahre[String(Y)]`; `src/rechnen.js:123-129` `paramsFuer` erbt vom letzten früheren Jahr, sonst von den Stammwerten in `S` | 2027 ohne eigene Werte erbt von 2026. Wird 2026 zurückgesetzt, rechnet 2027 still mit den Stammwerten. Stehen die echten Werte nur in `S.jahre['2026']` (hängt von den gespeicherten Daten ab, nicht im Repo prüfbar), ist das Tagessoll 2027 danach 0.00 h. Vorher wird gesichert, darum nicht P0. |
| FM-27Q1-018 | [VERIFIZIERT] | P1 | `src/main.js:84-85` `autoFormat` macht aus «143» «14:3»; `src/main.js:78` `parseZeit` liest 3 Ziffern als H:MM | Skript (Node): `autoFormat('143')` = «14:3», `parseZeit('14:3')` = «01:43». Das Feld zeigt 14:3, gespeichert wird 01:43. |
| FM-27Q1-019 | [VERIFIZIERT] | P1 | `src/main.js:901` prüft nur, ob `S`, `E` oder `A` vorkommt; `src/main.js:913` `if (d.E) E = d.E;`; `src/rechnen.js:111` `hhmm` ruft `t.split` ohne Typprüfung | Skript (Node): `hhmm(1430)` wirft `TypeError: t.split is not a function`. Ein Import mit `{"E":{"2027-01-05":{"v":1430,"b":"18:00"}}}` (erfunden) landet auf beiden Handys und lässt `renderAll()` bei jedem Start abbrechen. Nur mit bearbeiteter oder fremder Datei, darum P1 (Gemini P3). |
| FM-27Q1-020 | [VERIFIZIERT] | P1 | `src/main.js:1239-1241` `bestaetigen('Sicherung zurückholen', … wiederherstellen …, 'Zurückholen')` ohne 4. Argument `gefaehrlich`; vergleiche Import `src/main.js:907` «Überschreibt die Daten auf beiden Handys» mit `true` | Der Dialog nennt nicht, dass beide Handys überschrieben werden, und der Knopf ist nicht rot, obwohl die Aktion gleich weit reicht wie ein Import. |
| FM-27Q1-021 | [VERIFIZIERT] | P2 | `src/main.js:502` `${x.f} prüfen`; Tageszeile `src/main.js:285` «Ende fehlt» / «Beginn fehlt», `src/main.js:281` «Endzeit zu früh» | Reine Wortwahl, keine falsche Zahl. Von P1 (Gemini) auf P2 (wie Claude). |
| FM-27Q1-022 | [VERIFIZIERT] | P1 | `src/main.js:63` `chf` ohne Ersatz; `src/main.js:65` `std` mit `.replace('-', '−')` | Skript (Node): `(-12.6).toLocaleString('de-CH', …)` = «-12.60» mit Zeichen U+002D (Bindestrich). `CLAUDE.md` verlangt echtes Minus. |
| FM-27Q1-023 | [ENTKRÄFTET] | – | `src/main.js:1285` und `src/main.js:1304` fangen den Fehler bei `DB = null` ab (`catch(e){ … schreibFehler(e) … }`), es gibt keinen unbehandelten `TypeError`; `src/main.js:1425` Abmelden geht nur über einen Bestätigungsdialog | Die 600 ms sind im Alltag nicht erreichbar: Zwischen der letzten Eingabe und dem Abmelden liegen der Tipp auf «Abmelden» und die Bestätigung. Die echte Restfrage (Änderungen, die beim Abmelden noch nicht übertragen sind) ist FM-27Q1-027. |
| FM-27Q1-024 | [VERIFIZIERT] | P2 | `src/main.js:1086` Wischen wird nur in Feldern, Kopf, Navigation, Kurzmeldung und Anmeldung ignoriert, nicht im Fenster `#sheet`; `src/main.js:1098` `schritt(…)` | Tagesauswahl offen, waagrecht über das Fenster wischen: dahinter wechselt der Monat. |
| FM-27Q1-025 | [VERIFIZIERT] | P2 | `src/main.js:1315` Nur-Lesen sperrt nur `input`, `select`, `textarea`; `src/main.js:889`, `:924`, `:931` Import, Zurücksetzen und «Jahr leeren» prüfen `CANWRITE` nicht; `src/main.js:1281` `push` schreibt dann nichts; `src/main.js:919` meldet trotzdem «Import erfolgreich» | Bei Nur-Lesen ändert ein Import die Daten nur auf diesem Handy und meldet Erfolg. Nur bei abgelehnter Berechtigung, darum P2. |
| FM-27Q1-026 | [OFFEN – Gerätetest] | P2 | `src/main.js:892-895` und `src/main.js:906-908`: zwei Dialoge nacheinander, «Importieren» jeweils rechts | Testschritt: Gültigen Export-Text einfügen, «Importieren» schnell zweimal antippen. Erwartet: Die Bestätigung bleibt offen, nichts wird importiert. |
| FM-27Q1-027 | [OFFEN – Gerätetest] | P2 | `src/main.js:1425` Abmelden ohne Blick auf ●; `src/main.js:1342` `DB = null`; was Firebase mit wartenden Schreibvorgängen beim Abmelden macht, steht nicht im Repo | Testschritt (Testkonto): Flugmodus an, eine Schicht eintragen (● sichtbar), abmelden, Flugmodus aus, wieder anmelden. Erwartet: Die Schicht ist da, auch auf dem zweiten Handy. |
| FM-27Q1-028 | [VERIFIZIERT] | P2 | `src/main.js:1048-1069` `zeigeTab` schliesst die Kurzmeldung nicht; `src/main.js:1126` sie verschwindet erst nach Ablauf (6 s mit Aktion) | «Rückgängig» bleibt nach dem Tabwechsel bis 6 s sichtbar. Ein Tipp darauf wirkt trotzdem richtig (`src/main.js:324`). |
| FM-27Q1-029 | [VERIFIZIERT] | P2 | `src/main.js:1274` `CANWRITE = false; SYNC.zuruecksetzen(); applyReadOnly();` ohne Rücknahme von `E`, `S`, `A` | Eine abgelehnte Änderung bleibt lokal sichtbar und im Zwischenspeicher, bis der nächste Empfang sie ersetzt. |
| FM-27Q1-030 | [VERIFIZIERT] | P2 | `src/main.js:1383` und `src/main.js:1393` `}, () => {}));` (Sicherung, Abrechnung); vergleiche `src/main.js:1360` und `src/main.js:1374` mit `setStatus(…)` | Ladefehler von Sicherung und Abrechnung bleiben ohne Meldung. |

### Block 3: FM-27Q1-031 bis FM-27Q1-045

| Master-ID | Status | Prio | Nachweis | Testfall / Begründung |
|---|---|---|---|---|
| FM-27Q1-031 | [VERIFIZIERT] | P2 | `src/main.js:1340-1343` `stopSync` meldet nur ab und setzt `DB = null`; `localStorage` (`LSKEY`, `BKKEY`) und `S`, `E`, `A` bleiben | Nach dem Abmelden liegen Lohn- und Schichtdaten weiter auf dem Handy. Vor einer Änderung zuerst FM-27Q1-027 klären (sonst gehen wartende Änderungen verloren). |
| FM-27Q1-032 | [OFFEN – Gerätetest] | P2 | Parameter speichern erst bei `change` (`src/main.js:837`); Zurück-Taste wechselt den Tab sofort (`src/main.js:1191-1196`) | Testschritt: Einstellungen › Lohnparameter, einen Wert ändern, ohne das Feld zu verlassen die Zurück-Taste drücken, wieder zu Einstellungen. Erwartet: Der neue Wert ist gespeichert. |
| FM-27Q1-033 | [VERIFIZIERT] | P2 | `src/main.js:191` Block «Abrechnung prüfen» nur an `mk <= jetztMk` geknüpft, nicht an `M.leer` oder `M.historisch` (die Tageszeilen sperren beides, `src/main.js:476`) | In einem Monat vor Erfassungsbeginn oder einem historischen Monat lassen sich Abrechnungswerte und Abs.Entsch. Ferien eintippen und speichern, obwohl der Monat nicht gerechnet wird. |
| FM-27Q1-034 | [VERIFIZIERT] | P2 | `src/main.js:493` `wsum[w].h += t.total + gutschrift(t);` ohne Prüfung auf `M.leer`; `src/rechnen.js:308` der leere Monat liefert trotzdem alle Tage; `src/main.js:287` Feiertagszeile mit `std: gutschrift(t)` | August 2026 (vor Erfassungsbeginn) mit Feiertag 1.8.: Zeile und Woche zeigen 7.40 h (erfunden), Monatssoll und Saldo sind 0. |
| FM-27Q1-035 | [VERIFIZIERT] | P2 | `src/main.js:1009` am neuen Tag nur `zuHeute()` (setzt `ANSICHT.jahr`/`monat`, `src/main.js:984`) oder `neuAufbauen()`; `ANSICHT.jahrTab` wird nur bei `src/main.js:1023` (Jahr-Pfeile) geändert | App über Neujahr offen: «Jahr» und Lohnparameter zeigen weiter das alte Jahr. |
| FM-27Q1-036 | [VERIFIZIERT] | P2 | `src/rechnen.js:56` `Math.min(T.length - 1, Math.ceil((brutto - 1650) / 50))` | Brutto 10'400.00 (erfunden) bekommt still den Satz der letzten Tabellenstufe. Ob ein Monat (November mit 13. Monatslohn) je über 10'000.00 kommt, ist die offene Rückfrage an Yannic; falls ja, P0. |
| FM-27Q1-037 | [VERIFIZIERT] | P2 | `src/main.js:67` `sgn = n => (n>0?'+':'') + std(n)` prüft den ungerundeten Wert | Skript (Node): `sgn(1e-9)` = «+0.00», `sgn(-1e-9)` = «−0.00», `sgn(0.1+0.2-0.3)` = «+0.00». Ein Saldo von genau 0 zeigt je nach Rechenrauschen ein Vorzeichen. |
| FM-27Q1-038 | [OFFEN – Entscheid] | P2 | `src/rechnen.js:211` `const nachtStd = istSoFt ? 0 : sp.nt;` | Der Code gibt an Sonn- und Feiertagen bewusst keine Nachtstunden (dort gilt der Sonntagsansatz). Ob Coop dort trotzdem die Nacht-Zeitgutschrift gibt, zeigt nur ein Monatsjournal mit einer Sonntagsschicht vor 06:00 oder nach 23:00. |
| FM-27Q1-039 | [VERIFIZIERT] | P2 | `src/rechnen.js:417` `ferienTage: sum('ferienTage')` über alle 12 Monate (nicht `sumBis`); `src/main.js:707` Zeile «Bezogen» | Im Dezember 2026 Ferien für Juli 2027 eingetragen: «Bezogen» zählt sie schon. Welches Wort oder welche Aufteilung gilt, ist Challenge-Frage 1. |
| FM-27Q1-040 | [VERIFIZIERT] | P2 | `src/main.js:264-268` `gutschrift` rechnet die Tagesgutschrift ein zweites Mal neben `monatsDaten` in `src/rechnen.js` | Die zwei Wege laufen schon auseinander (FM-27Q1-003, FM-27Q1-016, FM-27Q1-034). Ursache, kein eigenes Symptom. |
| FM-27Q1-041 | [VERIFIZIERT] | P2 | `src/main.js:493` Woche summiert `t.total` ungerundet, Zeile rundet beim Anzeigen | Skript (Node): drei Schichten à 7 h 20 Min.: Zeilen je «7.33», Woche «22.00», Summe der Zeilen 21.99. |
| FM-27Q1-042 | [OFFEN – Entscheid] | P2 | `src/rechnen.js:349` künftiger Monat mit Eintrag: ganzer Saldo als «Plan»; Absicht im Kommentar `src/main.js:438` «kuenftig Plan» | Eine geplante Schicht von 8.00 h bei 20 Werktagen à 7.40 h (erfunden) ergibt «−140.00 h Plan». Der Code macht, was der Kommentar sagt. Ob der Plan so gemeint ist oder nur bis zum letzten Eintrag zählen soll, ist Gemini-Frage 2. |
| FM-27Q1-043 | [OFFEN – Entscheid] | P3 | `src/rechnen.js:113-117` Kommentar: Parameter pro Jahr, «eine Anpassung fuer 2027 [verändert] die Jahre 2026 und davor nicht» | Bewusste Jahres-Granularität. Ein Lohnwechsel mitten im Jahr ändert rückwirkend das ganze Jahr. Gemini-Frage 3; neue Funktion nur auf Wunsch. Prio P3 (Gemini P2), weil der Code dem Entscheid entspricht. |
| FM-27Q1-044 | [VERIFIZIERT] | P2 | `src/main.js:546` `row('Pensionskasse', '−'+chf(M.pk))` ohne Prüfung auf 0; `src/rechnen.js:150` PK = 0 unter der Schwelle; ebenso `src/main.js:679-680` | Unter der Eintrittsschwelle zeigt die Lohnberechnung «Pensionskasse −0.00». |
| FM-27Q1-045 | [OFFEN – Entscheid] | P2 | `src/main.js:625` `Number(v) - calc` (Abrechnung minus App), Spaltenkopf nur für Vorleser | Die Rechnung ist eindeutig, nur die Richtung ist nicht sichtbar. Ob «Abrechnung − App» bleibt und sichtbar wird oder umgedreht wird, ist Challenge-Frage 5a. |

### Block 4: FM-27Q1-046 bis FM-27Q1-060

| Master-ID | Status | Prio | Nachweis | Testfall / Begründung |
|---|---|---|---|---|
| FM-27Q1-046 | [VERIFIZIERT] | P2 | `src/main.js:217` Abs.Entsch. Ferien liegt in `S.ferienEntsch[Monat]` (Parameter, nicht `abrechnung/`); `src/main.js:936-938` «Jahr leeren» löscht nur `E` und `A` | Nach «Jahr 2027 leeren» bleibt ein eingetragener Abs.Entsch.-Betrag stehen und fliesst weiter ins Brutto (`src/main.js:540`). |
| FM-27Q1-047 | [OFFEN – Gerätetest] | P2 | `src/main.js:700-701` Anspruch = `S.ferienJahr[Jahr]`, falls vorhanden, sonst `P.ferienTage`; `src/main.js:809` das Feld ändert nur `ferienTage`; `S.ferienJahr` stammt aus alten Daten (`src/parameter.js:55`), die App schreibt es nicht mehr | Ob ein Jahr in euren Daten einen eigenen Eintrag in `ferienJahr` hat, steht nicht im Repo. Testschritt: Einstellungen › Jahr 2026, «Ferientage pro Jahr» um 1 ändern. Erwartet: «Anspruch 2026» ändert sich mit. Bleibt er stehen, ist der Fund bestätigt. Danach den Wert zurückstellen. |
| FM-27Q1-048 | [VERIFIZIERT] | P2 | `src/parameter.js:95` einzige Obergrenze: Prozent ≤ 100 (dazu 13. Monat ≤ 12); keine Grenzen für Pause, Wochenstunden, Beträge | «Pause pro Schicht» 8 wird angenommen; jede Schicht unter 8 h ergibt danach 0.00 h. |
| FM-27Q1-049 | [VERIFIZIERT] | P2 | `src/main.js:904` `const neu = d.E ? Object.keys(d.E).length : 0;`; `src/main.js:913` ohne `E` bleiben die Tage | Import einer Datei nur mit `S`: Bestätigung meldet «Neu: 0 Tageseinträge», die Tage bleiben aber unverändert. |
| FM-27Q1-050 | [VERIFIZIERT] | P2 | `src/main.js:443` Unterzeile `Konto …` sowohl für «bis heute» als auch für «Monatsende» | In der Kachel ist nicht erkennbar, ob der Saldo bis heute oder für den ganzen Monat gilt. Lösung ohne neue Zeile: Challenge-Frage 1. |
| FM-27Q1-051 | [VERIFIZIERT] | P2 | `src/main.js:460-462` im Plan-Monat ist `heute` falsch, die Zeilen heissen «Zeitsaldo Monat» und «Zeitkonto» | Die Kachel sagt «Plan», die Karte darunter benennt dieselben Planwerte wie echte Werte. |
| FM-27Q1-052 | [VERIFIZIERT] | P2 | `src/main.js:676` `row('davon Zuschläge', chf(J.zuschlagVoll))`; künftige Monate haben nur eingetragene Zuschläge | Die Hochrechnung nennt die Summe der bisher erfassten Zuschläge, nicht eine Hochrechnung. |
| FM-27Q1-053 | [VERIFIZIERT] | P2 | `src/main.js:1318` `snackbar('Nur Lesezugriff')` | Die Meldung sagt nicht, dass die letzte Änderung nicht gespeichert wurde (siehe FM-27Q1-029). |
| FM-27Q1-054 | [VERIFIZIERT] | P2 | `src/main.js:1240` «wiederherstellen», `src/main.js:1243` «vor dem Wiederherstellen», `src/main.js:1257` «Stand wiederhergestellt.»; Knopf und Titel «zurückholen» | Zwei Wörter für dieselbe Aktion. |
| FM-27Q1-055 | [VERIFIZIERT] | P2 | `src/main.js:1200` `SYNCTEXT = 'Nicht synchronisiert – lokal gesichert.'` | «gesichert» ist mit der Sicherung verwechselbar, «synchronisiert» ist ein Fachwort. |
| FM-27Q1-056 | [VERIFIZIERT] | P2 | `src/main.js:766` `fld('pensum','Teilzeitfaktor',…)` im Block «Lohn und Pensum» | Feld und Block benennen denselben Wert verschieden. |
| FM-27Q1-057 | [VERIFIZIERT] | P2 | `src/main.js:769` `fld('dreizehnterMonat','Monat 13. Lohn',…)` | Der Posten heisst sonst «13. Monatslohn» (`src/main.js:677`). |
| FM-27Q1-058 | [VERIFIZIERT] | P2 | `src/main.js:781` «Sonn- und Feiertag», `src/main.js:786` «Ansatz Sonntag», `src/main.js:543` «Sonntag», `src/main.js:171` «Sonntagsstunden» | Vier Wörter für denselben Zuschlag. Welches Wort die Abrechnung verwendet, ist Challenge-Frage 4. |
| FM-27Q1-059 | [VERIFIZIERT] | P2 | `src/main.js:801` «Eintrittsschwelle»; verglichen wird mit dem Jahreslohn (`src/rechnen.js:150`) | Ohne Einheit liegt es nahe, einen Monatsbetrag einzutragen. |
| FM-27Q1-060 | [VERIFIZIERT] | P2 | `src/main.js:176` «Abs.Entsch. Ferien», `src/main.js:177` `aria-label` «Abs.Entsch. Ferien / Feiertage», `src/main.js:540` «Abs.Entsch. Ferien/Feiertage» | Drei Schreibweisen für einen Posten. |

### Block 5: FM-27Q1-061 bis FM-27Q1-075

| Master-ID | Status | Prio | Nachweis | Testfall / Begründung |
|---|---|---|---|---|
| FM-27Q1-061 | [VERIFIZIERT] | P2 | `src/main.js:260` Knopf `['krankheit','Krank']`; `src/main.js:261` Zeile und Kurzmeldung `krankheit:'Krankheit'` | Gleiche Art, zwei Wörter. |
| FM-27Q1-062 | [VERIFIZIERT] | P2 | `src/main.js:608` «Nächste Einsätze»; `src/main.js:304` Pille «Eintragen» öffnet nur die Auswahl; `src/main.js:361` «Eintrag löschen» | «Schicht», «Einsatz» und «Eintrag» für dasselbe. Die Pille «Eintragen» trägt nichts ein. |
| FM-27Q1-063 | [VERIFIZIERT] | P2 | `src/main.js:434` `nb('25.: '+chf(M.vorNetto))` | «25.: … · 10.: …» ohne Monat; dass der 10. im Folgemonat liegt, ist nicht sichtbar. |
| FM-27Q1-064 | [VERIFIZIERT] | P2 | `src/main.js:1233` Sicherung «05.01.2027, 14:05»; `src/main.js:296` Kurzmeldung «5.01.»; `src/main.js:383` Titel «Montag, 5. Januar» | Drei Datumsformate (Beispieldatum erfunden). |
| FM-27Q1-065 | [VERIFIZIERT] | P2 | `src/main.js:1419` jeder Fehler ausser Netzwerk = «E-Mail oder Passwort stimmt nicht.» | Auch `auth/too-many-requests` meldet ein falsches Passwort. |
| FM-27Q1-066 | [VERIFIZIERT] | P2 | `src/main.js:926` «Das Jahr übernimmt wieder die Werte des Vorjahres.» | Im ersten geführten Jahr gibt es kein Vorjahr (es gelten die Stammwerte, `src/rechnen.js:125`); Folgejahre, die erben, werden nicht erwähnt (FM-27Q1-017). |
| FM-27Q1-067 | [VERIFIZIERT] | P2 | `src/main.js:779` «Abend 20–23 Uhr»; `src/rechnen.js:188` `const aok = b > 21.5 ? 1 : 0;` | Schicht 14:00–21:30: kein Abendzuschlag, obwohl das Feld «20–23 Uhr» sagt. Die Regel selbst ist belegt und bleibt. |
| FM-27Q1-068 | [VERIFIZIERT] | P2 | `src/main.js:1227` `DB.doc('sicherung/auto').set(snap).catch(()=>{})`; `src/main.js:1353` und `src/main.js:1358` `settings/main` ebenso, ohne `SYNC.verfolge` | Diese Schreibvorgänge zeigen weder ● noch eine Fehlermeldung. Fällt die Sicherung beim Hochladen aus, merkt es niemand; das andere Handy hat dann eine ältere Sicherung. |
| FM-27Q1-069 | [VERIFIZIERT] | P3 | `src/main.js:1005-1009` neu aufgebaut wird nur bei `visibilitychange`; es gibt keinen Zeitgeber (kein `setInterval` in `src/main.js`) | Bleibt die App über Mitternacht im Vordergrund offen, gelten «heute» und «bis heute» bis zur nächsten Eingabe für den alten Tag. |
| FM-27Q1-070 | [OFFEN – Entscheid] | P3 | `src/rechnen.js:290` `brutto = r5(grundlohn + … + ferienEntsch + zuschlag)`; `src/main.js:540` zeigt `ferienEntsch` ungerundet | Abs.Entsch. 12.63 (erfunden): Zeilen ergeben 0.02 weniger als der Bruttolohn. Ob Coop das Brutto auf 5 Rp rundet, wenn ein Rappenbetrag dabei ist, zeigt nur eine echte Abrechnung mit diesem Posten. |
| FM-27Q1-071 | [VERIFIZIERT] | P3 | `src/rechnen.js:213` Zuschlag pro Tag ungerundet; `src/main.js:390` Anzeige im Tagesfenster; Monat rundet pro Art (`r5(r2(Std) × Ansatz)`) | Die Summe der Tagesbeträge weicht um Rappen vom Monatsbetrag ab. Als Richtwert vertretbar. |
| FM-27Q1-072 | [VERIFIZIERT] | P3 | `src/main.js:700-701` und `src/main.js:811` rechnen den Ferienanspruch je selbst | Heute gleich, aber doppelt programmiert. |
| FM-27Q1-073 | [VERIFIZIERT] | P3 | `src/rechnen.js:147` `jahreslohn = monatslohn * lohnzahlungen`; der 13. Monatslohn wird getrennt gerechnet (`src/rechnen.js:286`) | «Lohnzahlungen 12» und ein 13. Monatslohn widersprechen sich im Wort. Bei Coop ohne Folge, solange das Feld 12 bleibt. |
| FM-27Q1-074 | [OFFEN – Entscheid] | P3 | `src/rechnen.js:257` «Unbezahlt» zählt nur als `unbezahltWT` (senkt das Soll); der Lohn bleibt voll | Ob Coop für einen unbezahlten Tag Lohn abzieht, ist Challenge-Frage 4. Rechenregel nur mit Beleg ändern. |
| FM-27Q1-075 | [VERIFIZIERT] | P3 | `src/rechnen.js:326` historischer Monat: `soz: Math.max(0, hist.b - hist.q - hist.n)` | Ein Tippfehler im Netto (zu hoch) ergibt still Sozialabzüge 0. Betrifft nur die historischen Monate. |

### Block 6: FM-27Q1-076 bis FM-27Q1-085

| Master-ID | Status | Prio | Nachweis | Testfall / Begründung |
|---|---|---|---|---|
| FM-27Q1-076 | [OFFEN – Entscheid] | P3 | `src/main.js:288` `t.d <= heuteD` zählt heute ohne Eintrag schon ab Mitternacht als «offen» | Am Morgen vor der Schicht zeigt die Woche «1 offen». Ob das gewollt ist (Erinnerung) oder erst ab morgen zählen soll, ist Challenge-Frage 5b. |
| FM-27Q1-077 | [VERIFIZIERT] | P3 | `src/main.js:1324` `pruneAlt` löscht Tage vor `datenAb` nur in `E`; der Empfang von `monate/` (`src/main.js:1364-1373`) bringt sie zurück | Ohne Folge für Zahlen (die Monate davor sind «leer»). So lassen ist vertretbar. |
| FM-27Q1-078 | [VERIFIZIERT] | P3 | `src/main.js:458` `row('Feiertage', std(Z.feiertagStd), String(Z.ftRed))` | Die Herleitung zeigt eine nackte Zahl, z. B. «2», ohne «× 7.40 h». |
| FM-27Q1-079 | [VERIFIZIERT] | P3 | `src/main.js:1418` «Für die erste Anmeldung braucht es Internet.» | Gilt für jede Anmeldung, nicht nur die erste. |
| FM-27Q1-080 | [VERIFIZIERT] | P3 | `src/main.js:907` `${alt} Tageseinträge` und `${neu} Tageseinträge` ohne Einzahl | «1 Tageseinträge». |
| FM-27Q1-081 | [VERIFIZIERT] | P3 | `index.html:2` `<html lang="de">` | Die App ist de-CH; Vorlesefunktion und Silbentrennung wählen sonst Deutschland. |
| FM-27Q1-082 | [VERIFIZIERT] | P3 | `src/main.js:919` und `src/main.js:941` «—»; `src/main.js:1200` «–» | Zwei Striche in gleichartigen Meldungen. |
| FM-27Q1-083 | [VERIFIZIERT] | P3 | `src/main.js:900` «Import fehlgeschlagen: kein gültiges JSON.» | Fachwort in einer Meldung für Laien. |
| FM-27Q1-084 | [OFFEN – Entscheid] | P3 | `src/main.js:66` `pct` hängt «%» ohne Abstand an | Weder `CLAUDE.md` noch `docs/ui-standards.md` legen fest, ob «80.00%» oder «80.00 %». Challenge-Frage 5c. |
| FM-27Q1-085 | [ENTKRÄFTET] | – | `src/rechnen.js:194` Pause zuerst von Normal-, dann Abend-, dann Nachtstunden, nie negativ; Steckbrief in `docs/func-audit-claude.md` (Invarianten): «Pause pauschal 0.50 h pro Schicht, auch bei kurzen Schichten», von Yannic am 30.12.2026 bestätigt | Der Code entspricht dem bestätigten Soll. Kein Fehler. Zeigt ein Monatsjournal je eine kurze Schicht mit anderer Pause, wird der Punkt neu eröffnet (bleibt als Prüfpunkt im Backlog). |

### Zählung nach Pass 5B (Skript)
```text
Master-Funde im Backlog: 85
In Pass 5B geprüft: 85 | doppelt: keine
Ohne Status: keine
  [VERIFIZIERT]: 70
  [ENTKRÄFTET]: 2
  [OFFEN – Gerätetest]: 4
  [OFFEN – Entscheid]: 9
Prio nach Prüfung (ohne entkräftet): P0 = 2, P1 = 15, P2 = 49, P3 = 17
davon verifiziert: P0 = 2, P1 = 15, P2 = 41, P3 = 12
```

Ergebnis: Alle 85 Master-Funde haben genau einen Status. 2 Funde sind entkräftet und stehen unten unter «Explizit entkräftet».

## Pass 5C: Abschluss

### Explizit entkräftet

| Master-ID | Quelle | Behauptung | Gegenbeweis |
|---|---|---|---|
| FM-27Q1-023 | FG-014 | Abmelden innert 600 ms nach einer Eingabe wirft einen unbehandelten `TypeError`, die Änderung geht verloren. | `src/main.js:1285` und `src/main.js:1304` fangen den Fehler ab; Abmelden braucht einen Bestätigungsdialog (`src/main.js:1425`), die 600 ms sind so nicht erreichbar. Die Restfrage steht als Gerätetest FM-27Q1-027. |
| FM-27Q1-085 | FG-021 | Die pauschale Pause von 0.50 h bei kurzen Schichten ist ein Fehler. | `src/rechnen.js:194` entspricht dem von Yannic am 30.12.2026 bestätigten Steckbrief («Pause pauschal 0.50 h pro Schicht, auch bei kurzen Schichten»). Bleibt Prüfpunkt, falls ein Monatsjournal etwas anderes zeigt. |

Dazu bleiben die im Code geprüften Stellen ohne Fund aus beiden Berichten gültig (Claude E1–E33 in `docs/func-audit-claude.md`, Gemini «Explizit entkräftet» in `docs/func-audit-gemini.md`): Schweizer «ss», Locale-sichere Speicherung, Ferienbalken über 100 %, Tages-Merge beim gleichzeitigen Erfassen, Betragseingabe «12.60-», Feiertage und Kalenderwochen. Stichproben dazu in Pass 5B: `src/tage.js:16-23`, `src/main.js:703`.

### Challenge-Fragen an Yannic (höchstens 5)

Diese fünf Fragen ersetzen die fünf offenen Fragen aus Pass 4 und enthalten alle 9 Punkte mit `[OFFEN – Entscheid]`.

1. **Geplant oder schon geschehen?** (FM-27Q1-014, FM-27Q1-039, FM-27Q1-042, FM-27Q1-050) Wenn ihr künftige Schichten oder Ferien eintragt: Sollen «Netto bis …», «Bezogen» bei den Ferien und die Zeitsaldo-Kachel nur zählen, was schon war, und Geplantes getrennt oder gar nicht zeigen? Und soll ein künftiger Monat mit wenigen Schichten «–» zeigen statt eines stark negativen «Plan»? *Empfehlung:* nur Geschehenes zählen, künftiger Monat «–».
2. **Schutz bei grossen Aktionen** (FM-27Q1-005, FM-27Q1-017) Soll die Sicherung vor Import, «Jahr leeren» oder Zurückholen erhalten bleiben, bis wieder eine grosse Aktion kommt (statt von der nächsten Parameteränderung ersetzt zu werden)? Und soll «Parameter zurücksetzen» die geerbten Werte zuerst ins nächste Jahr übernehmen, damit dieses sich nicht still ändert? *Empfehlung:* beides ja, beides klein.
3. **Was zeigt die echte Abrechnung?** (FM-27Q1-012, FM-27Q1-036, FM-27Q1-038, FM-27Q1-058, FM-27Q1-060, FM-27Q1-070, FM-27Q1-074) Bitte bei der nächsten Abrechnung bzw. dem Monatsjournal nachsehen: Gab es je einen Monat über 10'000.00 Brutto (z. B. November)? Wie heissen die Posten für Sonntagsstunden und für die Ferien-/Feiertagsentschädigung? Gibt es an einem Sonntag mit Schicht nach 23:00 eine Nacht-Zeitgutschrift? Steht ein Rappenbetrag (z. B. 12.63) in der Ferienentschädigung? Hat Coop für einen unbezahlten Tag Lohn abgezogen? Und wird eine Nacht-Zeitgutschrift von genau einer halben Minute (z. B. Schichtende 23:05) auf- oder abgerundet?
4. **Zurück-Taste und Lohnwechsel** (FM-27Q1-006, FM-27Q1-043) Soll die Zurück-Taste nach einem Monat, den du in «Jahr» geöffnet hast, wieder zu «Jahr» führen? Und reicht es, dass Lohnparameter fürs ganze Jahr gelten, oder braucht ihr «gültig ab Monat» (gross, mit Migration)? *Empfehlung:* Zurück zu «Jahr» ja (klein); Jahresparameter so lassen.
5. **Drei kleine Anzeige-Entscheide** (FM-27Q1-045, FM-27Q1-076, FM-27Q1-084) (a) Differenz in «Abrechnung prüfen» als «Abrechnung − App» lassen und sichtbar beschriften? (b) Heute ohne Eintrag schon am Morgen als «offen» zählen oder erst ab morgen? (c) Prozent «80.00%» lassen oder «80.00 %»? *Empfehlung:* (a) ja, (b) erst ab morgen, (c) so lassen.

## Offene Gerätetests

Für das 15-Minuten-Geräte-Gate (Technik-Playbook). Tests mit Sync nur mit einem Testkonto, nie mit den echten Konten.

| Master-ID | Testschritt | Erwartet |
|---|---|---|
| FM-27Q1-026 | Einstellungen › Daten › Import: gültigen Export-Text einfügen, «Importieren» schnell zweimal antippen. | Die Bestätigung bleibt offen, nichts wird importiert. |
| FM-27Q1-027 | Testkonto: Flugmodus an, eine Schicht eintragen (● sichtbar), abmelden, Flugmodus aus, wieder anmelden. | Die Schicht ist da, auch auf dem zweiten Handy. |
| FM-27Q1-032 | Einstellungen › Lohnparameter: einen Wert ändern, ohne das Feld zu verlassen die Zurück-Taste drücken, wieder zu Einstellungen. | Der neue Wert ist gespeichert. |
| FM-27Q1-047 | Einstellungen › Jahr 2026: «Ferientage pro Jahr» um 1 ändern, Anzeige «Anspruch 2026» ansehen, danach zurückstellen. | «Anspruch 2026» ändert sich mit. |
| FM-27Q1-001 (Zusatz) | Testkonto auf einem frisch installierten Test-Handy: anmelden und sofort Flugmodus an, App schliessen und öffnen, Flugmodus aus. | Die Parameter des Testkontos auf dem Server bleiben unverändert. |

## PR-Pakete (verifizierte P0–P2)

Ein Paket = ein oder mehrere kleine PRs, P0 zuerst. Alle 58 verifizierten P0–P2-Funde sind genau einem Paket zugeordnet. Rechenregeln ändern sich nur mit Beleg (siehe Frage 3).

| Paket | Inhalt (Master-IDs) | Pflicht-Regressionstests |
|---|---|---|
| **1 Daten und Sync** (zuerst, enthält beide P0) | FM-27Q1-001, 002, 005, 017, 019, 025, 029, 030, 031, 068 | `test/sync.test.js` oder neu `test/start.test.js`: kein Schreiben der Grundwerte, solange nur der Zwischenspeicher antwortet (Hülle in `src/firebase.js` gibt `fromCache` weiter); Eingabe vor der Verbindung wird nachgeschickt; `test/sicherung.test.js`: Sicherung vor Import bleibt nach Parameteränderung; Formprüfung beim Import und `hhmm` mit Zahl statt Text; «Parameter zurücksetzen» lässt Folgejahre gleich. FM-27Q1-031 erst nach Gerätetest FM-27Q1-027; FM-27Q1-005 und 017 nach Frage 2. |
| **2 Zahlen** | FM-27Q1-003, 011, 012, 013, 014, 015, 016, 034, 036, 037, 039, 040, 041, 044, 046, 048 | `test/rechnen.test.js`: Gutschrift pro Tag nur noch in `src/rechnen.js` (Unbezahlt = 0, Feiertag mit Schicht, Monat vor Erfassungsbeginn = 0); Wochensumme = Summe der gerundeten Tage; `vollstaendig` mit Feiertag ohne Eintrag; Halbwerte (8.075, 23:05, 23:25); Vorzeichen bei 0; Quellensteuer über 10'000; Monatslohn nach Pensum-Änderung im Vorjahr. FM-27Q1-012 und 036 erst nach Frage 3, FM-27Q1-014 und 039 nach Frage 1. Prüfung «Update über Vorgängerversion»: alle Monate und Zeitkonto unverändert, ausser den belegten Korrekturen. |
| **3 Verdrahtung und Eingabe** | FM-27Q1-007, 008, 009, 010, 018, 024, 028, 033, 035 | Neu `test/zeit.test.js` für `parseZeit`/`autoFormat` («1», «143», «14:3»), dafür die zwei Funktionen in eine eigene Datei; `test/zurueck.test.js` erweitern, falls Frage 4 «ja» ergibt (FM-27Q1-006). Doppeltipp, Wischen im Fenster und Tabwechsel per Gerätetest. |
| **4 Wording** | FM-27Q1-004, 020, 021, 022, 049, 050, 051, 052, 053, 054, 055, 056, 057, 058, 059, 060, 061, 062, 063, 064, 065, 066, 067 | Keine Rechenänderung; Prüfung per Screenshot mit erfundenen Daten. FM-27Q1-058 und 060 nach Frage 3. Die verifizierten P3-Texte FM-27Q1-078 bis 083 können mitlaufen. |

Verifizierte P3 ohne Paket (bleiben im Backlog): FM-27Q1-069, 071, 072, 073, 075, 077 sowie 078 bis 083, falls sie nicht mit Paket 4 kommen.

### Wo die zwei Berichte beim Text verschiedene Vorschläge machen

| Master-ID | Claude | Gemini | Empfehlung |
|---|---|---|---|
| FM-27Q1-021 | «1 Fehler» | «1 unvollständig» / «1 Ende fehlt» | «1 Fehler» (passt auch zu «Endzeit zu früh») |
| FM-27Q1-060 | Wort der Abrechnung (Frage 3) | «Ferienentschädigung» | Wort der Abrechnung |
| FM-27Q1-061 | «Krank» überall | «Krankheit» überall | «Krank» (Knopfbreite) |
| FM-27Q1-062 | «Nächste Schichten», Pille «Schicht», «Tag leeren» | «Nächste Schichten», «+ Schicht», «Tag leeren» | wie Claude, ohne «+» |
| FM-27Q1-082 | Punkt statt Strich | einheitlich «–» | Punkt («Import erfolgreich. Stand vom … gesichert.») |
