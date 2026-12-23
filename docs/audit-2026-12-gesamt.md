# Gesamtaudit Payday (Dezember 2026)

Auftrag vom 23.12.2026 (`[AUDIT]`): kompromissloses Gesamtaudit über fünf Ebenen (Produkt, UX, UI, Zustände/Risiko, Erweiterungen). Kein App-Code.
Dateiname: `docs/audit-2026-12.md` ist durch das erste Audit (PR 1) belegt, darum `audit-2026-12-gesamt.md`.
Geprüfter Stand: `main` nach PR 36 (`4b99719`). Grundlage: `docs/vorlagen/ux-audit.md`, `docs/ui-standards.md`, `docs/entscheidungen.md`, frühere Audits (`audit-2026-12.md`, `audit-design-2026-12.md`, `audit-2026-12-final.md`, Feature-Audit aus PR 37, nicht gemergt).

**Markierungen**
- **[Belegt]** = im Code gelesen, mit einem Test ausprobiert oder auf einem Screenshot sichtbar.
- **[Bewertung]** = meine Einschätzung.
- `[ASSUMPTION]` = Annahme, nicht geprüft.
- `[VERIFY IN CODE]` / `[VERIFY]` = muss im Code nachgeschaut bzw. mit echten Daten, Abrechnung oder Yannic bestätigt werden.

**Wie geprüft**
- Gesamter Code in `src/`, `index.html`, `firebase/firestore.rules`, `android/app/build.gradle`, `AndroidManifest.xml`, `.github/workflows/build.yml`. Tests: 75 von 75 grün (23.12.2026).
- Testbuild mit erfundenen Daten: `src/firebase.js` per Vite-Alias durch eine Attrappe ersetzt. 360 × 780 px hell, 780 × 360 px quer, Login, Einstellungen, Januar 2027. **Alle Beträge in diesem Dokument sind erfunden.**
- Automatisch gemessen: Touch-Targets im Monat (keines unter 44 px), Rechenzeit (Abschnitt 5, G18).

**Einordnung je Befund:** Behalten / Vereinfachen / Verschieben / Entfernen, dazu Priorität Critical / High / Medium / Low.

---

## 1. Zusammenfassung (die 10 wichtigsten Befunde)

| # | Befund | Ebene | Einordnung | Prio |
|---|---|---|---|---|
| G1 | Ein geleertes Lohnparameter-Feld speichert **0** und setzt Netto für das ganze Jahr auf CHF 0.00, auf beiden Handys | Risiko | Vereinfachen (Eingabe absichern) | **High** |
| G2 | Import und «Jahr leeren» schreiben die Abrechnungswerte nicht nach Firebase; «Sicherung zurückholen» löscht neuere Abrechnungswerte nicht. Nach einem Neustart stimmen die Daten nicht mehr mit dem gewählten Stand überein | Risiko | Vereinfachen (Fehler beheben) | **High** |
| G3 | Es gibt genau **eine** Sicherung. Jede Parameteränderung überschreibt nach 10 Minuten die Sicherung «vor dem Import». Ausserhalb von Firebase gibt es nur den manuellen Export | Risiko | Vereinfachen (mehrere Sicherungen) | **High** |
| G4 | Jeder freie Tag (auch Sa/So) gilt als «offen», bis er einzeln auf «Frei» gestellt wird: rund 8–12 Tage × 2 Taps pro Monat | UX | Vereinfachen | **High** |
| G5 | Karte «Arbeitszeit» im laufenden Monat: Soll und Ist für den ganzen Monat, Saldo nur bis heute. Die Zahlen gehen nicht auf | Produkt/UI | Vereinfachen | Medium |
| G6 | Künftiger Monat: Kachel zeigt «–», die Karte darunter −140.22 h Saldo und ein negatives Zeitkonto | Zustände | Vereinfachen | Medium |
| G9 | Screen «Jahr» zeigt Netto, Zeitkonto und Brutto doppelt; die «Hochrechnung» ist keine Prognose (künftige Monate ohne Zuschläge) | Produkt | Entfernen (Hochrechnung) | Medium |
| G10 | «Abmelden» ohne Rückfrage; offline ist danach keine Anmeldung möglich | Risiko | Vereinfachen | Medium |
| G11 | «Jahr leeren» ist ein gefährlicher Knopf ohne Alltagsnutzen (und hat Fehler G2) | Produkt | Entfernen | Medium |
| G22 | Genau die fehlerhaften Teile (Import, Zurückholen, Parameterfelder, Abgleich) haben keine Tests | Risiko | Vereinfachen (Tests ergänzen) | Medium |

**Gesamturteil [Bewertung]:** Die Oberfläche ist aufgeräumt, die Rechenlogik gut abgesichert (Tests, Vergleich mit Abrechnungen). Die Schwachstelle liegt nicht mehr im Design, sondern **im Umgang mit Daten ausserhalb des Normalfalls**: Leerfelder, Import, Wiederherstellen, Sicherungen. Dort gibt es drei echte Fehler (G1, G2, G3), die genau dann zuschlagen, wenn man sich auf die Sicherheitsnetze verlassen will. Im Alltag kostet das Markieren freier Tage (G4) am meisten Taps. Mehrere Anzeigen widersprechen sich in Randfällen (G5, G6, G9).

---

## 2. Bewertung je Screen, Dialog und Flow

### 2.1 Anmeldung (Login)
- **[Belegt]** E-Mail, Passwort, Knopf, Fehlertext unterscheidet «keine Verbindung» und «falsches Passwort». Felder 48 px, Autovervollständigen aktiv.
- **[Bewertung]** Für zwei Konten genau richtig. «Passwort vergessen» und «Passwort zeigen» fehlen, sind bei zwei bekannten Personen aber kein Bedarf (Zurücksetzen geht über die Firebase-Konsole).
- **Einordnung:** Behalten. Low.

### 2.2 Monat: Kacheln Netto und Zeitsaldo
- **[Belegt]** Netto mit «25.: … · 10.: …», Zeitsaldo mit «bis heute» / «Monatsende» / «Plan». `tnum`, `CHF` klein vorangestellt, echtes Minus.
- **[Bewertung]** Die zwei wichtigsten Zahlen, gut platziert. Die Unterzeile «10.: 21.85» ist für Laien kryptisch, aber gelernt.
- **Einordnung:** Behalten.

### 2.3 Monat: «Nächste Einsätze»
- **[Belegt]** `renderNaechste()` rechnet immer ab heute, egal welcher Monat angezeigt ist; ausgeblendet nur bei leerem/historischem Monat oder wenn die nächste Schicht in einer offenen Woche steht. Tage im nächsten Jahr werden übersprungen (`d.getFullYear() !== ANSICHT.jahr`).
- **Befund G7 (Medium):** Blättert man in einen vergangenen Monat, steht oben eine Karte mit Schichten aus einem anderen Monat. Ende Dezember fehlen Schichten vom Januar.
- **Lösung:** Karte nur im laufenden Monat zeigen; Jahresgrenze nicht abschneiden.
- **Einordnung:** Vereinfachen.

### 2.4 Monat: Zeiterfassung (Wochen und Tageszeile)
- **[Belegt]** Wochen als aufklappbare Blöcke, nur die aktuelle offen. Tageszeile: Beginn, Ende, Art, rechts Ergebnis oder ↧-Vorschlag. Alle Bedienelemente ≥ 48 px. Fokus springt von Beginn zu Ende, danach schliesst die Tastatur. Unplausible Zeiten werden rot «Prüfen».
- **Tap-Budget [Belegt]:** Schicht der laufenden Woche: 1 Tap + 4 Ziffern + 4 Ziffern. Mit ↧: 1 Tap. Vergangene Woche: +1 Tap zum Aufklappen. Art ändern: 2 Taps (native Auswahl).
- **Befund G4 (High):** `vollstaendig()` und die Zählung «offen» verlangen für **jeden** Tag einen Eintrag. Ein leerer Samstag oder Sonntag in der Vergangenheit ist orange «offen» (Screenshot: «3 offen», davon 2 freie Wochenendtage). Um auf «31 von 31» zu kommen, muss jeder freie Tag einzeln auf «Frei» gestellt werden. Bei 2–3 freien Tagen pro Woche sind das rund 20 Taps pro Monat, nur um eine Warnung zum Schweigen zu bringen. Wer es nicht macht, gewöhnt sich an «offen» und übersieht dann eine wirklich vergessene Schicht.
- **Zusatz:** `vollstaendig()` steuert auch, ob die Kachel «Monatsende» statt «bis heute» zeigt und wie weit das Zeitkonto im Screen «Jahr» reicht. Das Markieren hat also Folgen über die Warnung hinaus.
- **Lösung:** siehe Feature F1 (Woche mit einem Tap abschliessen) bzw. Entscheidungsfrage 2.
- **Befund G23 (Medium, `[VERIFY]`):** Schichten über Mitternacht (z. B. 22:00–06:00) lassen sich nicht erfassen; sie werden als «Endzeit zu früh» markiert. In der Projektnotiz stehen Nachtstunden auf einer echten Abrechnung. Ob das von Schichten über Mitternacht kommt oder von Schichten bis 23:30, ist offen.
- **Behalten:** Wochenblöcke, ↧, Auto-Fokus, Fehlerzeilen. Das ist der stärkste Teil der App.

### 2.5 Monat: Lohnberechnung
- **[Belegt]** Monatslohn, Zuschläge mit Herleitung («15.00 h × 4.72»), Brutto, Abzüge mit «−», Netto, Vorauszahlung/Restzahlung.
- **[Bewertung]** Vollständig und nachvollziehbar. Vorauszahlung/Restzahlung steht doppelt (Kachel-Unterzeile und Karte); das ist vertretbar, weil die Karte die Herleitung ist.
- **Einordnung:** Behalten.

### 2.6 Monat: Arbeitszeit
- **Befund G5 (Medium) [Belegt, Screenshot `monat-voll.png`]:** Im laufenden Monat zeigt die Karte Sollstunden und Ist-Stunden des **ganzen** Monats, darunter aber «Zeitsaldo bis heute». Beispiel (erfunden): 136.00 + 14.76 + 0.15 − 169.74 = −18.83, angezeigt wird −6.31. Wer nachrechnet, findet einen Fehler, wo keiner ist. Ursache: `zeitRows()` ersetzt nur die Saldozeilen, nicht Soll und Ist.
- **Lösung:** Im laufenden Monat auch Soll und Ist «bis heute» zeigen (`monatsDaten(…, bisIso)` gibt es schon), oder die Zeilen beschriften.
- **Befund (Low):** Bei «Feiertage» steht die Anzahl (z. B. «2») ohne Beschriftung in der mittleren Spalte.
- **Einordnung:** Vereinfachen.

### 2.7 Monat: Abrechnung prüfen
- **[Belegt]** Zugeklappt, ausser es gibt eine Abweichung. Tabelle Posten | App | Abrechnung | Status. ✓ grün oder Differenz rot mit Vorzeichen. «12.60-» wird verstanden.
- **Befund G13 (Low):** Die erste Zeile «Abs.Entsch. Ferien / Feiertage» ist kein Abgleich, sondern eine **Eingabe**, die das Brutto verändert (Spalte App «–», Status leer). Sie wird in `settings/main` gespeichert, die anderen Werte in `abrechnung/JJJJ-MM`. Eine rechnende Eingabe in einem Block namens «prüfen», der meist zu ist, ist schwer zu finden.
- **Befund G14 (Low) [Belegt, Screenshot `abr.png`]:** Bei 360 px trennt die Tabelle mitten im Wort: «Abendstun-den», «Nachtstun-den», «Vorauszah-lung».
- **Einordnung:** Behalten; G14 im nächsten Feinschliff (kürzere Bezeichnungen, kein Trennen).

### 2.8 Monat: Künftiger und leerer Monat
- **Befund G6 (Medium) [Belegt, Screenshot `januar27.png`]:** Januar 2027 ohne Einträge: Kachel Zeitsaldo «–», Karte Arbeitszeit «Zeitsaldo Monat −140.22» und «Zeitkonto −82.58», in «Abrechnung prüfen» ebenfalls −82.58. Die Kachel ist richtig, die Karte widerspricht ihr.
- **Lösung:** Karte Arbeitszeit folgt der Logik von `saldoKachel()`: künftig ohne Einträge «–».
- **[Belegt]** Für Monate vor Anstellungsbeginn steht ein Hinweistext; Felder sind gesperrt. Gut.

### 2.9 Kopfzeile, Navigation, Wischen
- **[Belegt]** ‹ Monat Jahr › oben, Wischen links/rechts, Navigationsleiste unten mit 3 Zielen.
- **Befund G8 (Medium):** Es gibt keinen schnellen Weg zurück zu «heute». Wer drei Monate zurückblättert, muss dreimal zurück. Ein Tap auf «Monat» in der Navigationsleiste ändert den Monat nicht (`zeigeTab()`).
- **Lösung:** Tap auf das bereits aktive «Monat» (oder auf den Monatsnamen oben) springt zu heute. Kein neuer Knopf.
- **[Bewertung]** Pfeile oben liegen ausserhalb der Daumenzone; das Wischen gleicht das aus. Behalten.

### 2.10 Jahr
- **[Belegt, Screenshot `jahr-voll.png`]** Kacheln «Netto inkl. Dez» und «Zeitkonto», Tabelle Monate, Ferien, Bezug nach Monat, «Jahreswerte — Hochrechnung».
- **Befund G9 (Medium):**
  - Kachel «Netto inkl. Dez» = Zeile «Total» Netto der Tabelle (gleiche Summe `J.netto`).
  - Kachel «Zeitkonto» = Total «Zeitsaldo» der Tabelle (2026 identisch, weil das Zeitkonto im September startet; ab 2027 weichen sie voneinander ab, weil die Tabelle den Übertrag nicht enthält, und dann sind es zwei ähnlich benannte Zahlen mit verschiedenem Wert).
  - «Hochrechnung» summiert alle 12 Monate, künftige Monate aber nur mit Grundlohn und ohne Zuschläge. Das ist weder der Ist-Stand noch eine echte Prognose. 2026 ist sie identisch mit der Tabelle.
- **Lösung:** «Hochrechnung» entfernen, die Zeile «13. Monatslohn» in die Tabelle oder die Lohnparameter (dort steht sie schon). Tabellen-Total Zeitsaldo durch «Zeitkonto» ersetzen oder weglassen.
- **Ferien:** Anspruch, Bezogen, Rest, Balken. Gut. **«Bezug nach Monat»** wiederholt die Summe aus «Ferien» und zeigt Krankheitstage; Nutzen klein, Platz gross. Einordnung: Vereinfachen (Low), z. B. nur Monate mit Bezug.

### 2.11 Einstellungen: Lohnparameter
- **[Belegt]** Jahrwahl, 5 einklappbare Gruppen, 22 Felder. Wert gilt ab dem angezeigten Jahr (`S.jahre[JJJJ]`).
- **Befund G1 (High) [Belegt, ausprobiert]:** `Number('')` ist 0. Wird ein Feld geleert (z. B. versehentlich beim Korrigieren), speichert die App 0. Ausprobiert mit «Vollzeitlohn»: danach Monatslohn 0.00, Netto CHF 0.00 für alle Monate des Jahres, und das wird sofort nach Firebase auf beide Handys geschrieben. Es gibt keine Plausibilitätsprüfung (Pensum 0, AHV 100 % usw. werden angenommen). Die automatische Sicherung fängt das zwar auf, aber nur, wenn man es merkt und sie noch nicht überschrieben ist (G3).
- **Lösung:** Leeres oder ungültiges Feld nicht speichern, alten Wert wieder anzeigen, rot markieren; Grenzen je Feld (z. B. Lohn > 0, Prozent 0–100).
- **Befund G15 (Low):** Selten oder nie geänderte Felder (Lohnzahlungen, Monat 13. Lohn, Wochenstunden, Zuschlagsprozente, PK-Sätze) stehen gleichrangig neben dem einen Feld, das sich wirklich ändert (Vollzeitlohn). Umgekehrt sind wichtige Werte nur per JSON änderbar: Ende Quellensteuer (`qstBis`), Ferienanspruch im Eintrittsjahr (`ferienJahr`), Sonderzahlungen (`sonder`), Historie. Für Yannic heisst das: JSON von Hand bearbeiten oder einen PR bestellen.
- **Befund (Low):** Ein Lohn ändert sich nur pro Jahr. Eine Änderung mitten im Jahr (Pensum, Lohnerhöhung) gilt rückwirkend für das ganze Jahr `[ASSUMPTION: Coop passt Löhne im Januar an]`.
- **Einordnung:** G1 Vereinfachen (High). G15 Behalten, solange G1 behoben ist; kein Umbau.

### 2.12 Einstellungen: Daten
- **[Belegt, Screenshot `export.png`]** Knöpfe Exportieren, Importieren, Datei wählen, Sicherung zurückholen, ggf. Parameter zurücksetzen, «Letzte Sicherung», Textfeld, «Jahr leeren».
- **Befund G12 (Medium):** Export füllt ein Textfeld und markiert den Text; man muss lang drücken und kopieren. Import braucht zwei Taps auf denselben Knopf (erst Feld zeigen, dann importieren), «Datei wählen» ist ein dritter Knopf, nach dem man noch einmal «Importieren» tippen muss. Für eine Funktion, die man im Notfall braucht, ist das zu verwinkelt.
- **Lösung:** «Exportieren» kopiert direkt in die Zwischenablage (`navigator.clipboard`, ist Teil des Browsers, **kein neues Plugin**) und meldet das per Kurzmeldung. «Importieren» öffnet direkt die Dateiauswahl und danach das bestehende Bestätigungs-Sheet; Einfügen von Text bleibt als Ausweg.
- **Befund G11 (Medium):** «Jahr leeren» löscht alle Schichten eines Jahres. Im Alltag gibt es dafür keinen Anlass (Testdaten gibt es nicht mehr), und der Knopf hat den Fehler aus G2. **Entfernen.**
- **Befund G2 (High) [Belegt im Code]:**
  - Import: `S` und alle Monate werden geschrieben (`saveSettings`, `saveMonth`), die Abrechnungswerte `A` **nicht** (kein `saveAbr`). Sie stehen nur auf diesem Handy und werden beim nächsten Start vom Serverstand überschrieben.
  - «Jahr leeren»: löscht Abrechnungswerte nur lokal; nach dem Neustart sind sie wieder da.
  - «Sicherung zurückholen»: schreibt nur die Abrechnungsmonate, die in der Sicherung vorkommen. Ein Monat, der erst nach der Sicherung erfasst wurde, bleibt auf dem Server stehen.
- **Befund G3 (High) [Belegt im Code]:** Ein einziger Sicherungsplatz (`sicherung/auto` + lokal). `sichern()` überschreibt ihn bei jedem Import, Zurückholen, Leeren und höchstens alle 10 Minuten bei Parameteränderungen. Beispiel: Import einer falschen Datei → Sicherung «vor dem Import» → 15 Minuten später einen Parameter korrigiert → die Sicherung zeigt jetzt den falschen Stand. Die Sicherung liegt zudem im selben Firebase-Projekt wie die Daten. Ein Verlust des Projekts oder ein Fehler, der beide Handys erreicht, trifft beide.
- **Einordnung:** G2 und G3 zusammen als «Datensicherheit» zuerst beheben (siehe F3).

### 2.13 Einstellungen: Darstellung
- **[Belegt]** System/Hell/Dunkel, 6 Farbwelten, Zurücksetzen. Nur lokal.
- **[Bewertung] (Low):** 6 Farbwelten × hell/dunkel = 12 Paletten. Für zwei Personen ist das Over-Engineering: Jede Farbänderung (wie S1 im Dezember) muss in 12 Paletten geprüft werden. Im Alltag kostet es nichts, darum nicht zurückbauen, aber auch nicht erweitern.
- **Einordnung:** Behalten, nicht ausbauen.

### 2.14 Einstellungen: Konto
- **Befund G10 (Medium) [Belegt]:** «Abmelden» meldet sofort ab, ohne Rückfrage. Offline ist eine neue Anmeldung nicht möglich («Für die erste Anmeldung braucht es Internet»). Ein versehentlicher Tap ganz unten in den Einstellungen sperrt die App, bis wieder Netz da ist. Die lokalen Daten bleiben nach dem Abmelden zudem im Speicher des Handys `[Belegt: kein Löschen von localStorage]`.
- **Lösung:** Bestätigung im vorhandenen Sheet.
- **Einordnung:** Vereinfachen.

### 2.15 Dialoge und Rückmeldungen
- **Bestätigungs-Sheet [Belegt]:** Titel, Text mit Zahlen («Bisher 120, Neu 118 Tageseinträge»), Abbrechen links, gefährliche Aktion rot, Tippen daneben und Escape brechen ab. Gut. Behalten.
- **Kurzmeldung [Belegt]:** unten über der Navigation, 4 s (6 s mit Aktion). Behalten.
- **Sync-Punkt ● [Belegt]:** erscheint nach 3 s ohne Serverbestätigung; Tap erklärt. Behalten.
- **Art-Auswahl (native Auswahlliste):** 2 Taps, Systemdialog. Behalten.
- **Rückwege [Belegt]:** Es gibt kein «Rückgängig» nach einer Eingabe im Monat (z. B. falsche Art gewählt → Zeiten gelöscht). `[Bewertung]` Bei Art «Ferien» auf einem Tag mit Schicht werden Beginn und Ende ohne Rückfrage gelöscht. Die Kurzmeldung könnte «Rückgängig» anbieten (Funktion `snackbar(text, aktion)` gibt es schon). Low.

### 2.16 Kern-Flows

| Flow | Taps heute [Belegt] | Bewertung | Einordnung |
|---|---|---|---|
| Schicht diese Woche erfassen | 1 + 8 Ziffern, oder 1 mit ↧ | sehr gut | Behalten |
| Schicht vergangene Woche | +1 (Woche aufklappen) | gut | Behalten |
| Freien Tag abschliessen | 2 pro Tag, ~20 pro Monat | zu teuer (G4) | Vereinfachen |
| 2 Wochen Ferien | 10 × 2 Taps + 2–3 Wochen aufklappen ≈ 23 | teuer, aber selten (X1 am 17.12. abgelehnt) | Verschieben, ausser F1 deckt es mit ab |
| Abrechnung abgleichen | Block öffnen + 7 Felder | angemessen | Behalten |
| Zurück zum heutigen Monat | 1 pro Monat Abstand | unnötig (G8) | Vereinfachen |
| Neues Jahr (Parameter) | Einstellungen › Jahr › Gruppe › Feld | ok, einmal im Jahr | Behalten |
| Daten sichern (Export) | 1 + Langdruck + Kopieren + Einfügen woanders | umständlich (G12) | Vereinfachen |
| Wiederherstellen | 2 Taps | einfach, aber nur 1 Stand (G3) und unvollständig (G2) | Vereinfachen |
| Erstnutzung / neues Handy | Anmelden, Daten kommen aus Firebase | gut, aber ohne Ladeanzeige (G19) | Behalten |

---

## 3. UI und Design (Querschnitt)

| Prüfpunkt | Befund | Einordnung |
|---|---|---|
| Typografie | 5 Stufen (12–22 px), kleinste 12 px [Belegt] | Behalten |
| Ziffern bündig (`tnum`) | Kacheln, Zeilen, Tabellen, Zeitfelder [Belegt] | Behalten |
| Minuszeichen | überall echtes «−» in der Anzeige; in Eingabefeldern Bindestrich (gewollt, Tastatur) | Behalten |
| Kontrast | im Schlussaudit gemessen und mit PR 36 korrigiert; nicht erneut gemessen | Behalten |
| Touch-Targets | im Monat keines unter 44 px, Bedienelemente 48 px [Belegt, gemessen] | Behalten |
| Silbentrennung | «Abendstun-den» usw. in «Abrechnung prüfen» (G14) | Vereinfachen, Low |
| Querformat | Kopf + Navigation belegen ein Drittel der Höhe (Screenshot `quer.png`) `[ASSUMPTION: wird kaum quer genutzt]` | Behalten, Low |
| Farbsemantik | Orange «offen» verliert Wert, weil es meist freie Tage meint (G4) | siehe G4 |
| Microcopy G16 (Low) | Kurzmeldung mit „…“ statt «…» («Auf „Daten importieren“ tippen»); «Krank» in der Auswahl, «Krankheit» im Ergebnis; «Unbez.»; Gedankenstrich «—» in Titel und Meldungen. Kein «ß» gefunden [Belegt, Suche im Code] | Vereinfachen, Low |

---

## 4. Zustände, Edge Cases, Risiko

| # | Befund | Beleg | Einordnung | Prio |
|---|---|---|---|---|
| G1 | Leeres Parameterfeld = 0 | ausprobiert | Vereinfachen | High |
| G2 | Abrechnungswerte bei Import/Leeren/Zurückholen nicht synchron | Code `main.js` (Import, `rst`, `zurueckholen`) | Vereinfachen | High |
| G3 | Nur eine Sicherung, wird überschrieben | Code `sichern()`, `sicherung.js` | Vereinfachen | High |
| G17 | Änderungen werden 600 ms verzögert geschrieben. Wird die App in diesem Moment beendet, steht die Änderung nur lokal; beim nächsten Start gewinnt der Serverstand | Code `push()`, `saveTag()`, `uebernimmMonat()` | Behalten, `[ASSUMPTION: selten]` | Low |
| G18 | Rechenzeit wächst mit den Jahren, weil das Zeitkonto ab Sept. 2026 bei jeder Eingabe mehrfach neu gerechnet wird. Gemessen am PC: 11 ms (2026) → 26 ms (2031) pro Eingabe; auf dem Handy `[ASSUMPTION]` 3–5× langsamer | Messung mit erfundenen Daten | Verschieben (ab ~2028 prüfen) | Low |
| G19 | Kein Ladezustand: ohne lokalen Zwischenspeicher (neues Handy) zeigt die App bis zur ersten Antwort von Firebase Netto 0.00 | Code `localLoad()`, `DEFAULTS` leer | Behalten, Low | Low |
| G20 | Weitere Quellensteuer-Jahre: ab 2028 rechnet die App still mit der Tabelle 2027 | Code `tarifFuer()`; Entscheid 17.12. | Behalten (jährlicher PR im Dezember, steht in `entscheidungen.md`) | Low |
| G22 | Keine Tests für Import, Export, Zurückholen, `abgleich()`, `parseZeit()`, Parameterfelder; die Fehler G1/G2 liegen genau dort | `test/` | Vereinfachen: Logik aus `main.js` in testbare Funktionen | Medium |
| G23 | Schichten über Mitternacht nicht möglich | Code `splitStunden()` (`b <= v` = 0) | `[VERIFY]` ob es vorkommt | Medium |
| G24 | 75 % für die ersten 6 Sonn-/Feiertage, 35 % bar bis 24 Nächte nicht gerechnet | Backlog F5 | Behalten im Backlog, erst mit Abrechnung | Medium |
| G25 | Firestore-Regeln erlauben beiden Konten alles, ohne Feldprüfung; `allowBackup="true"` nimmt lokale Daten in die Google-Sicherung des Handys auf | `firestore.rules`, Manifest | Behalten (2 Personen, eigene Handys) | Low |
| G26 | `versionCode` = Laufnummer des Workflows. Wird der Workflow umbenannt oder neu angelegt, beginnt die Nummer bei 1 und Updates schlagen fehl | `build.gradle`, `build.yml` | Behalten; Hinweis gehört in `entscheidungen.md` | Low |
| – | Offline: Firestore-Zwischenspeicher + localStorage; Schreiben wird nachgeholt, ● zeigt es | Code | Behalten | – |
| – | Rotation: `configChanges` verhindert Neuladen; Layout funktioniert quer | Screenshot | Behalten | – |
| – | Grosse Werte: Kachel `CHF 13'064.00` passt bei 360 px; ab ~CHF 100'000 `[VERIFY]` (kommt bei Monatslohn nicht vor) | Screenshot | Behalten | – |
| – | Migration `migriere()` bis v 8 mit Tests; Format seit 16.12. unverändert | `test/parameter.test.js` | Behalten | – |

---

## 5. Prüfung bestehender Entscheidungen

| Entscheidung | Einschätzung | Begründung (Geschwindigkeit, Einhand, Klarheit) | Bessere Alternative |
|---|---|---|---|
| 11.12. Aufgeräumte Oberfläche | Behalten | Richtig. Aber sie darf nicht verhindern, dass ein Knopf entsteht, der Taps **spart** (G4, F1): Ein Knopf, der nur in Wochen mit offenen Tagen erscheint, ist kein Ballast | – |
| 16.12. Export bleibt Textfeld (keine Plugins) | **Anpassen** | Die Begründung (keine Plugins) bleibt gültig, aber Kopieren in die Zwischenablage braucht kein Plugin. Das Textfeld macht die wichtigste Sicherung umständlich | Export kopiert direkt (G12) |
| 16.12. Persönliche Werte nur in Firebase | Behalten | Richtig für das Repo. Folge: Firebase ist die einzige Quelle, darum werden G2/G3 wichtiger | mehrere Sicherungen (F3) |
| 16.12. Sicherung höchstens alle 10 Min. vor Parameteränderung | **Anpassen** | Löst das Überschreiben nur halb; ein Import-Stand geht nach 10 Min. verloren | Sicherungen mit Grund getrennt aufbewahren (F3) |
| 16.12. Schichten pro Tag speichern | Behalten | Richtig; Import/Leeren/Zurückholen schreiben weiterhin ganze Monate, das ist ok | – |
| 16.12. Kacheln Netto und Zeitsaldo «bis heute» | Behalten | Kacheln stimmen; die Karte darunter folgt nicht (G5, G6) | Karte an die Kachel angleichen |
| 16.12. Navigation unten mit 3 Zielen | Behalten | Daumenzone, klar | Tap auf aktives «Monat» = heute (G8) |
| 16.12. Abrechnung prüfen zugeklappt | Behalten | Spart Platz; nur Abs.Entsch. passt nicht hinein (G13) | – |
| 17.12. Keine Features aus dem Feature-Audit (X1–X8) | **Teilweise anpassen** | X1 (mehrere Tage) wurde wegen Ferien vorgeschlagen, das ist selten. Der häufigere Fall sind **freie Tage** (G4), den das Feature-Audit nicht genannt hat. Das spricht heute für eine kleinere Variante (F1) | F1 statt X1 |
| 17.12. Grosse Systemschrift übersprungen | Behalten | Wird nicht genutzt | – |
| 23.10. Keystore nur in GitHub Secrets | Behalten | Daten liegen in Firebase; Verlust = einmal neu installieren. Voraussetzung: das GitHub-Konto ist gut geschützt `[VERIFY: Zwei-Faktor-Anmeldung aktiv]` | – |
| 16.12. Kein Branch-Schutz | Behalten | Regel «nur grün mergen» reicht bei einer Person | – |
| 16.12. Web-App statt Kotlin | Behalten | Kein Befund in diesem Audit braucht nativen Code | – |
| Rechenregeln nur mit Beleg | Behalten | G23/G24 bleiben darum Prüffragen | – |

---

## 6. Sinnvolle neue Features

Getrennt von den Befunden oben. Massstab: spart es im Alltag Zeit, verhindert es Fehler oder Datenverlust, und bleibt die App dabei aufgeräumt?

| Nr | Feature | Nutzen | Aufwand | Risiko | Einordnung |
|---|---|---|---|---|---|
| F1 | **Woche abschliessen:** Im Wochenkopf erscheint bei vergangenen Tagen ohne Eintrag «Rest frei». Ein Tap setzt alle leeren, vergangenen Tage dieser Woche auf «Frei» | Hoch: ~20 Taps pro Monat weniger, «offen» wird wieder aussagekräftig (G4) | Klein; schreibt pro Tag mit `saveTag()`, keine Migration | Niedrig: betrifft nur leere Tage, nie Schichten | **Jetzt** |
| F2 | **Zu heute springen:** Tap auf das aktive «Monat» unten zeigt den heutigen Monat und öffnet die aktuelle Woche | Mittel | Sehr klein, kein neues Element | Niedrig | **Jetzt** |
| F3 | **Mehrere Sicherungen:** Sicherungen nicht mehr überschreiben, sondern z. B. die letzten 5 aufbewahren, plus eine pro Monat (`sicherung/<Datum>`). «Sicherung zurückholen» zeigt eine Auswahl im Sheet | Hoch: schützt vor dem Fall, für den Sicherungen da sind (G3) | Mittel; neue Dokumente, alte `sicherung/auto` bleibt lesbar (keine Migration der Parameter) | Niedrig–Mittel: Firestore-Speicher wächst leicht (ein Stand ≈ 20–100 KB `[ASSUMPTION]`) | **Jetzt** (zusammen mit G2) |
| F4 | **Export in die Zwischenablage** (G12) | Mittel: macht die Sicherung ausserhalb von Firebase alltagstauglich | Klein, kein Plugin | Niedrig | **Jetzt** (im selben PR wie F3 oder danach) |
| F5 | **Rückgängig** in der Kurzmeldung nach Art-Wechsel, der Zeiten löscht | Mittel | Klein (`snackbar` mit Aktion existiert) | Niedrig | Später |
| F6 | ✓/≠ pro Monat im Screen «Jahr» (X2, am 17.12. abgelehnt) | Mittel | Klein | Niedrig | Später. Heute spricht nichts Neues dafür |
| F7 | Mehrere Tage auf einmal (X1, am 17.12. abgelehnt) | Mittel (Ferien 1–3× pro Jahr) | Klein–Mittel | Niedrig | Verwerfen, wenn F1 kommt |
| F8 | Dienstplan einlesen (X3) | Hoch, falls Coop ihn kopierbar liefert | Offen | Mittel | Später, `[VERIFY]` wie der Plan ankommt |
| F9 | Schichten über Mitternacht (G23) | Hoch, falls es vorkommt | Mittel; Datenmodell bleibt gleich, wenn «Ende < Beginn» als Folgetag gilt `[VERIFY IN CODE]` für Zuschläge und Zeitgutschrift | Mittel: Rechenkern | Später, nur mit Beleg (Monatsjournal) |
| F10 | Lohnänderung ab Monat statt ab Jahr | Niedrig `[ASSUMPTION]` | Mittel, Datenmodell (`jahre` → Monat) | Mittel | Später, nur bei Bedarf |
| F11 | Erinnerung, Widget, Fingerabdruck-Sperre, Kalender-Export, Diagramme | Niedrig | Mittel–Hoch, teils Plugins | Mittel | Verwerfen (wie 17.12.) |

**Empfehlung [Bewertung]:** Erst die Datensicherheit (G1, G2, G3 mit F3, F4), dann F1 und F2. Danach die Anzeige-Widersprüche (G5, G6, G7, G9) als ein Aufräum-Schritt.

---

## 7. Abdeckung

**Geprüft**

| Bereich | Dateien / Screens | Wie |
|---|---|---|
| Login | `index.html`, `initLogin()` | Code, Screenshot |
| Monat (Kacheln, Nächste Einsätze, Wochen, Tageszeile, Lohnberechnung, Arbeitszeit, Abrechnung prüfen) | `renderMonat()`, `updateMonat()`, `renderNaechste()`, `abgleich()` | Code, Screenshots Dezember, Oktober, Januar 2027, Touch-Messung, Rechenzeit |
| Jahr (Kacheln, Monate, Ferien, Bezug, Hochrechnung) | `renderJahr()`, `ferienHtml()` | Code, Screenshot |
| Einstellungen (Lohnparameter, Daten, Darstellung, Konto) | `renderParam()`, `initDarstellung()` | Code, Screenshots, Leerfeld ausprobiert |
| Dialoge | Sheet, Kurzmeldung, Sync-Punkt | Code, Screenshot Sheet |
| Speichern/Sync/Sicherung/Import | `push()`, `saveTag()`, `sichern()`, `zurueckholen()`, `startSync()`, `src/firebase.js`, `src/sync.js`, `src/sicherung.js`, `src/tage.js` | Code |
| Rechenkern | `src/rechnen.js`, `src/parameter.js`, `src/betrag.js` | Code, Tests (75 grün), Zeitmessung bis 2031 |
| Build, Signatur, Release | `build.yml`, `build.gradle`, `AndroidManifest.xml`, `capacitor.config.json` | Code |
| Firebase-Regeln | `firebase/firestore.rules` | Code (ob die veröffentlichte Version gleich ist: `[VERIFY]`) |

**Nicht geprüft / fehlende Inputs**
- Keine Screenshots von echten Handys und keine echten Daten (bewusst). Darstellung auf den beiden Geräten, echte Schriftgrösse und Tastatur: `[VERIFY]`.
- Dunkler Modus nur stichprobenartig (Screenshot Monat oben); Kontraste wurden im Schlussaudit gemessen und nicht wiederholt.
- Offline-Verhalten nur im Code geprüft, nicht auf dem Gerät (Flugmodus, App beenden während ●).
- Verhalten nach Update über die Vorgängerversion nicht auf dem Gerät geprüft.
- Wie der Dienstplan ankommt (F8) und ob Schichten über Mitternacht vorkommen (G23): offene Fragen.
- Firebase-Konsole (veröffentlichte Regeln, Speicherbelegung, Konto-Schutz) nicht einsehbar.

---

## 8. Entscheidungsfragen vor dem [BRIEF]

1. **Datensicherheit zuerst?** G1 (Leerfeld = 0), G2 (Abrechnungswerte bei Import/Zurückholen) und G3/F3 (mehrere Sicherungen) plus F4 (Export kopieren), «Jahr leeren» entfernen (G11), Abmelden mit Rückfrage (G10). Empfehlung: **Ja, als erste Schritte**, mit Tests (G22).
2. **Freie Tage schneller abschliessen: welche Variante?**
   a) «Rest frei» im Wochenkopf, nur sichtbar, wenn die Woche vergangene leere Tage hat (F1, **Empfehlung**);
   b) leere Sa/So nicht mehr als «offen» zählen (keine Taps, aber freie Werktage bleiben offen und ein vergessener Wochenend-Einsatz fällt nicht mehr auf);
   c) so lassen.
3. **Anzeige-Widersprüche aufräumen?** Karte Arbeitszeit wie die Kachel (G5, G6), «Nächste Einsätze» nur im laufenden Monat (G7), Tap auf «Monat» = heute (F2/G8), im Screen «Jahr» die Hochrechnung entfernen und Zeitkonto nur einmal zeigen (G9). Empfehlung: **Ja, als ein gemeinsamer Schritt nach Frage 1.**
