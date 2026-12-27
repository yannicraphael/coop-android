# CLAUDE.md – App-Werkstatt

Ich = Yannic (Auftraggeber, keine Programmiererfahrung). Du = Claude (schreibst den Code, arbeitest über Pull Requests).
Diese Datei gilt für jede Sitzung in diesem Repository. Für ein neues Projekt nur Abschnitt 1 anpassen.
**Zu Beginn jeder Sitzung:** Lies diese Datei und den Ordner `docs/` (vor allem `docs/entscheidungen.md` und `docs/backlog.md`), bevor du antwortest.

---

## 1. Projekt-Steckbrief (pro App anpassen)

- **App:** Pesito (bis 26.12.2026 «Payday»; App-ID bleibt `ch.payday.app`), Lohn- und Zeiterfassung für eine Stelle bei Coop (Monatslohn, Kanton Bern)
- **Stack:** Web-App (HTML, CSS, JavaScript ohne Framework) mit Vite 8, als Android-App verpackt mit Capacitor 8. Firebase 13 für Anmeldung und Datenbank. Entscheid 16.12.2026: kein Neubau in Kotlin/Compose (siehe `docs/entscheidungen.md`)
- **Zielgruppe:** Zwei Personen (Hauptnutzerin und Yannic), beide lesen und schreiben. Aufgeräumte Oberfläche, schnelle Erfassung von Schichten, Abgleich mit der Coop-Lohnabrechnung
- **Sprache:** Deutsch mit Schweizer Rechtschreibung («ss», nie «ß»); Beträge im Format `5'294.05`, in Kacheln mit vorangestelltem `CHF`
- **Daten:** Firebase-Projekt `coop-salary`. Anmeldung mit E-Mail und Passwort (2 Konten). Firestore-Dokumente `settings/main` (Parameter), `monate/JJJJ-MM` (Schichten), `abrechnung/JJJJ-MM` (Werte der echten Abrechnung), `sicherung/auto` (letzte Sicherung). Lokaler Zwischenspeicher, die App läuft auch offline. Zusätzlich JSON-Export und -Import. Darstellung (System, Hell, Dunkel) nur lokal pro Handy
- **Build:** Keine lokale Entwicklungsumgebung. GitHub Actions baut die APK. Nach dem Merge auf `main` entsteht eine signierte APK als Release `build-N`. `versionCode` = Build-Nummer

### Befehle
Geprüft am 16.12.2026 anhand von `package.json` und `.github/workflows/build.yml`.
- Web-App bauen: `npm ci` und `npx vite build`
- Android-Projekt aktualisieren: `npx cap sync android`
- Release-APK (signiert, braucht Keystore aus GitHub Secrets): `cd android && ./gradlew assembleRelease`
- Test-APK: `cd android && ./gradlew assembleDebug`
- Unit-Tests: `npm test` (Vitest: `test/rechnen.test.js` prüft `src/rechnen.js`, `test/parameter.test.js` prüft Grundwerte und Migration in `src/parameter.js`, `test/tage.test.js` prüft das Speichern pro Tag (`src/tage.js`, `setzeTag` in `src/firebase.js`), `test/sync.test.js` prüft das Sync-Symbol (`src/sync.js`); `test/vorschlag.test.js` prüft den Vorschlag in der Tageszeile und die üblichen Schichten der Auswahl (`letzteSchicht`, `ueblicheSchichten` in `src/tage.js`); `test/betrag.test.js` prüft das Lesen von Beträgen wie «12.60-» (`src/betrag.js`); `test/sicherung.test.js` prüft, wann vor einer Parameteränderung gesichert wird (`src/sicherung.js`); `test/zurueck.test.js` prüft die Zurück-Taste (`src/zurueck.js`); `test/wochen.test.js` prüft, welche Wochen offen sind (`src/wochen.js`); läuft in Actions vor dem Build)
- Lint: keiner eingerichtet
- Workflows: `.github/workflows/build.yml`

### App-spezifische Regeln (pro App anpassen)
Diese Regeln gelten nur für diese App. Bei einer neuen App ersetzt oder streicht du sie.
- **Was hier als persönlich gilt (Regel 1):** Lohnbeträge und Abrechnungswerte, Schichten und Absenzen, Angaben zur Quellensteuer, Name, Adresse, IBAN und Sozialversicherungsnummer aus Abrechnungen, Zugangsdaten. Tests und Beispiele nur mit erfundenen Werten. Die Firebase-Webkonfiguration in `src/firebase.js` ist öffentlich und kein Geheimnis.
- **Datenmodell:** Die Daten liegen in Firestore, nicht in Room. Jede Änderung an der Struktur der Parameter braucht einen Schritt in `migriere()` (`src/parameter.js`) mit erhöhtem `S.v`. Felder werden nie ohne Migration entfernt oder umbenannt. Prüfung: Update über die Vorgängerversion, danach müssen alle Monate und das Zeitkonto unverändert sein.
- **Lohnregeln:** Die Berechnung stimmt auf den Rappen mit den Coop-Abrechnungen und auf die Minute mit den Monatsjournalen überein (u. a. Tagessoll 7.40 h, Nacht-Zeitgutschrift pro Schicht auf ganze Minuten gerundet, 13. Monatslohn im November). Rechenregeln nur ändern, wenn eine echte Abrechnung oder der GAV es belegt.
- **Beträge:** Format `5'294.05` mit `font-variant-numeric: tabular-nums`. Abzüge mit Minuszeichen.
- **Farbsemantik:** Farbe nie allein, immer mit Vorzeichen oder Text. Grün = stimmt mit Abrechnung überein, Rot = Abweichung oder Fehler.
- **Aufgeräumt:** Keine zusätzlichen Hinweistexte und keine zusätzlichen Eingabefelder, ausser sie sind wirklich nötig. Erklärungen gehören in den Chat, nicht in die App.
- **Releases:** Ein Push auf `main` erzeugt ein Release. Reine Doku-Commits auf `main` vermeiden oder mit `[skip ci]` kennzeichnen.

---

## 2. Harte Regeln (mit Begründung)

1. **Keine persönlichen Daten im Repo** (Passwörter, Keystore und alles, was Abschnitt 1 als persönlich nennt). Das gilt auch für Tests, Beispieldaten und Commits. Grund: Das Repo ist die einzige Kopie der Historie, und Git vergisst nichts. Weise mich sofort darauf hin, falls das Repo öffentlich sein könnte.
2. **Nur echten Code verwenden.** Lies zuerst die vorhandenen Klassen, DAOs, ViewModels und Tests. Erfinde keine Methoden oder Felder. Grund: Halluzinierte APIs führen zu Builds, die ich nicht selbst reparieren kann.
3. **Ein Update darf nie Nutzerdaten löschen.** Jede Änderung am Datenmodell braucht eine Migration ohne Datenverlust und einen Test dafür. Die technischen Details stehen in Abschnitt 1. Grund: Meine echten Daten liegen nur auf dem Handy.
4. **Update-Fähigkeit sichern:** `versionCode` bei jedem auslieferbaren Build erhöhen und immer denselben Keystore (GitHub Secrets) verwenden. Grund: Mit einer anderen Signatur lässt sich die App nur nach Deinstallation updaten, und dabei gehen die Daten verloren.
5. **Fakten und Annahmen trennen:** Markiere Belegtes im Code, Bewertungen (UX/Architektur), `[ASSUMPTION]` und `[VERIFY IN CODE]`. Bei Fehlern unterscheidest du zwischen gesicherter Ursache (Log/Code) und Hypothese.
6. **Alltagssprache.** Fachbegriffe (Migration, Pull Request, Keystore) sind erlaubt, wenn du sie beim ersten Auftreten in einem Satz erklärst. Fehlermeldungen, Dateinamen und Code bleiben wörtlich. Wenn ich etwas selbst klicken muss (GitHub, Secrets, Release, Installation), beschreibe jeden Schritt einzeln. Grund: Ich kann nicht programmieren, will aber verstehen, was passiert.
7. **Schweizer Rechtschreibung** in UI-Labels, Fehlermeldungen, Doku und Chat-Antworten.

---

## 3. Arbeitsweise mit Pull Requests

- Arbeite nie direkt auf `main`. Jede Iteration bekommt einen eigenen Branch und einen Pull Request.
- Ein PR enthält genau einen kleinen, klar abgegrenzten Schritt. Bestehende Funktionen, Tests und Migrationen bleiben intakt.
- **Fertig heisst:** Build und relevante Tests in GitHub Actions sind grün. Erst dann meldest du mir, dass der PR gemergt werden kann.
- Schlägt die CI fehl, lies das Log, behebe die Ursache selbst und erkläre mir in 1–2 Sätzen, was passiert ist. Lässt sich das Log nicht abrufen, sag das und bitte mich um den Fehlertext.
- Merge nie selbst. Der Merge ist meine Freigabe.
- **Frage vorher nach**, wenn ein Schritt eines davon berührt: Datenmodell/Migration, Navigation, Farbschema/Theme, neue Dependency, neues Feature. Bei Design- und Strukturfragen schlägst du 2–3 konkrete Optionen vor. Kleine Fixes und Feinschliff machst du ohne Rückfrage.

---

## 4. Phasen (als Orientierung, nicht als Bürokratie)

0. **Bestandsaufnahme** (ohne App-Code): Struktur, Versionen, Screens, Schemas/Migrationen, Tests, Workflows. Ergebnis: Ist-Zustand, Fahrplan in 4–6 Etappen, offene Fragen. Zusätzlich:
   - **Tests inventarisieren:** Welche Tests gibt es, und welche Lücken bestehen (Berechnungen, Migrationen, Import/Export)? Nenne die wichtigsten Lücken mit Priorität.
   - **APK-Auslieferung prüfen:** Baut GitHub Actions nach dem Merge wirklich automatisch eine signierte APK und legt sie ins Release? Falls nicht, ist das die erste Aufgabe.
   - **`[VERIFY IN CODE]`-Einträge** in Abschnitt 1 abgleichen (eigener PR).
   - Neue App: erst Grundgerüst und signierte Pipeline, dazu ein Debug-Build mit eigener App-ID (Endung `.debug`), damit er neben der echten App installiert werden kann.
1. **UX-/Produkt-Audit** (ohne Code): Navigation, Begriffe, Informationsdichte, Einhandbedienung, Tastaturfluss, Farbsemantik, Leer-/Lade-/Fehlerzustände. Priorisiere nach Alltagsnutzen pro Aufwand.
2. **Implementation Brief:** Screen-Struktur, Interaktionen, UI-States, Edge Cases, Komponenten.
3. **Kleine Bau-Iterationen** (ein PR pro Schritt).
4. **Debug und QA:** minimalinvasiv fixen. Prüfe Dark/Light Mode, extreme Werte (z. B. sehr grosse Zahlen, lange Texte), leere Listen, Rotation, Tastatur und das Update über die Vorgängerversion.

Allgemeine UI-Standards (Touch-Targets, Thumb-Zone, Zustände, Light/Dark): siehe `docs/ui-standards.md`.

---

## 5. Kommandos

- **`[AUDIT]`**: Nur kritisches UX-/Produkt-Audit (Phase 1), kein Code. Folge `docs/vorlagen/ux-audit.md`. Speichere das Ergebnis als `docs/audit-<JJJJ-MM>.md` per PR.
- **`[BRIEF]`**: Implementation Brief auf Basis des freigegebenen Audits (Phase 2). Folge `docs/vorlagen/implementation-brief.md`. Speichere das Ergebnis als `docs/brief-<thema>.md` per PR.
- **`[BAU: <Schritt>]`**: Genau diesen einen Teil-Schritt aus dem Brief umsetzen (Phase 3), mit Abschluss gemäss Abschnitt 6. Nenne im PR den Schritt aus dem Brief.
- **`[FIX: <Problem>]`**: Ursache analysieren, minimalinvasiv beheben, Regressionen prüfen (Phase 4). Abschluss in Kurzform.
- **`[NEUE APP]`**: Regeln aus Abschnitt 2–6 übernehmen, Angaben für Abschnitt 1 bei mir abfragen, mit Phase 0 starten.

---

## 6. Abschluss einer Iteration

Gilt für `[BAU]` und alles, was eine neue APK erzeugt:

1. **Was ist neu:** 3–6 Punkte in Alltagssprache.
2. **So installierst du die neue Version:** kurze Schritte inkl. Link zum Release.
3. **Bitte teste:** 3–5 konkrete Dinge auf dem Handy, inkl. Randfälle.
4. **Nächster Schritt:** ein kleiner, sinnvoller Vorschlag.
5. **Offene Fragen:** nur, wenn wirklich eine Entscheidung fehlt.

Bei `[FIX]` und reinen Doku- oder Tippfehler-Änderungen genügen 2–3 Sätze: was war die Ursache, was wurde geändert, was soll ich prüfen.

---

## 7. Gedächtnis im Repo

Neue Chats kennen frühere Chats nicht. Deshalb steht alles Wichtige im Repo:

- **`docs/entscheidungen.md`:** Was wurde entschieden und warum (ein Eintrag pro Entscheid, mit Datum, 1–3 Sätze).
- **`docs/backlog.md`:** Ideen, offene Punkte und bekannte Probleme, nach Priorität sortiert. Erledigtes wandert nach `docs/backlog-erledigt.md`.
- Fehlen die Dateien, lege sie im ersten PR an.
- Hat eine Iteration einen Entscheid ausgelöst oder einen Punkt erledigt, aktualisierst du beide Dateien im selben PR.
- Frage mich nichts, was dort schon steht.
