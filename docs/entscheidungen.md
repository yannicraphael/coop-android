# Entscheidungen

Ein Eintrag pro Entscheid, neueste oben.

## 30.12.2026 – Audit «full-review» abgebrochen, neue Playbooks
Der Audit nach dem alten `audit-playbook.md` wurde nach Pass 4 abgebrochen, der Gemini-Teil und Pass 5 entfallen. Künftige Audits folgen den drei Playbooks in `docs/vorlagen/` (UX/UI, Funktion, Technik). Die offenen Funde aus dem abgebrochenen Audit stehen in `docs/backlog.md` (Abschnitt D, unbestätigt); der Bericht lag auf dem Branch `audit/full-review`, den Yannic am 30.12.2026 zum Löschen freigegeben hat.

## 30.12.2026 – Alte Audits und Branches löschen
Die früheren Audits, Briefs, `backlog-erledigt.md` und der Optimierungsbericht wurden aus `docs/` entfernt; ältere Einträge hier verweisen noch darauf. Sie stehen in der Git-Historie (Stand `1740bc4`). Alle alten Arbeits- und Audit-Branches werden gelöscht, PR 37 (Feature-Audit) ist geschlossen. `CLAUDE.md` Abschnitt 7 nennt weiterhin `backlog-erledigt.md`; die Datei entsteht neu, sobald wieder etwas erledigt wird.

## 27.12.2026 – Look «Warm & persönlich», Zeiterfassung B1
Yannic hat Richtung B aus `docs/audit-2026-12-look.md` gewählt. Alle Schichten haben dieselbe Farbe, weil die Uhrzeit schon sagt, ob früh oder spät. Der Pfeil ↧ weicht einer gestrichelten Pille mit «+»; ein Tipp auf den Tag öffnet eine Auswahl mit den üblichen Schichten (ersetzt das Aufklappen in der Liste). Welche Schicht vorgeschlagen wird, bleibt gleich (Entscheid vom 26.12.2026). Umsetzung nach `docs/brief-look.md`. Ergänzt beim Bau: «Eintrag löschen» in der Auswahl, weil ein «Frei» sonst nicht mehr auf leer gesetzt werden könnte.

## 27.12.2026 – Look: Schrift als Datei, kein Balken oben, keine Balken im Jahr
Die Schrift Nunito ist als Schriftdatei in die App kopiert (Lizenz OFL), nicht als npm-Paket, damit keine neue Abhängigkeit entsteht. Der dunkelblaue Balken oben entfällt, der Titel steht auf der Fläche. Die Balken unter dem Netto im Screen «Jahr» aus dem Audit werden nicht gebaut, weil die Monatslöhne zu nahe beieinander liegen.

## 27.12.2026 – Farbwelten entfallen
Die sechs Farbwelten in den Einstellungen kommen weg, es bleibt eine Palette mit System, Hell und Dunkel. Grund: Der neue Look hat eine eigene Farbstimmung, die Auswahl braucht es nicht mehr.

## 27.12.2026 – UI-Audit: alles umsetzen
Yannic hat alle Befunde UI1–UI16 aus `docs/audit-2026-12-ui.md` gewählt (Backlog 13–23), dazu kurze Einblendungen für Dialog, Kurzmeldung, Klappblöcke und Tabwechsel. Der Monatswechsel bleibt ohne Bewegung. Umsetzung in 12 Schritten nach `docs/brief-ui.md`, ohne Änderung an Daten oder Rechnung.

## 27.12.2026 – Standard beim Auf- und Zuklappen
Im laufenden Monat ist ab Freitag auch die Folgewoche offen. «Abrechnung prüfen» ist im Vormonat offen, solange noch kein Wert eingetragen ist, und fehlt in künftigen Monaten. Alles andere bleibt auf- oder zugeklappt wie bisher.

## 26.12.2026 – Alltagstauglichkeit: Punkte 1 bis 8 gewählt
Yannic hat anhand der Entwürfe die Punkte 1 bis 8 aus `docs/backlog.md` gewählt (T1–T9 aus `docs/audit-2026-12-alltag.md` und G2). Das hebt für G2 und G4–G10 den Entscheid vom 23.12.2026 auf. Als Brief dienen Audit und Entwürfe, gebaut wird ein PR pro Schritt. Datenmodell und Rechenregeln bleiben unverändert. Punkte 9 bis 12 sind nicht gewählt und bleiben im Backlog.

## 26.12.2026 – Neuer Name «Pesito»
Die App heisst neu «Pesito» statt «Payday». Die App-ID `ch.payday.app` und der Keystore bleiben gleich, sonst liesse sich das Update nicht über die bestehende App installieren. Ältere Dokumente behalten den alten Namen.

## 26.12.2026 – Neues Icon
Portemonnaie mit Münze auf Dunkelgrau (Entwurf 8), Vorlage in `docs/icon.svg`. Ersetzt das Icon vom 23.10.2026 (Uhr und Balken), weil es Yannic nicht mehr gefiel. Der Startbildschirm zeigt neu dasselbe Bild statt des Capacitor-Logos.

## 26.12.2026 – Auswahl aus dem Optimierungsbericht
Aus `docs/optimierung-2026-12-25.md` umgesetzt: O1 Zurück-Taste mit dem offiziellen Paket `@capacitor/app`, O2 und O4 weniger Neuaufbau, O3 leeres Lohnparameter-Feld nicht als 0 speichern (hebt für G1 den Entscheid vom 23.12.2026 auf). O5–O7 sind nicht gewählt und bleiben im Backlog. Keine neuen Funktionen: Widget (N1) wäre aufwendig und zeigt den Lohn auf dem Startbildschirm, eine Erinnerung (N2) würde auch an freien Tagen kommen.

## 26.12.2026 – Repo vorübergehend öffentlich
Yannic hat das Repo öffentlich gestellt, damit GitHub Actions trotz Zahlungsproblem baut, und stellt es danach wieder auf privat.

## 26.12.2026 – ↧ schlägt die Schicht vom Vortag vor
Der ↧-Knopf zeigt die Schicht vom Vortag; war der Vortag frei oder leer, die letzte Schicht davor (auch über den Monatswechsel, höchstens 8 Wochen zurück). Ersetzt die «häufigste Schicht des Wochentags» vom 16.12.2026 (Brief Schritt 9), weil deren Vorschläge im Alltag nicht nachvollziehbar waren.

## 23.12.2026 – Gesamtaudit: keine Umsetzung
Yannic hat entschieden, keinen der Punkte aus `docs/audit-2026-12-gesamt.md` umzusetzen (Datensicherheit G1–G3, freie Tage G4, Anzeige-Bereinigung G5–G9). Abgelehnt wurden auch die Funktionsideen daraus: «Rest frei» im Wochenkopf (F1), Tipp auf «Monat» springt zu heute (F2), mehrere Sicherungen (F3), Export direkt in die Zwischenablage (F4) sowie Kalender-Sync und Fingerabdruck-Sperre (F11). Die App bleibt, wie sie ist; es gibt keinen Brief dazu. Für G1, G2 und G4–G10 ist dieser Entscheid am 26.12.2026 aufgehoben worden, damit kamen auch Teile von F1 und F2 in die App (siehe Einträge vom 26.12.2026). Mehrere Sicherungen (G3, F3) bleiben als Backlog-Punkt 9 offen.

## 17.12.2026 – Feature-Audit: keine neuen Funktionen
Yannic hat keine der vorgeschlagenen Funktionen X1–X8 gewählt, darunter mehrere Tage auf einmal erfassen (X1, z. B. Ferien am Stück) und ✓/≠ pro Monat im Screen «Jahr» (X2). Die App gilt damit als fertig; neue Funktionen kommen nur auf ausdrücklichen Wunsch.

## 17.12.2026 – Quellensteuer-Tabelle pro Jahr
Die Quellensteuer rechnet mit der Berner Tabelle des jeweiligen Jahres (2026 und 2027, aus den offiziellen Excel-Dateien, gleiche Tarifspalte wie bisher). Ein Jahr ohne eigene Tabelle nimmt die letzte frühere. Neue Jahrestabellen kommen jeweils im Dezember als kleiner PR dazu; kein Eingabefeld in der App.

## 17.12.2026 – Design-Brief abgeschlossen, Schritt 10 übersprungen
Schritt 10 (grosse Systemschrift, L9) wird nicht gebaut, weil auf beiden Handys keine grosse Systemschrift genutzt wird. Damit ist `docs/brief-design.md` nach Schritt 9 abgeschlossen; einen Schritt 11 gibt es nicht.

## 17.12.2026 – Schrift in 5 Stufen (Design-Brief Schritt 8)
Jede Schriftgrösse kommt aus `--t1` bis `--t5`, nur die Symbole ‹ › und ✕ bleiben feste Werte. Auf schmalen Handys wird die Schrift nicht mehr unter 12 px verkleinert; dafür bleibt die Art-Auswahl in der Tageszeile bis 430 px auf 13.5 px, damit «Unbez.» ganz sichtbar bleibt.

## 16.12.2026 – Brief Design-Feinschliff
Die Befunde L1–L10 aus dem Design-Audit werden in 10 kleinen Schritten nach `docs/brief-design.md` umgesetzt, Reihenfolge wie im Audit. Keine Änderung an Datenmodell und Rechenregeln. Die drei offenen Punkte sind nach Empfehlung entschieden: Im laufenden Monat zeigt die Karte Arbeitszeit «Zeitsaldo bis heute» und «Zeitkonto bis heute» wie die Kachel; die Tageszeile zeigt nur Stunden und Zuschlag (ohne N/Ab/Na); Einstellungen in der Reihenfolge Lohnparameter, Daten, Darstellung, Konto, ohne Zeile «Eigene Werte».

## 16.12.2026 – ↧-Vorschlag in der rechten Spalte
Der ↧-Knopf steht bei leeren Tagen in der rechten Ergebnisspalte derselben Zeile statt auf einer eigenen Zeile, für alle leeren Tage. Grund: halbiert die Höhe leerer Tage (`docs/audit-design-2026-12.md`, L1).

## 16.12.2026 – Eingabefelder neutral
Alle Eingabefelder bekommen denselben neutralen Stil (Kartenfarbe mit Rand), der gelbe Hintergrund fällt weg. Grund: ein einheitlicher, ruhiger Stil (`docs/audit-design-2026-12.md`, L7).

## 16.12.2026 – Kartenköpfe ohne Farbbalken
Kartentitel stehen als fetter Text auf der Kartenfläche, ohne farbigen Balken. Farbe bleibt im App-Kopf, in der Navigation und bei Knöpfen. Grund: Die Balken waren lauter als die Zahlen (`docs/audit-design-2026-12.md`, L3).

## 16.12.2026 – Export bleibt als Textfeld
Kein Export als Datei, damit keine zwei neuen Capacitor-Plugins nötig sind. Die Daten liegen in Firebase und in der automatischen Sicherung; Import aus einer Datei geht weiterhin (Brief Schritt 11).
## 16.12.2026 – Abrechnung prüfen (Brief Schritt 10)
Der Block ist zu, ausser im Monat weicht ein erfasster Abgleichwert ab. Wer ihn von Hand zuklappt, sieht ihn in diesem Monat zu, bis die App neu startet. Das Feld «Zeitsaldo» öffnet die normale Tastatur (dort gibt es das Minus sicher), die anderen Felder die Zahlentastatur. Gespeichert wird weiterhin eine Zahl, das Datenmodell bleibt gleich.

## 16.12.2026 – Schicht übernehmen (Brief Schritt 9)
Der ↧-Knopf zeigt die häufigste vollständige Schicht desselben Wochentags aus den 8 Wochen davor, bei Gleichstand die jüngste, sonst wie bisher die letzte Schicht darüber. Nachtschichten über Mitternacht zählen nicht, weil die App sie ohnehin als «Prüfen» markiert. Der Knopf steht 48 px hoch in einer eigenen Zeile unter den Zeitfeldern, damit die Tageszeile bei 360 px nicht überläuft.

## 16.12.2026 – Kacheln im Monat (Brief Schritt 8)
Die Netto-Kachel zeigt bei Monaten aus der Stundenlohn-Zeit (`historie`) den Nettobetrag der Abrechnung ohne Unterzeile, «–» nur vor dem Anstellungsbeginn. Die Unterzeile «25.: … · 10.: …» erscheint, sobald eine Vorauszahlung gerechnet wird. Ein künftiger Monat ohne Einträge zeigt beim Zeitsaldo «–» ohne Unterzeile.

## 16.12.2026 – Eigenes Jahr in «Jahr» und den Lohnparametern
Der Monat-Screen hat sein eigenes Jahr (‹ › und Wischen laufen über den Jahreswechsel). Der Screen «Jahr» und der Block «Lohnparameter» teilen sich ein zweites Jahr und verstellen den Monat nicht. Beides gilt nur auf dem Handy und startet immer bei heute. `S.jahr` bleibt als Feld bestehen und folgt dem Monat.

## 16.12.2026 – Kopfzeile und Jahrwahl bis Schritt 7
Die Kopfzeile zeigt den Namen des Screens. Das Jahr wählt man vorerst in der Kopfzeile von «Jahr» und im Block «Lohnparameter»; beide sind noch an den Monat gekoppelt wie bisher. Die Trennung (eigenes Jahr im Screen «Jahr») folgt in Brief-Schritt 7.

## 16.12.2026 – «CHF» nur in den Kacheln
Beträge stehen im Format `5'294.05`. Nur die Kacheln zeigen ein kleines «CHF» davor; Listen und Tabellen zeigen keine Währung, weil ohnehin alles in CHF ist. Bewusste Abweichung von `docs/ui-standards.md`, die «CHF» überall verlangt (Empfehlung aus dem Audit vom 16.12.2026, mit allen Empfehlungen angenommen).

## 16.12.2026 – Sync-Symbol und Nur-Lesen
Das Symbol ● in der Kopfzeile erscheint, wenn eine Änderung nach 3 Sekunden noch nicht beim Server angekommen ist oder ein Schreibversuch fehlschlug, und verschwindet nach der Bestätigung. Grund: Firestore meldet offline keinen Fehler, sondern wartet, darum reicht «Schreibversuch fehlgeschlagen» (Brief 3.0) nicht. Nur `permission-denied` schaltet auf Nur-Lesen; das meldet einmal eine Kurzmeldung statt des Banners.

## 16.12.2026 – Schichten pro Tag speichern
Eine Änderung an einem Tag schreibt nur noch diesen Tag (`entries.<Tag>`) ins Monatsdokument, nicht mehr den ganzen Monat. So gehen gleichzeitige Eingaben beider Handys nicht verloren. Das Format `monate/JJJJ-MM` bleibt gleich, darum keine Migration; Import, Zurückholen und «Jahr leeren» schreiben weiterhin ganze Monate.

## 16.12.2026 – Persönliche Werte nur in Firebase
Lohn, Pensum, Quellensteuer-Ende und Abrechnungswerte stehen nicht mehr im Code, sondern nur in `settings/main` (Firebase), im Speicher des Handys und im JSON-Export. Die Grundwerte im Code sind leer; die Git-Historie wird nicht umgeschrieben, weil das Repo privat ist.

## 16.12.2026 – Tests mit Vitest vor jedem Build
Der Rechenkern liegt in `src/rechnen.js` und wird mit Vitest geprüft (nur erfundene Werte). GitHub Actions führt die Tests vor dem Bau der APK aus; schlägt ein Test fehl, entsteht keine APK und kein Release.

## 16.12.2026 – Kein Branch-Schutz auf `main`
Branch-Schutz gibt es bei privaten Repos nur mit GitHub Pro. Yannic verzichtet darauf. Stattdessen gilt: Claude meldet einen PR erst als mergebar, wenn der Build grün ist, und Yannic mergt nur dann.

## 16.12.2026 – Navigation und Kacheln (Audit, Entscheidung 3)
Navigationsleiste unten mit drei Zielen: Monat, Jahr, Einstellungen. Der Tab «Ferien» entfällt, sein Inhalt kommt in «Jahr». Kacheln im Monat: Netto mit Auszahlung am 25. und am 10., dazu Zeitsaldo «bis heute» statt mit dem Soll des ganzen Monats.

## 16.12.2026 – Persönliche Werte nur aus dem aktuellen Code entfernen (Audit, Entscheidung 2)
Die persönlichen Lohnwerte werden aus `src/main.js` entfernt und liegen danach nur noch in Firestore. Die Git-Historie wird nicht umgeschrieben (nicht umkehrbar, Repo ist privat).

## 16.12.2026 – Alle Empfehlungen aus dem Audit übernommen
Yannic hat alle offenen Entscheide aus Abschnitt 5 von `docs/audit-2026-12.md` gemäss Empfehlung entschieden.

## 16.12.2026 – Web-App behalten, nach Audit umbauen
Payday bleibt eine Web-App mit Vite und Capacitor. Kein Neubau in Kotlin/Compose: Er würde Wochen dauern und die geprüfte Lohnberechnung gefährden. Die Vorlagen (`docs/ui-standards.md`, `docs/vorlagen/`) gelten sinngemäss; Compose-spezifische Teile (Kotlin-Signaturen, `ColorScheme`) werden in CSS-Variablen und JavaScript-Funktionen übersetzt.

## 16.12.2026 – Arbeiten über `main` und Pull Requests
`main` ist ab jetzt der Hauptstand. Jede Änderung kommt als PR, Yannic merged. Signierte Releases entstehen nur nach dem Merge auf `main`, nicht mehr bei jedem Push.

## 11.12.2026 – Zeitkonto exakt wie Coop
Tagessoll 7.40 h für jeden Werktag, Feiertage Mo–Sa als Tagessoll gutgeschrieben, Nacht-Zeitgutschrift 10 % pro Schicht auf ganze Minuten gerundet, Zeitkonto ab 1.9.2026 bei 0. Damit stimmen alle Tagessalden der Monatsjournale Sep–Nov 2026.

## 11.12.2026 – Aufgeräumte Oberfläche
Keine zusätzlichen Hinweistexte und keine zusätzlichen Felder in der App, ausser sie sind wirklich nötig.

## 11.12.2026 – 13. Monatslohn im November
Coop zahlt den 13. Monatslohn mit der Novemberabrechnung aus (Parameter `dreizehnterMonat` = 11).

## 11.12.2026 – APK als GitHub Release
Der Artifact-Speicher von GitHub war voll. Die signierte APK liegt darum als Release `build-N` im Repo.

## 23.10.2026 – Keystore nur in GitHub Secrets
Keine Offline-Sicherung des Keystores. Geht er verloren, muss die App einmal deinstalliert und neu installiert werden. Die Daten bleiben in Firebase erhalten, nur die lokale Farbwahl geht verloren. Im Audit vom 16.12.2026 bestätigt.

## 23.10.2026 – Firebase Live-Sync
Beide Personen sehen und bearbeiten dieselben Daten über Firebase (Anmeldung mit E-Mail und Passwort, Firestore). Kein Austausch per Datei.

## 23.10.2026 – Name und Icon
App-Name «Payday», App-ID `ch.payday.app`. Icon: dunkelblaues Quadrat, weisse Uhr, steigende Balken.
