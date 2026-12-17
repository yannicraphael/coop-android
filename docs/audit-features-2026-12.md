# Audit: Mögliche Erweiterungen für Payday (Dezember 2026)

Auftrag (17.12.2026): Features prüfen, welche die App sinnvoll aufwerten. Nur Bewertung, kein App-Code.
Stand: `main` nach PR 36. Grundlage: Code in `src/`, `docs/entscheidungen.md`, `docs/backlog.md`, frühere Audits.

Markierung: **[Belegt]** = im Code geprüft, **[Bewertung]** = Einschätzung, `[ASSUMPTION]` = Annahme, `[VERIFY]` = muss Yannic oder die Abrechnung bestätigen.

Massstab für jede Idee:
- Spart sie im Alltag Zeit oder verhindert sie Fehler? (Erfassen, Abgleich mit der Abrechnung)
- Bleibt die App aufgeräumt? (Entscheid 11.12.2026: keine zusätzlichen Hinweistexte, keine zusätzlichen Felder ohne echten Bedarf)
- Bleibt die Lohnberechnung unberührt? (Rechenregeln nur mit Beleg aus Abrechnung oder GAV)
- Funktioniert sie für beide Personen über Firebase, ohne Play Store?

---

## 1. Zusammenfassung und Empfehlung

| Nr | Erweiterung | Nutzen | Aufwand | Risiko | Empfehlung |
|---|---|---|---|---|---|
| X1 | Ferien und Absenzen für mehrere Tage auf einmal | Hoch | Klein–Mittel | Niedrig | **Bauen (1. Wahl)** |
| X2 | Abgeglichene Monate im Jahr mit ✓ | Mittel | Klein | Niedrig | **Bauen (2. Wahl)** |
| X3 | Dienstplan schneller übernehmen | Hoch, falls machbar | Offen | Mittel | **Erst abklären** |
| X4 | Woche wie Vorwoche übernehmen | Mittel | Klein | Niedrig | Nur, wenn die Schichten oft gleich sind |
| X5 | Schichten in den Handy-Kalender | Mittel | Mittel | Mittel | Später, braucht neues Plugin |
| X6 | Jahreswerte für den Lohnausweis | Niedrig–Mittel | Klein | Niedrig | Später, einmal pro Jahr |
| X7 | Startbildschirm-Widget «Nächste Schicht» | Mittel | Hoch | Mittel | Nicht jetzt |
| X8 | App-Sperre mit Fingerabdruck | Niedrig | Mittel | Niedrig | Nicht empfohlen |

Dazu zwei Prüfungen an der Lohnlogik, die keine Features sind, aber die Genauigkeit betreffen (Abschnitt 3): P1 Pause bei kurzen Schichten, P2 GAV-Grenzen 75 % und 35 % (schon im Backlog).

**Empfehlung [Bewertung]:** Als Nächstes **X1** bauen, danach **X2**. Beide brauchen kein neues Feld in der Oberfläche, keine Änderung am Datenmodell und keine neue Abhängigkeit. Für **X3/X4** zuerst klären, wie deine Freundin den Dienstplan von Coop bekommt.

---

## 2. Die Erweiterungen im Detail

### X1 – Ferien und Absenzen für mehrere Tage auf einmal (High)
- **Ist [Belegt]:** Die Art (Arbeit, Ferien, Krank, Frei, Unbez.) wird pro Tag in einer Auswahl gesetzt (`renderMonat`, `src/main.js`). Zwei Wochen Ferien heissen heute bis zu 14 einzelne Auswahlen, verteilt auf 2–3 Wochenblöcke, die man je einzeln aufklappen muss.
- **Vorschlag:** In der Art-Auswahl eine zusätzliche Option «Mehrere Tage …». Sie öffnet das bestehende Sheet (wie bei den Bestätigungen) mit «Von», «Bis» und «Art». Ein Tipp auf «Übernehmen» setzt alle Tage im Bereich. Bestehende Arbeitszeiten in diesem Bereich werden vorher im Sheet genannt («3 Tage mit Schichten werden überschrieben»).
- **Warum so:** Kein neuer Knopf und kein neues Feld im Monat; das Sheet erscheint nur, wenn man es braucht.
- **Technik [Belegt]:** Geschrieben wird pro Tag mit dem vorhandenen `saveTag()`/`setzeTag`; das Format von `monate/JJJJ-MM` bleibt gleich, **keine Migration**. Über einen Monatswechsel hinweg (z. B. 28.12.–8.1.) werden zwei Monatsdokumente beschrieben.
- **Lohnlogik:** unverändert. Ferien an Sa/So zählen wie heute nicht (`rechnen.js`: nur Werktage).
- **Risiko:** Niedrig. Fehlbedienung lässt sich mit «Sicherung zurückholen» oder einem zweiten Bereich «Arbeit» rückgängig machen. Test: Bereich über Monatsgrenze, Bereich mit Feiertag, Bereich mit vorhandenen Schichten.

### X2 – Abgeglichene Monate im Jahr mit ✓ (Medium)
- **Ist [Belegt]:** Ob ein Monat mit der Abrechnung übereinstimmt, sieht man nur im Monat selbst unter «Abrechnung prüfen» (`abgleich()`). Die Abgleichwerte sind schon in `abrechnung/JJJJ-MM` gespeichert.
- **Vorschlag:** In der Tabelle «Monate» im Screen «Jahr» steht neben dem Monatsnamen ein grünes **✓**, wenn alle eingetragenen Abrechnungswerte stimmen, und ein rotes **≠**, wenn etwas abweicht. Ohne eingetragene Werte steht nichts.
- **Nutzen:** Auf einen Blick sehen, welche Monate geprüft sind und wo noch etwas offen ist, z. B. vor dem Lohnausweis.
- **Technik:** Nur Anzeige, keine neue Spalte (Zeichen beim Monatsnamen, damit die Tabelle bei 360 px Breite passt), keine neuen Daten. Farbe immer zusammen mit Zeichen (Regel Farbsemantik).
- **Risiko:** Niedrig. `abgleich()` hängt heute am angezeigten Monat (`ANSICHT`) und müsste dafür Jahr und Monat als Angabe bekommen; das ist eine kleine Umstellung mit Test.

### X3 – Dienstplan schneller übernehmen (Abklärung)
- **Ist [Belegt]:** Jede Schicht wird von Hand mit Beginn und Ende erfasst; ↧ schlägt die übliche Schicht des Wochentags vor (`vorschlagSchicht`).
- **Idee:** Wenn Coop den Einsatzplan in einer Form liefert, die sich kopieren lässt (Text, Kalenderdatei, Export aus einer Planungs-App), könnte Payday ihn einlesen: einfügen, Vorschau, übernehmen. Das wäre die grösste Zeitersparnis beim Erfassen.
- `[VERIFY]` **Wie bekommt deine Freundin ihren Dienstplan?** (Papier am Aushang, Foto, PDF, App von Coop, Kalender?) Davon hängt ab, ob das überhaupt geht. Ein Foto oder Papier auszulesen ist **nicht** empfohlen: hoher Aufwand, fehleranfällig, und die Bilder würden an einen fremden Dienst gehen.
- **Risiko:** Mittel. Ein Fehler beim Einlesen schreibt falsche Zeiten; darum nur mit Vorschau vor dem Übernehmen.

### X4 – Woche wie Vorwoche übernehmen (Medium, bedingt)
- **Vorschlag:** Im aufgeklappten Wochenblock einer leeren Woche ein Knopf «Wie Vorwoche», der Beginn, Ende und Art der Vorwoche übernimmt. Feiertage bleiben Feiertage.
- **Nutzen:** Nur gross, wenn die Schichten von Woche zu Woche oft gleich sind. `[ASSUMPTION]` Im Detailhandel wechseln die Pläne häufig; dann bringt ↧ pro Tag fast gleich viel. Darum nur bauen, wenn du bestätigst, dass sich die Wochen oft gleichen.
- **Aufwand:** Klein. Gleiche Technik wie X1, keine Migration.

### X5 – Schichten in den Handy-Kalender (Low)
- **Vorschlag:** Knopf in Einstellungen › Daten, der die Schichten eines Monats als Kalenderdatei (`.ics`) an die Kalender-App übergibt. So sieht man Schichten neben privaten Terminen, auch beim Partner.
- **Hürde [Belegt]:** In der verpackten App funktioniert ein Datei-Download nicht; deshalb wurde am 16.12.2026 entschieden, den Export als Textfeld zu lassen und **keine zusätzlichen Plugins** einzubauen. Für X5 bräuchte es ein Teilen-Plugin von Capacitor (neue Abhängigkeit, eine Abhängigkeit ist fremder Code, den die App mitbringt).
- **Bewertung:** Praktisch, aber ein Bruch mit dem Entscheid vom 16.12.2026. Erst, wenn X1–X3 erledigt sind und der Wunsch bleibt.

### X6 – Jahreswerte für den Lohnausweis (Low)
- **Ist [Belegt]:** «Jahr» zeigt Brutto und Netto pro Monat und eine **Hochrechnung** fürs ganze Jahr (Sozialabzüge, Pensionskasse, Quellensteuer).
- **Vorschlag:** Ist das Jahr vollständig erfasst, heisst der Block «Jahreswerte» statt «Hochrechnung» und zeigt die echten Summen. So kann man im Januar/Februar den Lohnausweis von Coop damit vergleichen.
- **Nutzen:** Einmal pro Jahr. Die Summe der Quellensteuer ist nützlich, falls eine nachträgliche Veranlagung beantragt wird `[VERIFY]` (Frist in der Regel 31. März des Folgejahres, beim Steueramt Bern prüfen).
- **Aufwand:** Klein, kein neues Feld. Kein Abgleichfeld für den Lohnausweis, damit «Jahr» schlank bleibt.

### X7 – Startbildschirm-Widget «Nächste Schicht» (nicht jetzt)
- Ein kleines Feld auf dem Startbildschirm mit der nächsten Schicht und dem Netto des Monats.
- **Hürde:** Muss als eigener Android-Teil (Kotlin) neben der Web-App gebaut werden, mit eigener Datenübergabe. Hoher Aufwand, und ein Fehler dort kann den Build brechen. Die Kachel «Nächste Einsätze» in der App deckt den Bedarf grösstenteils.

### X8 – App-Sperre mit Fingerabdruck (nicht empfohlen)
- Lohndaten sind persönlich, aber das Handy ist bereits gesperrt, und die Anmeldung bei Firebase schützt die Daten auf dem Server. Ein zusätzlicher Fingerabdruck bei jedem Öffnen bremst das schnelle Erfassen. Braucht ein neues Plugin.

---

## 3. Prüfungen an der Lohnlogik (keine Features)

Diese Punkte ändern nichts, solange keine Abrechnung oder kein Monatsjournal es belegt (Regel «Lohnregeln»).

### P1 – Pause bei kurzen Schichten `[VERIFY]`
- **Fakt [Belegt]:** `splitStunden()` in `src/rechnen.js` zieht von **jeder** Schicht pauschal den Parameter `pause` ab (heute 30 Min), auch bei einer kurzen Schicht von z. B. 4 Stunden.
- **Frage:** Hat deine Freundin Schichten unter etwa 5½ Stunden? Falls ja: Steht auf dem Monatsjournal bei solchen Tagen auch eine Pause von 30 Minuten? Wenn nicht, rechnet die App dort 30 Minuten zu wenig Arbeitszeit. Bisher stimmten die Journale Sep–Nov, darum ist das nur eine Prüffrage, kein bekannter Fehler.

### P2 – 75 % für die ersten Sonn-/Feiertage, 35 % bar bis 24 Nächte (Backlog, Medium)
- Bleibt wie im Backlog: erst ändern, wenn eine Abrechnung mit Sonntags- oder Nachtzuschlag den Satz zeigt.

---

## 4. Bewusst nicht vorgeschlagen [Bewertung]

| Idee | Warum nicht |
|---|---|
| Erinnerung «Schichten eintragen» | Bereits abgelehnt (Schlussprüfung): neues Plugin und Berechtigungen, kleiner Nutzen |
| Abrechnung per Foto auslesen | Hoher Aufwand, fehleranfällig, persönliche Daten gingen an einen fremden Dienst |
| Diagramme und Statistiken | Widerspricht «aufgeräumt» (Entscheid 11.12.2026) |
| Notiz pro Tag | Zusätzliches Feld in jeder Tageszeile; bisher kein Bedarf genannt |
| Anzeige «zuletzt geändert von» | Zwei Personen, die sich absprechen; mehr Text ohne Alltagsnutzen |
| Schichten über Mitternacht, geteilte Schichten | Änderung am Datenmodell; nur, wenn es tatsächlich vorkommt `[VERIFY]` |

---

## 5. Prüfung bestehender Entscheidungen

| Entscheidung | Einschätzung | Begründung |
|---|---|---|
| Aufgeräumte Oberfläche (11.12.2026) | Behalten | X1 und X2 halten sich daran: kein neues Feld, Sheet nur bei Bedarf, ✓ statt Spalte |
| Export als Textfeld, keine Plugins (16.12.2026) | Behalten | Darum X5 und X7 zurückgestellt |
| Rechenregeln nur mit Beleg | Behalten | P1 und P2 sind Fragen, keine Änderungen |
| Debug-Build `.debug` (Backlog) | Behalten, Low | Würde dieselben Firebase-Daten verwenden; für X1/X2 nicht nötig, weil die Tests ohne Firebase laufen |

---

## 6. Entscheidungen für Yannic

1. **Was soll gebaut werden?** Empfehlung: **X1** (mehrere Tage auf einmal), danach **X2** (✓ im Jahr). Jedes als eigener `[BAU]`-Schritt mit eigenem PR.
2. **Wie bekommt deine Freundin den Dienstplan, und gleichen sich die Wochen oft?** Davon hängen X3 und X4 ab.
3. **Gibt es kurze Schichten unter etwa 5½ Stunden?** Falls ja, bitte bei der nächsten Gelegenheit die Pause auf dem Monatsjournal ansehen (P1).
