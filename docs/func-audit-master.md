# Funktions-Audit Pesito – Master (2027-q1)

Playbook: `docs/vorlagen/functional-audit-playbook.md` (v4.1), Pass 5. Branch `audit/func-2027-q1`. Grundlage: `docs/func-audit-claude.md` (FC-001 bis FC-081) und `docs/func-audit-gemini.md` (FG-001 bis FG-038, unverändert übernommen am 30.12.2026). Kein App-Code geändert. Alle Beträge und Stunden in diesem Bericht sind erfunden.

Stand: **Pass 5A erledigt** (zusammengeführt, noch keine Urteile).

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
| FM-27Q1-001 | FC-001 | P0 | Sync / Daten | Start nach Neuinstallation; `src/main.js` `startSync`, `src/firebase.js` `wrap` | Meldet der erste Empfang «kein Parameter-Dokument» (z. B. offline aus dem leeren Zwischenspeicher), schreibt die App ihre leeren Grundwerte auf den Server und überschreibt die echten Parameter beider Handys, ohne vorher zu sichern. | Nur schreiben, wenn der Server selbst bestätigt, dass das Dokument fehlt; sonst auf den nächsten Empfang warten. Gerätetest nur mit Testkonto. | Klein | offen (5B) |
| FM-27Q1-002 | FC-002 | P0 | Sync / Daten | Monat, kurz nach dem Öffnen; `src/main.js` `saveTag`, `push`, `startSync` | Eine Schicht oder Änderung in den ersten Momenten nach dem Start (vor der Rückmeldung der Anmeldung) wird nur lokal gespeichert und vom ersten Empfang wieder überschrieben; sie verschwindet. | Änderungen vor der Verbindung werden nachgeschickt, sobald die Verbindung steht, oder die Eingabe ist so lange gesperrt. | Mittel | offen (5B) |
| FM-27Q1-003 | FC-037 / FG-017 | P0 (P0/P1) | Zahlen / Semantik | Monat, Tageszeile «Unbezahlt»; `src/main.js` `tagZustand` (bekannt: D1, alt P0) | Zeile zeigt das Tagessoll, Woche und Monat zählen 0. Von P0 auf P1, weil Saldo und Lohn stimmen. | Zeile ohne Stunden wie «Frei»; mit Test. | Klein | offen (5B) |
| FM-27Q1-004 | FC-068 / FG-025 | P0 (P0/P1) | Wording / destruktiv | Einstellungen › Jahr leeren; `src/main.js` `#rst` (bekannt: C1, alt P0) | Text nennt nur «Einträge», gelöscht werden auch Abrechnungswerte. Von P0 auf P1, weil vorher gesichert wird (Grenze siehe FC-005). | Text nennt Schichten, Absenzen und Abrechnungswerte. | Klein | offen (5B) |
| FM-27Q1-005 | FC-005 | P1 | Daten / Fehler-Korrektur | Einstellungen › Sicherung; `src/sicherung.js` `parameterSicherungFaellig` | Die einzige Sicherung vor Import, «Jahr leeren» oder Zurückholen wird schon von der nächsten Parameteränderung (auch vom anderen Handy) ersetzt; der Fehler lässt sich dann nicht mehr rückgängig machen. | Eine Sicherung vor einer grossen Aktion bleibt erhalten, bis bewusst eine neue grosse Aktion kommt; Entscheid zusammen mit Backlog Nr. 9 (Challenge-Frage 2). | Mittel | offen (5B) |
| FM-27Q1-006 | FC-009 / FG-006 | P1 | Verdrahtung / Navigation | Zurück-Taste nach Monat aus «Jahr»; `src/zurueck.js` `zurueckZiel` (bekannt: A1) | Zurück schliesst die App, statt zu «Jahr» zurückzukehren. | Zurück führt zu «Jahr», wenn man von dort kam. | Klein | offen (5B) |
| FM-27Q1-007 | FC-010 / FG-011 | P1 | Verdrahtung / Doppeltipp | Monat, Tageszeile; `src/main.js` `tagKlick`, `tagZeichnen` (bekannt: D17) | Doppeltipp auf «Frei» oder die Pille öffnet zusätzlich die Tagesauswahl. | Zweiten Tipp kurz danach auf derselben Zeile ignorieren. | Klein | offen (5B) |
| FM-27Q1-008 | FC-011 / FG-007 | P1 | Verdrahtung / Fehler-Korrektur | Tagesauswahl › Andere Zeit; `src/main.js` `felderVerbinden` (bekannt: D18) | Eine halbe Zeit («1») wird beim Schliessen als 01:00 gespeichert, ohne «Rückgängig». | Halbe Zeit beim Schliessen verwerfen; gespeicherte Zeit mit «Rückgängig». | Klein | offen (5B) |
| FM-27Q1-009 | FC-012 / FG-003 | P1 | Verdrahtung | Monat › Nächste Einsätze; `src/main.js` `renderNaechste` (bekannt: L20) | Zeilen sehen antippbar aus, ein Tipp tut nichts. | Tipp öffnet die Tagesauswahl wie in der Liste. | Klein | offen (5B) |
| FM-27Q1-010 | FC-018 / FG-010 | P1 | Zahlen / Leerzustand | Erster Start; `src/main.js` `kachelNetto` (bekannt: D7) | Ohne geladene Daten «CHF 0.00» und «0.00 h» wie echte Werte. | «–», bis die Parameter geladen sind. | Klein | offen (5B) |
| FM-27Q1-011 | FC-019 / FG-015 | P1 | Zahlen / Verdrahtung | Monat › Abrechnung prüfen im laufenden Monat; `src/main.js` `renderMonat` (bekannt: D2) | Block erscheint ohne Abrechnung; Zeitkonto «App» weicht von der Kachel ab. | Block erst ab dem Vormonat. | Klein | offen (5B) |
| FM-27Q1-012 | FC-022 | P1 | Zahlen / Rundung | Lohnberechnung, Arbeitszeit; `src/rechnen.js` `r5`, `r2`, Nacht-Zeitgutschrift | Beträge genau auf der Mitte runden wegen Gleitkomma oft ab statt auf (z. B. Ansatz 8.075 → 8.07, 5 Min. Nacht → 0 statt 1 Min.). Bisher keine echte Abweichung, weil kein Halbwert getroffen wurde. | Exakt runden (zuerst auf Zehntelrappen, dann auf 5 Rp/Rappen/Minuten), mit Test für die Halbwerte. Nicht P0, weil Coops Rundung bei Halbwerten nur wahrscheinlich ist. | Klein | offen (5B) |
| FM-27Q1-013 | FC-024 | P1 | Zahlen / Periode | Monat-Kachel Zeitsaldo, Jahr; `src/rechnen.js` `vollstaendig` | Ein Feiertag ohne Eintrag macht den Monat nie «vollständig»; Kachel und Jahr rücken nicht auf «Monatsende» vor (betrifft jeden Monat mit Feiertag). | Feiertag ohne Eintrag zählt als erledigt, wie in der Tageszeile. | Klein | offen (5B) |
| FM-27Q1-014 | FC-025 | P1 | Zahlen / seitenübergreifend | Jahr › Kachel Netto; `src/main.js` `renderJahr`, `src/rechnen.js` `zaehltMonat` | «Netto bis Juli» summiert nur Monate mit Einträgen; mit geplanten Ferien fehlen die Monate dazwischen. Die Zahl passt zu keinem Zeitraum. | Entscheid (Challenge-Frage 1): bis heute summieren oder alle Monate bis zum genannten. | Klein | offen (5B) |
| FM-27Q1-015 | FC-027 | P1 | Zahlen / Daten | Lohnparameter über mehrere Jahre; `src/main.js` `renderParam`, `src/rechnen.js` `paramsFuer` | Monatslohn ist gespeichert, nicht abgeleitet; ändert ein früheres Jahr das Pensum, passen Lohn und Soll im späteren Jahr nicht mehr zusammen. | Monatslohn aus den wirksamen Werten des Jahres ableiten; berührt das Datenmodell (Rückfrage vor dem Bau). | Mittel | offen (5B) |
| FM-27Q1-016 | FC-041 | P1 | Listen / Gruppensumme | Monat, Feiertag mit Schicht; `src/main.js` `tagZustand`, `updateMonat` | Zeile zeigt nur die Arbeitsstunden, die Woche zählt das Tagessoll dazu; Zeilen ergeben die Wochensumme nicht. | Zeile und Woche zeigen dieselbe Zahl. | Klein | offen (5B) |
| FM-27Q1-017 | FC-046 | P1 | Daten / Kaskade | Einstellungen › Parameter zurücksetzen; `src/main.js` `renderParam` (`#pres`), `src/rechnen.js` `paramsFuer` | Zurücksetzen eines Jahres ändert still spätere Jahre, die Werte erben (Beispiel: Tagessoll 2027 wird 0.00 h). | Entscheid (Challenge-Frage 3): Folgejahre im Text nennen oder geerbte Werte vorher übertragen. | Mittel | offen (5B) |
| FM-27Q1-018 | FC-048 | P1 | Daten / Eingabe | Tagesauswahl › Andere Zeit; `src/main.js` `parseZeit`, `autoFormat` | Getippt «143» zeigt «14:3», gespeichert wird 01:43. Anzeige und Speicherung widersprechen sich. | Anzeige und Lesart gleich, oder «14:3» als unvollständig ablehnen. | Klein | offen (5B) |
| FM-27Q1-019 | FC-051 / FG-023 | P1 (P1/P3) | Daten / Import / Absturz | Import, Start; `src/main.js` `#imp`, Startablauf, `src/rechnen.js` `hhmm` (bekannt: D12, alt P3) | Ein falsch geformter Tag im Import macht die App bei jedem Start leer, auf beiden Handys, ohne Weg zum Zurückholen in der App. Wirkung wie P0, aber nur mit fremder oder bearbeiteter Datei, darum P1. | Formprüfung vor dem Überschreiben; `hhmm` robust. | Mittel | offen (5B) |
| FM-27Q1-020 | FC-059 | P1 | Wording / destruktiv | Einstellungen › Sicherung zurückholen; `src/main.js` `zurueckholen` | Dialog nennt nicht, dass beide Handys überschrieben werden; normaler statt roter Knopf. | Umfang nennen, roter Knopf wie beim Import. | Klein | offen (5B) |
| FM-27Q1-021 | FC-072 / FG-032 | P1 (P1/P2) | Wording / Terminologie | Monat, Wochenzeile; `src/main.js` `updateMonat` (bekannt: C5, alt P1) | «1 prüfen» gegenüber «Ende fehlt» in der Zeile. Reine Wortwahl, darum P2. | «1 Fehler». | Klein | offen (5B) |
| FM-27Q1-022 | FC-075 / FG-022 | P1 | Semantik / Vorzeichen | Ganze App; `src/main.js` `chf` (bekannt: C8) | Negative Beträge mit Bindestrich statt «−» (Regel `CLAUDE.md`). | Wie `std()`: echtes Minus. | Klein | offen (5B) |
| FM-27Q1-023 | FG-014 | P1 | Sync | Einstellungen › Abmelden (`src/main.js` · `saveTag`/`push`/`stopSync`) | Abmelden innert 600 ms nach einer Eingabe setzt `DB = null`, laufender Timer wirft `TypeError` und Änderung geht verloren. | Laufende Schreib-Timer vor dem Abmelden sofort flushen oder sauber abbrechen/leeren. | Klein | offen (5B) |
| FM-27Q1-024 | FC-003 | P2 | Verdrahtung | Tagesauswahl; `src/main.js` Wischen (`touchend`) | Waagrechtes Wischen im offenen Fenster wechselt dahinter den Monat; die Stunden im Fenster ziehen nicht mehr nach. | Bei offenem Fenster kein Monatswechsel durch Wischen. | Klein | offen (5B) |
| FM-27Q1-025 | FC-004 | P2 | Verdrahtung / Sync | Einstellungen › Daten bei Nur-Lesen; `src/main.js` `applyReadOnly` | Import, «Jahr leeren» und «Parameter zurücksetzen» bleiben bedienbar und melden Erfolg, obwohl nichts beim Server ankommt. | Bei Nur-Lesen alle Knöpfe sperren, die Daten ändern. | Klein | offen (5B) |
| FM-27Q1-026 | FC-006 | P2 | Verdrahtung / Doppeltipp | Import-Dialog; `src/main.js` `renderParam` (`#imp`), `bestaetigen` | Ein Doppeltipp auf «Importieren» trifft wahrscheinlich gleich den roten Knopf der Bestätigung. | Bestätigungsknopf reagiert erst nach kurzer Sperrzeit oder steht an anderer Stelle. | Klein | offen (5B) |
| FM-27Q1-027 | FC-008 | P2 | Sync / Auth | Abmelden; `src/main.js` `initLogin`, `stopSync` | Abmelden warnt nicht, wenn ● noch nicht übertragene Änderungen anzeigt; ob sie verloren gehen, hängt von Firebase ab. | Gerätetest (Flugmodus, Schicht, abmelden, wieder anmelden); falls verloren, im Bestätigungstext nennen. | Klein | offen (5B) |
| FM-27Q1-028 | FC-013 / FG-008 | P2 | Verdrahtung / State-Sync | Kurzmeldung; `src/main.js` `snackbar`, `zeigeTab` (bekannt: A5) | «Rückgängig» bleibt nach dem Tabwechsel bis 6 s sichtbar (wirkt aber richtig). | Kurzmeldung beim Tabwechsel schliessen. | Klein | offen (5B) |
| FM-27Q1-029 | FC-014 / FG-012 | P2 | Sync | Nur-Lesen; `src/main.js` `schreibFehler` (bekannt: D9) | Eine vom Server abgelehnte Änderung bleibt auf dem Handy stehen. | Änderung zurücknehmen und melden. | Klein | offen (5B) |
| FM-27Q1-030 | FC-015 / FG-001 | P2 | Sync / Fehlerzustand | Laden; `src/main.js` `startSync` (bekannt: D8) | Fehler beim Laden von Sicherung und Abrechnung werden verschluckt. | Gleiche Kurzmeldung wie bei Parametern und Zeiterfassung. | Klein | offen (5B) |
| FM-27Q1-031 | FC-016 / FG-013 | P2 | Daten / Auth | Abmelden; `src/main.js` `stopSync` (bekannt: D13) | Lokale Daten bleiben nach dem Abmelden auf dem Handy. | Beim Abmelden lokale Daten leeren (erst nach FC-008 klären). | Klein | offen (5B) |
| FM-27Q1-032 | FC-017 / FG-005 | P2 | Verdrahtung / Daten | Lohnparameter + Zurück-Taste; `src/main.js` `backButton`, `zeigeTab` (bekannt: D19) | Ob ein gerade getippter Parameter beim Zurück gespeichert wird, hängt von der WebView ab. | Gerätetest; falls verloren, Feld vor dem Wechsel verlassen. | Klein | offen (5B) |
| FM-27Q1-033 | FC-020 (Teil Abrechnung) / FG-004 | P2 | Verdrahtung | Monat vor Erfassungsbeginn und historische Monate; `src/main.js` `renderMonat` | Block «Abrechnung prüfen» ist bei `M.leer` (FC-020, FG-004) und bei `M.historisch` (nur FG-004) sichtbar und speichert Werte. | Kein Block in Monaten, die nicht gerechnet werden. | Klein | offen (5B) |
| FM-27Q1-034 | FC-020 (Teil Feiertage) / FG-019 | P2 | Zahlen | Monat vor Erfassungsbeginn; `src/main.js` `updateMonat`, `gutschrift`, `tagZustand` | Feiertage zählen in Tageszeile und Wochensumme mit dem Tagessoll, obwohl Soll und Saldo des Monats 0 sind. | In Monaten vor Erfassungsbeginn keine Gutschrift anzeigen oder summieren. | Klein | offen (5B) |
| FM-27Q1-035 | FC-021 / FG-009 | P2 | State-Sync / Zeit | Jahr, Einstellungen, Monat am neuen Tag; `src/main.js` `visibilitychange` (bekannt: A2) | Nach Neujahr bleiben Jahr, Lohnparameter und (ausser auf «Monat») der Monat-Screen auf dem alten Stand. | Am neuen Tag alle Screens auf heute. | Klein | offen (5B) |
| FM-27Q1-036 | FC-023 | P2 | Zahlen / Kappung | Lohnberechnung; `src/rechnen.js` `steuersatz`, `TARIFE` | Über 10'000.00 Brutto bleibt der Quellensteuersatz still auf der letzten Stufe. | Tabelle über den höchsten möglichen Monat (November) erweitern. Wird P0, falls ein Monat über 10'000.00 kommt (Yannic prüft). | Klein | offen (5B) |
| FM-27Q1-037 | FC-026 | P2 | Zahlen / Vorzeichen | Kachel Zeitsaldo, Arbeitszeit, Jahr; `src/main.js` `sgn` | Saldo genau 0 zeigt je nach Rechenrauschen «+0.00 h» oder «−0.00 h». | Zuerst runden, dann Vorzeichen; 0.00 ohne Vorzeichen. | Klein | offen (5B) |
| FM-27Q1-038 | FC-028 | P2 | Zahlen / Regel | Arbeitszeit an Sonn-/Feiertagen; `src/rechnen.js` `tagDaten` | Nacht-Zeitgutschrift an Sonn- und Feiertagen 0, weil dort nur der Geldzuschlag gilt. | Mit dem nächsten Monatsjournal prüfen (zusammen mit Backlog R3); erst mit Beleg ändern. | Klein | offen (5B) |
| FM-27Q1-039 | FC-029 | P2 | Zahlen / Plan vs. Ist | Jahr › Ferien; `src/rechnen.js` `jahresDaten`, `src/main.js` `ferienHtml` | «Bezogen» zählt auch künftige, nur eingetragene Ferien. | Entscheid (Challenge-Frage 1): getrennt zeigen oder Wort anpassen. | Klein | offen (5B) |
| FM-27Q1-040 | FC-032 | P2 | Zahlen / doppelte Logik | Tageszeile, Woche; `src/main.js` `gutschrift`, `tagZustand` | Die Gutschrift pro Tag ist zweimal programmiert und läuft schon auseinander (Ursache von FC-020, FC-037, FC-041). | Gutschrift nur in `src/rechnen.js` rechnen, mit Test. | Mittel | offen (5B) |
| FM-27Q1-041 | FC-038 / FG-016 | P2 | Zahlen / Rundung | Monat, Wochensumme; `src/main.js` `updateMonat` (bekannt: D4) | Woche summiert ungerundet (3 × 7.33 = 22.00). | Woche aus gerundeten Tageswerten. | Klein | offen (5B) |
| FM-27Q1-042 | FC-039 / FG-018 | P2 | Zahlen / Plan vs. Ist | Kachel Zeitsaldo künftiger Monat; `src/rechnen.js` `saldoKachel` (bekannt: D5) | Eine geplante Schicht ergibt ein stark negatives «Plan». | Plan nur bis zum letzten eingetragenen Tag oder «–». | Mittel | offen (5B) |
| FM-27Q1-043 | FC-040 / FG-020 | P2 (P2/P3) | Zahlen / Periode | Lohnparameter; `src/rechnen.js` `paramsFuer` (bekannt: D3, alt P2) | Parameter gelten fürs ganze Jahr, auch rückwirkend. Bewusste Abwägung, darum P3. | Entscheid D3/I1 bleibt offen; neue Funktion nur auf Wunsch. | Gross | offen (5B) |
| FM-27Q1-044 | FC-042 | P2 | Semantik / Vorzeichen | Lohnberechnung, Hochrechnung; `src/main.js` `updateMonat`, `renderJahr` | Abzug 0 erscheint als «−0.00» (z. B. Pensionskasse unter der Schwelle). | 0.00 ohne Minus oder Zeile weglassen. | Klein | offen (5B) |
| FM-27Q1-045 | FC-043 | P2 | Semantik / Vorzeichen | Abrechnung prüfen; `src/main.js` `abgleich` | Differenz = Abrechnung − App, Richtung nirgends sichtbar. | Entscheid (Challenge-Frage 5): Spaltenkopf zeigen oder Richtung umdrehen. | Klein | offen (5B) |
| FM-27Q1-046 | FC-045 | P2 | Daten / Kaskade | Abrechnung prüfen, «Jahr leeren»; `src/main.js` `renderMonat`, `renderParam` (`#rst`) | Abs.Entsch. Ferien liegt in den Parametern; «Jahr leeren» lässt ihn stehen, Brutto enthält ihn weiter. | «Jahr leeren» entfernt ihn auch (oder der Text sagt, dass er bleibt). | Klein | offen (5B) |
| FM-27Q1-047 | FC-047 | P2 | Daten / Eingabe | Lohnparameter › Ferien; `src/main.js` `renderParam`, `ferienHtml` | In einem Jahr mit abweichendem Anspruch wirkt «Ferientage pro Jahr» nicht, wird aber als gültig gespeichert. | Feld zeigt und ändert den Anspruch des Jahres, oder ist gesperrt. | Klein | offen (5B) |
| FM-27Q1-048 | FC-049 | P2 | Daten / Eingabe | Lohnparameter; `src/parameter.js` `leseParameter` | Keine Obergrenzen (z. B. Pause 8 h, Wochenstunden 4625, Pensum 0.8 statt 80). | Einfache Grenzen je Feld. | Klein | offen (5B) |
| FM-27Q1-049 | FC-050 / FG-026 | P2 | Daten / Import | Import-Dialog; `src/main.js` `#imp` (bekannt: D11) | Datei ohne Tage meldet «Neu: 0 Tageseinträge», die Tage bleiben aber. | «Tage bleiben unverändert.» | Klein | offen (5B) |
| FM-27Q1-050 | FC-053 | P2 | Wording / Zeitraum | Monat › Kachel Zeitsaldo; `src/main.js` `kachelSaldo` | Unter «Zeitsaldo» steht einmal der Saldo bis heute, einmal der ganze Monat, ohne Unterschied. | Zeitraum erkennbar ohne neue Zeile (Challenge-Frage 1, wegen T4). | Klein | offen (5B) |
| FM-27Q1-051 | FC-054 | P2 | Wording / Plan vs. Ist | Monat › Arbeitszeit in Plan-Monaten; `src/main.js` `zeitKarte` | Karte nennt Planwerte «Zeitsaldo Monat» und «Zeitkonto». | «Zeitsaldo Plan», «Zeitkonto Plan». | Klein | offen (5B) |
| FM-27Q1-052 | FC-056 | P2 | Wording / Bedeutung | Jahr › Hochrechnung; `src/main.js` `renderJahr` | «davon Zuschläge» enthält nur erfasste Zuschläge. | «davon Zuschläge (erfasst)». | Klein | offen (5B) |
| FM-27Q1-053 | FC-058 | P2 | Wording / Fehlertext | Kurzmeldung Nur-Lesen; `src/main.js` `applyReadOnly` | «Nur Lesezugriff» sagt nicht, dass die letzte Änderung nicht gespeichert wurde. | Siehe Pflicht-Output 4. | Klein | offen (5B) |
| FM-27Q1-054 | FC-060 | P2 | Wording / Terminologie | Sicherung; `src/main.js` `zurueckholen`, `#bkr` | «zurückholen» und «wiederherstellen» gemischt. | Überall «zurückholen». | Klein | offen (5B) |
| FM-27Q1-055 | FC-061 | P2 | Wording / Terminologie | Tipp auf ●; `src/main.js` `SYNCTEXT` | «lokal gesichert» klingt nach Sicherung. | «Noch nicht übertragen, auf diesem Handy gespeichert.» | Klein | offen (5B) |
| FM-27Q1-056 | FC-063 | P2 | Wording / Terminologie | Lohnparameter; `src/main.js` `renderParam` | «Teilzeitfaktor» im Block «Lohn und Pensum». | «Pensum». | Klein | offen (5B) |
| FM-27Q1-057 | FC-064 | P2 | Wording / Terminologie | Lohnparameter; `src/main.js` `renderParam` | «Monat 13. Lohn» gegenüber «13. Monatslohn». | «13. Monatslohn im Monat». | Klein | offen (5B) |
| FM-27Q1-058 | FC-065 | P2 | Wording / Terminologie | Parameter, Lohnberechnung, Abgleich; `src/main.js` | Sonn- und Feiertagszuschlag heisst meist nur «Sonntag». | Entscheid (Challenge-Frage 4): Wort der Abrechnung. | Klein | offen (5B) |
| FM-27Q1-059 | FC-066 | P2 | Wording / Einheit | Lohnparameter › PK; `src/main.js` `renderParam` | «Eintrittsschwelle» ohne Hinweis auf Jahreslohn. | «Eintrittsschwelle (Jahreslohn)». | Klein | offen (5B) |
| FM-27Q1-060 | FC-069 / FG-029 | P2 | Wording / Terminologie | Abgleich, Lohnberechnung; `src/main.js` (bekannt: C2) | «Abs.Entsch. Ferien» in drei Schreibweisen. | Eine Schreibweise (Challenge-Frage 4). | Klein | offen (5B) |
| FM-27Q1-061 | FC-070 / FG-030 | P2 | Wording / Terminologie | Tagesauswahl, Tageszeile; `src/main.js` `ARTNAME` (bekannt: C3) | Knopf «Krank», Zeile «Krankheit». | «Krank» in Zeile und Kurzmeldung. | Klein | offen (5B) |
| FM-27Q1-062 | FC-071 / FG-031 | P2 | Wording / Terminologie | Monat; `src/main.js` `tagZeichnen`, `renderNaechste` (bekannt: C4) | «Schicht», «Einsatz», «Eintrag» gemischt; Pille «Eintragen» trägt nichts ein. | «Nächste Schichten», Pille «Schicht», «Tag leeren». | Klein | offen (5B) |
| FM-27Q1-063 | FC-073 / FG-035 | P2 | Wording / Datum | Kachel Netto; `src/main.js` `kachelNetto` (bekannt: C6) | «25.: … · 10.: …» ohne Monat. | «25.12. … · 10.1. …». | Klein | offen (5B) |
| FM-27Q1-064 | FC-074 / FG-036 | P2 | Wording / Datum | Ganze App; `src/main.js` (bekannt: C7) | Datumsformate gemischt («5.01.», «05.01.2027»). | «5.1.» bzw. «5.1.2027, 14:05». | Klein | offen (5B) |
| FM-27Q1-065 | FC-078 / FG-033 | P2 | Wording / Fehlertext | Anmeldung; `src/main.js` `initLogin` (bekannt: C11) | Jeder Fehler = «E-Mail oder Passwort stimmt nicht», auch bei zu vielen Versuchen. | Eigener Text für zu viele Versuche. | Klein | offen (5B) |
| FM-27Q1-066 | FC-079 / FG-027 | P2 | Wording / destruktiv | Parameter zurücksetzen; `src/main.js` `#pres` (bekannt: C12) | «Werte des Vorjahres» auch im ersten Jahr; Folgejahre nicht erwähnt. | Erstes Jahr «Grundwerte»; Folgejahre je nach FC-046. | Klein | offen (5B) |
| FM-27Q1-067 | FC-080 / FG-028 | P2 | Wording / Regel | Lohnparameter › Zuschläge; `src/main.js`, `src/rechnen.js` `splitStunden` (bekannt: C13) | «Abend 20–23 Uhr», gilt aber nur bei Ende nach 21:30. | «Abend 20–23 Uhr (Ende nach 21:30)». | Klein | offen (5B) |
| FM-27Q1-068 | FG-002 | P2 | Sync | Sync / Sicherung (`src/main.js` · `sichern`/`startSync`) | Schreibfehler bei `sicherung/auto` und Erst-Init `settings/main` umgehen `SYNC.verfolge` und `schreibFehler`. | Über `SYNC.verfolge` und `schreibFehler` führen, damit `●` und Fehler sichtbar werden. | Klein | offen (5B) |
| FM-27Q1-069 | FC-007 | P3 | Verdrahtung / Zeit | Monat über Mitternacht offen; `src/main.js` `visibilitychange` | «heute», offene Wochen und «bis heute» bleiben beim alten Tag, bis man etwas ändert. | Beim Datumswechsel im Vordergrund neu aufbauen. | Klein | offen (5B) |
| FM-27Q1-070 | FC-030 | P3 | Zahlen / Teilbeträge | Lohnberechnung; `src/rechnen.js` `monatsDaten` | Mit einem Abs.Entsch.-Betrag, der kein Vielfaches von 5 Rp ist, ergeben die Zeilen nicht den Bruttolohn. | Erst mit einer echten Abrechnung entscheiden (Rechenregel). | Klein | offen (5B) |
| FM-27Q1-071 | FC-031 | P3 | Zahlen / doppelte Logik | Tagesfenster; `src/rechnen.js` `tagDaten`, `src/main.js` `auswahlNachfuehren` | Zuschlag pro Tag ungerundet, Monat gerundet; Summe der Tage weicht um Rappen ab. | Als Richtwert hinnehmen oder gleich runden. | Klein | offen (5B) |
| FM-27Q1-072 | FC-033 | P3 | Zahlen / doppelte Logik | Jahr, Einstellungen; `src/main.js` `ferienHtml`, `renderParam` | Ferienanspruch zweimal gerechnet (heute gleich). | Eine Funktion `ferienAnspruch(jahr)`. | Klein | offen (5B) |
| FM-27Q1-073 | FC-034 | P3 | Zahlen / Invariante | Lohnparameter; `src/rechnen.js` `monatsDaten`, `jahreslohn` | «Lohnzahlungen 12» und 13. Monatslohn widersprechen sich ohne Folge bei Coop. | Feld klar benennen oder koppeln. | Klein | offen (5B) |
| FM-27Q1-074 | FC-035 | P3 | Zahlen / Regel | Monat mit «Unbezahlt»; `src/rechnen.js` `monatsDaten` | «Unbezahlt» senkt nur das Soll, der Lohn bleibt voll. | Mit Abrechnung klären (Challenge-Frage 4); erst mit Beleg ändern. | Klein | offen (5B) |
| FM-27Q1-075 | FC-036 | P3 | Zahlen / Kappung | Historische Monate, Hochrechnung; `src/rechnen.js` `monatsDaten` | Sozialabzüge = Rest, still auf 0 gedeckelt; mögliche PK darin. | Zeile «Übrige Abzüge», negativen Rest sichtbar machen. | Klein | offen (5B) |
| FM-27Q1-076 | FC-044 | P3 | Listen / Zähler | Monat, Wochenzeile; `src/main.js` `tagZustand` | Heute ohne Eintrag zählt schon am Morgen als «offen». | Entscheid (Challenge-Frage 5). | Klein | offen (5B) |
| FM-27Q1-077 | FC-052 / FG-024 | P3 | Daten / Import | Start, Import; `src/main.js` `pruneAlt` (bekannt: D10) | Alte Tage vor `datenAb` kommen über Import oder Firestore zurück, ohne Folgen für Zahlen. | So lassen oder auch in Firebase bereinigen. | Klein | offen (5B) |
| FM-27Q1-078 | FC-055 | P3 | Wording | Monat › Arbeitszeit; `src/main.js` `zeitKarte` | Herleitung Feiertage als nackte Zahl. | «2 × 7.40 h». | Klein | offen (5B) |
| FM-27Q1-079 | FC-057 | P3 | Wording / Fehlertext | Anmeldung; `src/main.js` `initLogin` | «Für die erste Anmeldung braucht es Internet», gilt für jede. | «Für die Anmeldung braucht es Internet.» | Klein | offen (5B) |
| FM-27Q1-080 | FC-062 | P3 | Wording / Plural | Import-Dialog; `src/main.js` `#imp` | «1 Tageseinträge». | «1 Tageseintrag». | Klein | offen (5B) |
| FM-27Q1-081 | FC-067 | P3 | Wording / Lokalisierung | `index.html` | `lang="de"` statt de-CH. | `lang="de-CH"`. | Klein | offen (5B) |
| FM-27Q1-082 | FC-076 / FG-037 | P3 | Wording / Satzzeichen | Meldungen; `src/main.js` (bekannt: C9) | «—» und «–» gemischt. | Punkt statt Strich. | Klein | offen (5B) |
| FM-27Q1-083 | FC-077 / FG-034 | P3 | Wording / Fehlertext | Import-Meldung; `src/main.js` `#imp` (bekannt: C10) | «kein gültiges JSON». | «Der Text ist keine Pesito-Sicherung.» | Klein | offen (5B) |
| FM-27Q1-084 | FC-081 / FG-038 | P3 | Wording / Format | Prozente; `src/main.js` `pct` (bekannt: C14) | «80.00%» ohne Abstand. | Entscheid (Challenge-Frage 5). | Klein | offen (5B) |
| FM-27Q1-085 | FG-021 | P3 | Zahlen | Rechenkern (`src/rechnen.js` · `splitStunden`) | Pause 0.50 h wird pauschal auch bei kurzen Schichten voll abgezogen (bekannt: D15). | Anhand eines echten Coop-Monatsjournals mit kurzer Schicht prüfen, erst dann ändern. | Klein | offen (5B) |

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
