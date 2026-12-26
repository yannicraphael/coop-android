# Optimierung Payday (25.12.2026)

Auftrag vom 25.12.2026 (`[OPTIMIERUNG]`): Verbesserungen und neue Funktionen suchen, ergänzend zu den Audits. Kein App-Code geändert.
Geprüfter Stand: `main` nach PR 38 (`35c4d54`). Tests: 75 von 75 grün (25.12.2026, lokal). Build lokal ok (`npx vite build`).

**Markierungen**
- **[Belegt]** = im Code gelesen, gemessen oder in einer Quelle nachgelesen.
- **[Bewertung]** = fachliche Einschätzung.
- **[Geschmack]** = Stilfrage, kein Mangel.
- `[ASSUMPTION]` = Annahme. `[VERIFY]` = auf dem Handy prüfen (siehe Testliste, Abschnitt 7).

**Ausgangslage:** Payday ist eine Web-App in Capacitor, kein Kotlin/Compose (Entscheid 16.12.2026). Vorschläge sind darum in HTML/CSS/JavaScript gedacht; «Android-Möglichkeiten» heisst hier: was Capacitor oder wenig eigener Android-Code erlaubt.

---

## 1. Gesamturteil und Top 5

**Gesamturteil.** Für ihren Zweck ist Payday weitgehend fertig: Erfassen geht mit 1 Tap (↧) oder 8 Ziffern, die Lohnrechnung stimmt auf den Rappen, und der Vergleich mit führenden Apps (Abschnitt 4) zeigt keine Funktion, die im Alltag dieser zwei Personen fehlt. Was die anderen Apps mehr haben (Stempeluhr, Widget, PDF-Export, Kalender), löst hier kein echtes Problem. Neu gefunden habe ich vor allem **technische Reibung**: Die Android-Zurück-Taste bzw. -Geste kennt die App nicht (O1), und die App baut nach fast jeder Eingabe alle drei Screens neu auf (O2), was Taps verschlucken kann. Ehrlich gesagt bleibt das grösste Risiko aber ein Punkt, den du am 23.12. abgelehnt hast: Ein geleertes Lohnparameter-Feld speichert 0 und setzt das Netto des ganzen Jahres auf beiden Handys auf CHF 0.00 (G1). Und: **GitHub Actions baut seit dem 23.12. nicht mehr** (Zahlungsproblem), darum kann im Moment keine Verbesserung als APK ankommen.

**Top 5 nach Nutzen pro Aufwand**

| Rang | Nr. | Was | Nutzen | Aufwand |
|---|---|---|---|---|
| 1 | O1 | Zurück-Taste/-Geste: Fenster schliessen, zurück zu «Monat», erst dann App verlassen | mittel | klein (neue Dependency `@capacitor/app`) |
| 2 | O3 | Leeres Parameterfeld nicht als 0 speichern (= G1, am 23.12. abgelehnt, hier bewusst erneut) | gross (selten, aber dann schlimm) | klein |
| 3 | O2 | Nach Speichern nur den sichtbaren Screen neu aufbauen, nicht alle drei | klein–mittel | klein |
| 4 | O4 | Lohnparameter: nach einer Änderung bleibt das nächste angetippte Feld aktiv | klein | klein |
| 5 | O5 | Schnellerer Start: Firebase erst nach dem ersten Bild laden | klein–mittel `[VERIFY]` | klein |

---

## 2. Stand früherer Befunde

| Quelle | Befunde | Stand 25.12.2026 | Beleg |
|---|---|---|---|
| `audit-2026-12.md` (PR 1) | A1–A7, B1–B4, C1–C4, D1–D7, E1–E3, F1–F5 | erledigt über Brief-Schritte 1–12, ausser F5 (75 %/35 %-Grenzen) offen im Backlog | `backlog.md` «Erledigt» |
| `audit-design-2026-12.md` | L1–L10 | L1–L8, L10 erledigt; L9 bewusst übersprungen | `entscheidungen.md` 17.12. |
| `audit-2026-12-final.md` | S1–S4 | erledigt (PR 36) | `backlog.md` |
| | N1 Quellensteuer 2027 | erledigt (PR 35, in build-72) | Release build-72 vom 17.12. |
| | N2 Lohnparameter 2027 prüfen | **offen, fällig vor dem 1.1.2027** | `backlog.md` High |
| | R3 Samstag-Feiertag 26.12. | offen (Monatsjournal Dezember abwarten) | `backlog.md` Low |
| Feature-Audit (PR 37) | X1–X8 | abgelehnt 17.12.; **PR 37 ist noch offen** und kann geschlossen werden | GitHub |
| `audit-2026-12-gesamt.md` | G1–G26, F1–F11 | abgelehnt 23.12. («alles überspringen»). Im Code unverändert vorhanden, u. a. G1 (`Number('')` = 0 in `renderParam()`), G7 (`renderNaechste()` überspringt das Folgejahr), G8 (`zeigeTab()` springt nicht zu heute), G10 (`logout` ohne Rückfrage) | `src/main.js` |
| Backlog | Debug-Build `.debug` | offen, kein `applicationIdSuffix` in `android/app/build.gradle` | Code |
| Build | GitHub Actions | **blockiert seit 23.12.**: «The job was not started because recent account payments have failed or your spending limit needs to be increased» | Actions-Lauf 51420698937 |

---

## 3. Optimierungen

### 3.1 Häufigste Abläufe

Gezählt im Code (`renderMonat()`, `updateMonat()`), ohne echtes Gerät.

| # | Aufgabe | Taps heute | Reibung / Fehlerquelle |
|---|---|---|---|
| 1 | Schicht dieser Woche erfassen | 1 (↧) oder 1 + 8 Ziffern | Gut. Nach dem Speichern baut die App 600 ms später alle Screens neu auf (O2); ein Tap genau in diesem Moment kann ins Leere gehen `[VERIFY]` |
| 2 | Kacheln ansehen (Netto, Zeitsaldo) | 0 (Startscreen) | Start lädt erst das ganze Firebase-Paket (O5) |
| 3 | Freien Tag / Ferien markieren | 2 pro Tag (+1 Woche aufklappen) | Bekannt (G4), am 23.12. abgelehnt |
| 4 | Abrechnung abgleichen (1× pro Monat) | 1 + 7 Felder | Gut |
| 5 | Zwischen Monat/Jahr/Einstellungen wechseln, zurück | 1 pro Wechsel | Android-Zurück verlässt die App statt zu «Monat» zurückzukehren (O1) |

---

### 3.2 Befunde

Nur Punkte, die nach der Gegenprüfung übrig bleiben. Bereits abgelehnte G-Punkte stehen in Abschnitt 2, ausser O3. Nutzen und Aufwand: klein / mittel / gross.

| Nr. | Ort | Problem | Lösung | Nutzen | Aufwand |
|---|---|---|---|---|---|
| O1 | `android/.../MainActivity.java` (leer), `package.json` ohne `@capacitor/app` | **[Belegt]** Capacitor selbst behandelt die Zurück-Taste nicht; das macht erst das Plugin `@capacitor/app` ([Doku](https://capacitorjs.com/docs/v8/apis/app)). Ohne Plugin schickt Android die App bei «Zurück» in den Hintergrund, auch wenn gerade «Jahr», «Einstellungen» oder ein Bestätigungsfenster offen ist. Mit Gestennavigation reicht ein Wisch vom Bildschirmrand, was sich mit dem eigenen Monats-Wischen überschneidet `[VERIFY]` | `@capacitor/app` (offizielles Plugin, gleiche Version 8) und eine Funktion `zurueck()`: offenes Fenster schliessen → sonst zu «Monat» → sonst App minimieren. **Neue Dependency und Navigation, darum Entscheid 1** | mittel | klein |
| O2 | `startSync()` → `refresh()` → `renderAll()` | **[Belegt]** Jede Änderung in Firestore, auch die eigene (Firestore meldet eigene Schreibvorgänge sofort zurück), baut Monat, Jahr **und** Einstellungen komplett neu auf. Folge: unnötige Rechenarbeit (Jahr mit 12 Monaten und Zeitkonto) und ersetzte Knöpfe unter dem Finger `[VERIFY]`. Geschützt ist nur ein Feld mit Fokus in «Monat» | Nur den sichtbaren Screen neu aufbauen; die anderen beim Wechsel (macht `zeigeTab()` schon) | klein–mittel | klein |
| O3 | `renderParam()`, `change`-Handler `[data-p]` | **[Belegt]** = G1: `Number('')` ist 0; ein geleertes Feld speichert 0 auf beiden Handys. Am 23.12. abgelehnt. **[Bewertung]** Ich schlage es trotzdem erneut vor: einzige Stelle, an der ein Versehen ohne Warnung das ganze Jahr falsch rechnet | Leeres oder ungültiges Feld nicht speichern, alten Wert zurück, rot markieren. Ein Test | gross | klein |
| O4 | `renderParam()`, `change`-Handler ruft sofort `renderAll()` | **[Belegt]** Nach einer Änderung wird das ganze Formular ersetzt, während man schon das nächste Feld antippt. Erwartung: Fokus und Tastatur gehen verloren, man muss ein zweites Mal tippen `[VERIFY]`. Zusätzlich ersetzt das Echo aus Firestore 600 ms später das Feld, in dem man gerade tippt (O2) | Nur die abhängigen Zahlen aktualisieren statt neu aufzubauen, oder Neuaufbau überspringen, solange ein Feld in den Einstellungen Fokus hat | klein (selten benutzt) | klein |
| O5 | `src/main.js` importiert `firebase.js` direkt | **[Belegt]** Ein JavaScript-Paket von 679 KB (204 KB gepackt), fast alles Firebase. Die App zeigt erst etwas, wenn das ganze Paket gelesen ist, obwohl die Daten lokal schon bereitliegen (`localLoad()`) | Firebase mit `import()` erst nach dem ersten `renderAll()` laden | klein–mittel `[VERIFY: Startzeit]` | klein |
| O6 | `package.json` | **[Belegt]** `npm outdated`: Firebase 13.1.0 → 13.5.1, Capacitor 8.5.3 → 8.7.2, Vite 8.3.5 → 8.4.6 (Fehlerbehebungen innerhalb derselben Hauptversion). Capacitor 9 ist erschienen, lohnt sich hier nicht | Kleine Updates in einem PR, Hauptversionen bleiben | klein | klein |
| O7 | Monatswechsel (`monatSchritt()`) | **[Geschmack]** Wischen tauscht den Inhalt ohne Übergang; man sieht nicht, in welche Richtung es ging. Sheet und Kurzmeldung erscheinen ebenfalls ohne Bewegung | Kurzes Einschieben (150 ms) per CSS, abgeschaltet bei «Bewegung reduzieren» | klein | klein |

**Bewegung und Haptik insgesamt [Bewertung]:** Rückmeldung ist sichtbar vorhanden (Zeile zeigt sofort Stunden, Sync-Punkt, Kurzmeldung). Vibration fehlt, bringt hier aber wenig (siehe Abschnitt 5).
**Zustände, Barrierefreiheit, Hell/Dunkel, Querformat:** in den Audits vom 16.–23.12. geprüft (Kontrast gemessen, 48 px, Screenreader-Labels, Querformat); seither kein Code geändert, darum nicht wiederholt.
**Datensicherheit:** Firestore-Regeln erlauben nur die zwei Konten **[Belegt]** `firebase/firestore.rules`. Kein Vorschlag in diesem Bericht sendet Daten an einen anderen Ort als heute.

---

## 4. Neue Funktionen

Vergleich mit: [Timesheet – Work Hours Tracker](https://play.google.com/store/apps/details?id=com.aadhk.time) (Widget, Kalender, Excel-Export, Stempeluhr), [Hours Tracker](https://play.google.com/store/apps/details?id=com.hours.keep) (Widget, Erinnerung bei vergessenem Ausstempeln, Netto-Schätzung, Sicherung), [My Overtime](https://play.google.com/store/apps/details?id=com.danielg.app) (Vorlagen pro Wochentag, Überstundenkonto, Widget), [Supershift](https://supershift.app/) (Widgets, Schichtvorlagen, Kalender-Sync, Teilen). Vorbilder von dir sind im Repo nicht genannt `[ASSUMPTION: keine bestimmten]`.

**Was Payday davon schon hat [Belegt]:** Vorlagen pro Wochentag (↧, `vorschlagSchicht()`), Überstunden-/Zeitkonto, Netto mit Quellensteuer (genauer als jede der vier), Teilen mit der zweiten Person (Firebase), automatische Sicherung.

| Nr. | Funktion | Alltagssituation | Vorbild | Aufwand | Datenmodell / Berechtigung / Dependency | Urteil |
|---|---|---|---|---|---|---|
| N1 | Startbildschirm-Widget mit Netto und Zeitsaldo | Kurz nachsehen, ohne die App zu öffnen | Supershift, Timesheet, My Overtime, Hours Tracker | gross: eigener Android-Code (Kotlin/Java) plus Übergabe der Zahlen aus der Web-App | Dependency oder eigenes Plugin; **Lohn sichtbar auf dem Startbildschirm** für alle, die das Handy sehen | Später (eher nie) |
| N2 | Erinnerung am Abend, wenn ein Arbeitstag leer ist | Schicht vergessen einzutragen | Hours Tracker (vergessenes Ausstempeln) | mittel | `@capacitor/local-notifications`, Berechtigung «Benachrichtigungen»; bleibt auf dem Handy. Würde heute auch an jedem freien Tag erinnern, weil leere Tage nicht von freien zu unterscheiden sind (G4) | Später, nur zusammen mit G4 |

Kein Vorschlag erreicht «Muss» oder «Lohnt sich». Das ist ein ehrliches Ergebnis, kein Versäumnis: Die App ist für zwei Personen mit einer Stelle gebaut, und das deckt sie ab.

---

## 5. Geprüft und verworfen

| Idee | Grund |
|---|---|
| Stempeluhr / Ein- und Ausstempeln (Timesheet, Hours Tracker) | Schichten kommen aus dem Dienstplan; ↧ ist schneller als Stempeln |
| Schichtvorlagen (My Overtime, Supershift) | gibt es schon (↧ pro Wochentag) |
| Excel-/PDF-/CSV-Export | Entscheid 16.12. (Export als Textfeld); kein Alltagsbedarf |
| Kalender-Sync (Supershift) | im Gesamtaudit (F11) verworfen, am 23.12. bestätigt |
| Schnellzugriff (Langdruck auf das App-Symbol) «Heute erfassen» | App startet ohnehin im laufenden Monat mit offener Woche; spart nichts |
| Vibration bei ↧ oder Speichern | braucht Berechtigung oder Plugin; die Zeile zeigt das Ergebnis sofort, Vibration bringt keine neue Information |
| Fingerabdruck-Sperre | Gesamtaudit F11, abgelehnt 23.12. |
| Mehrere Tage auf einmal, ✓/≠ im Jahr, Rest frei, Zu heute springen, mehrere Sicherungen | X1/X2 (17.12.) und F1–F4 (23.12.) abgelehnt |
| Umbau auf Kotlin/Compose | Entscheid 16.12.; kein Befund hier braucht nativen Code ausser O1, und dafür reicht ein offizielles Plugin |
| Capacitor 9 | Hauptversion, kein Nutzen für diese App, Risiko für den Build |

---

## 6. Vereinfachungen

- **PR 37 schliessen** (Feature-Audit, abgelehnt, seit 17.12. offen). Hält die PR-Liste sauber.
- **Rendern vereinfachen** (O2): ein Screen pro Neuaufbau statt drei. Weniger Arbeit, weniger Überraschungen.
- In der App selbst sehe ich nichts mehr zum Weglassen, das nicht schon im Gesamtaudit stand (G9 Hochrechnung, G11 «Jahr leeren»; beide abgelehnt).

---

## 7. Fahrplan

Voraussetzung (du, nicht Code): **GitHub-Zahlung bzw. Ausgabenlimit in Ordnung bringen**, sonst entsteht keine APK. Und vor dem 1.1. die Lohnparameter 2027 prüfen (Backlog, N2).

| Schritt | Inhalt | Kommando | Voraussetzung |
|---|---|---|---|
| 1 | O3: Leeres Parameterfeld nicht speichern, mit Test | `[FIX]` | Entscheid 3 |
| 2 | O2 + O4: nur sichtbaren Screen neu aufbauen, Fokus in Lohnparametern behalten | `[FIX]` | Entscheid 2 |
| 3 | O1: Zurück-Taste mit `@capacitor/app` | `[BRIEF]` kurz oder direkt `[BAU]` | Entscheid 1 |
| 4 | O5: Firebase nachladen | `[FIX]` | Testliste Punkt 5 |
| 5 | O6: kleine Updates Firebase/Capacitor/Vite | `[FIX]` | – |
| 6 | O7: Übergang beim Monatswechsel | `[FIX]` | nur wenn gewünscht |

### Testliste für dein Handy (höchstens 8)

1. Im Screen «Jahr» die Zurück-Taste bzw. Zurück-Geste: Verschwindet die App?
2. «Sicherung zurückholen» antippen (nicht bestätigen), dann Zurück: Verschwindet die App mit offenem Fenster?
3. Im Monat vom äussersten Bildschirmrand wischen: wechselt der Monat oder verschwindet die App?
4. ↧ antippen und sofort das Beginn-Feld des nächsten Tages antippen: bleibt das Feld aktiv, oder braucht es einen zweiten Tap?
5. App in der Übersicht wegwischen, neu öffnen: wie viele Sekunden bis die Kacheln erscheinen?
6. Einstellungen › Lohnparameter im Jahr **2028**: einen Wert ändern und direkt das nächste Feld antippen. Bleibt die Tastatur offen? Danach den alten Wert wieder eintragen.
7. Android-Version beider Handys (Einstellungen › Über das Telefon).
8. Akku: Einstellungen › Akku › Payday, Verbrauch nach einem normalen Tag.
