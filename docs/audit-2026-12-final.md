# Schlussprüfung Payday (Dezember 2026)

Auftrag vom 17.12.2026 (`[AUDIT]`): Entsprechen Layout und Design einer modernen App? Welche wichtigen Features fehlen? Hat sich an der Lohnlogik gemäss GAV etwas verändert?
Geprüfter Stand: `main` nach PR 33 (alle Schritte aus `docs/brief-umbau.md` und `docs/brief-design.md`). Es wird kein App-Code geändert.

**Grundlage**
- Code in `src/`, Tests in `test/` (73 Tests, alle grün am 17.12.2026), Doku in `docs/`.
- Screenshots aus einem Testbuild mit erfundenen Daten (Firebase durch eine Attrappe ersetzt), 360 px breit, hell und dunkel. Echte Daten wurden nicht angezeigt.
- Vergleich des Rechenkerns mit dem Stand vor dem Umbau (Commit `a08167f`, 11.12.2026). Das ist der Stand, der mit den Abrechnungen Oktober und November und den Monatsjournalen September bis November übereinstimmte.

Markierungen: **[Belegt]** = im Code oder Test geprüft. **[Bewertung]** = Einschätzung. `[ASSUMPTION]` = Annahme. `[VERIFY]` = muss mit echten Daten oder einer Abrechnung bestätigt werden.

---

## 1. Zusammenfassung

| # | Befund | Teil | Priorität |
|---|---|---|---|
| R1 | Lohnlogik unverändert: alter und neuer Rechenkern liefern bei über 1 Mio. Vergleichen exakt dieselben Werte | Logik | – (gut) |
| N1 | Quellensteuer-Tarif gilt nur für 2026. Ab Januar 2027 rechnet die App mit der Tabelle 2026 weiter | Feature | **High** |
| R2 | Sonntage/Feiertage 75 % (die ersten 6) und Nachtgrenze 24 werden nicht gerechnet (bekannt, Backlog F5) | Logik | Medium |
| S1 | Graue Nebentexte im hellen Modus knapp unter der Mindest-Lesbarkeit (Kontrast 3.9–4.4 statt 4.5) | Design | Medium |
| S2 | Knöpfe wie «Daten importieren» sehen grau und damit deaktiviert aus | Design | Medium |
| N2 | Vor dem 1. Januar die Lohnparameter 2027 prüfen (Ferienanspruch, Lohn) | Feature | Medium |
| S3 | Eingabefelder der Lohnparameter und der Hell/Dunkel-Schalter nur 34 px hoch | Design | Low |
| S4 | Zeitsaldo mit Bindestrich «-20.27», Abzüge mit echtem Minus «−362.45» | Design | Low |

**Gesamturteil [Bewertung]:** Payday entspricht heute einer modernen, aufgeräumten Android-App. Die Grundstruktur (Navigationsleiste unten mit drei Zielen, fixe Kopfzeile, Kacheln, Karten mit Texttiteln, Kurzmeldungen unten, Bestätigungen im Sheet, Hell/Dunkel, Ziffern bündig) ist auf dem Stand aktueller Apps. Es braucht keinen weiteren Umbau. Offen sind nur Feinheiten (S1–S4) und ein wichtiger Punkt für das neue Jahr (N1).

---

## 2. Teil A: Layout und Design

### Was gut ist [Belegt mit Screenshots und Messung]
- **Navigation:** 3 Ziele unten (Monat, Jahr, Einstellungen), aktives Ziel mit Farbe **und** Fettschrift, im Daumenbereich.
- **Erfassen:** Tageszeile mit Beginn, Ende, Art und ↧-Vorschlag in einer Zeile. Alle Bedienelemente auf Monat und Jahr sind mindestens 44 × 44 px; im Monat keines kleiner (automatisch gemessen).
- **Hierarchie:** 2 Kacheln oben (Netto, Zeitsaldo), darunter Zeiterfassung, Lohnberechnung, Arbeitszeit, «Abrechnung prüfen» zugeklappt. Schrift in 5 Stufen, kleinste 12 px.
- **Dunkler Modus:** Alle gemessenen Texte erreichen den empfohlenen Kontrast (≥ 4.5).
- **Farbe nie allein:** «1 offen», «Prüfen», ✓/Differenz, Vorzeichen bei Saldi. Entspricht `CLAUDE.md`.
- **Beträge:** Format `3'019.90`, `CHF` vorangestellt in Kacheln, Ziffern bündig.

### S1 – Graue Nebentexte im hellen Modus zu blass (Medium)
- **Kriterium:** Lesbarkeit, Accessibility.
- **Befund [Belegt]:** Die Farbe `--muted` (Palette Standard `#6b7a8c`) erreicht auf Weiss 4.39 und auf den grauen Kopfzeilen der Tabellen und Wochen 3.90. Empfohlen sind mindestens 4.5. Betroffen sind 12-px-Texte: Kachel-Beschriftungen, «bis heute», «19 von 31 Tagen erfasst», Wochentage, Tabellenköpfe in «Jahr». Die Farbe `--warn` («1 offen») hat 3.68. Die anderen hellen Paletten liegen auf Weiss knapp darüber, auf Grau ebenfalls darunter (4.2–4.4).
- **Auswirkung:** Bei Sonne oder kleiner Displayhelligkeit schwer lesbar, genau bei den kleinsten Texten.
- **Lösung:** `--muted` und `--warn` in den 6 hellen Paletten je eine Stufe dunkler (Ziel ≥ 4.5 auch auf `--surface2`, z. B. Standard `#5a6878`, Warnung `#94600b`). Dunkle Paletten unverändert. Kleiner CSS-Schritt ohne Einfluss auf Logik oder Daten.

### S2 – Nebenknöpfe sehen deaktiviert aus (Medium)
- **Kriterium:** Konsistenz der Komponenten, Zustände.
- **Befund [Belegt]:** In Einstellungen haben «Daten importieren», «Datei wählen», «Sicherung zurückholen», «Auf Standard zurücksetzen» und «Abmelden» graue Schrift (`--muted`). Sie wirken dadurch ausgegraut. Ein wirklich deaktiviertes «Sicherung zurückholen» (ohne Sicherung) unterscheidet sich kaum davon.
- **Lösung:** Nebenknöpfe mit normaler Textfarbe `--text`, nur deaktivierte Knöpfe grau und mit reduzierter Deckkraft.

### S3 – Kleine Eingabefelder in Lohnparameter und Darstellung (Low)
- **Befund [Belegt]:** Die Felder in den Lohnparametern und die Schalter System/Hell/Dunkel sind 34 px hoch statt 48 px (`docs/ui-standards.md`).
- **Bewertung:** Diese Felder werden selten benutzt, darum nur Low. Wenn S1/S2 gemacht werden, im selben Schritt auf 48 px heben.

### S4 – Zwei verschiedene Minuszeichen (Low)
- **Befund [Belegt]:** Abzüge in der Lohnberechnung nutzen das echte Minus «−362.45», Saldi und Zeitkonto den Bindestrich «-20.27» (`std()` in `src/main.js`).
- **Lösung:** In der Anzeige von `std()`/`sgn()` den Bindestrich durch «−» ersetzen. Nur Darstellung.

### Nicht empfohlen
- **Schwebender Plus-Knopf (FAB):** Nicht nötig, weil jeder Tag direkt in seiner Zeile erfasst wird. Ein FAB wäre ein zusätzlicher Tap.
- **Weitere Hinweistexte oder Diagramme:** Widerspricht dem Entscheid «Aufgeräumte Oberfläche» vom 11.12.2026.

---

## 3. Teil B: Lohnlogik gemäss GAV

### R1 – Rechenkern unverändert (geprüft, kein Handlungsbedarf)

**Methode [Belegt]:**
1. Der Rechenteil aus `src/main.js` im Stand `a08167f` (vor dem Umbau, abgeglichen mit den Abrechnungen Okt/Nov 2026) wurde unverändert neben den heutigen `src/rechnen.js` gestellt.
2. Beide wurden mit denselben Parametern und Schichten gefüttert: 115 Durchläufe mit zufälligen, erfundenen Daten (Schichten zu allen Tageszeiten, Ferien, Krankheit, Unbezahlt, unvollständige Schichten, Jahresparameter 2027, Historie, Sonderzahlungen, Quellensteuer-Ende) über die Jahre 2026–2028, plus die Importdatei vom Oktober (nur lokal, keine Werte notiert).
3. Verglichen wurden jeder Monat (alle Beträge, Stunden, Soll, Saldo, Vorauszahlung, Restzahlung), jeder Tag (Stunden, Zuschläge, Feiertag), das Zeitkonto und die Jahreswerte.

**Ergebnis:** 1'236'765 Vergleiche, **0 Abweichungen**. Die Tests in `test/rechnen.test.js` wurden seit ihrer Einführung nur ergänzt; kein bestehender Erwartungswert wurde geändert.

**Gespeicherte Parameter:** Seit PR 9 stehen die persönlichen Werte nicht mehr im Code. Die App mischt beim Laden `Object.assign({}, DEFAULTS, gespeichert)`, gespeicherte Werte gewinnen. Die Migration auf `v 8` (11.12.2026) hat die vollständigen Parameter nach Firebase geschrieben, darum fehlt dort kein Feld. `[VERIFY]` siehe Abschnitt 6, Punkt 1.

**Regeln im Code, einzeln geprüft [Belegt in `src/rechnen.js`]:**

| Regel | Quelle | Im Code |
|---|---|---|
| Abendzuschlag 20 % von 20–23 Uhr, nur wenn die Schicht nach 21:30 endet | GAV Art. 37 | `splitStunden`: `b > 21.5` |
| Nacht 23–6 Uhr: 25 % Geld + 10 % Zeitgutschrift | GAV Art. 37.1 | `zNacht` 0.25, `zNachtZeit` 0.10 |
| Zeitgutschrift Nacht pro Schicht auf ganze Minuten gerundet | Monatsjournale Sep–Nov | `monatsDaten`: `Math.round(… * 60) / 60` |
| Sonn-/Feiertag: alle Stunden zum Sonntagssatz, nur der höchste Zuschlag | GAV Art. 37.2, 39.1 | `tagDaten`: `istSoFt` |
| Zuschlag = Stunden (2 Stellen) × Ansatz, auf 5 Rappen | Abrechnungen | `r5(r2(abend) * satzAbend())` |
| Tagessoll 7.40 h je Werktag Mo–Fr, Feiertag Mo–Sa als Tagessoll gutgeschrieben | Monatsjournal, Coop-Planung | `tagStunden`, `ftMF + ftSa` |
| Feiertag in den Ferien ist kein Ferientag | GAV Art. 41.2 | `ftRedTag` |
| Pauschal 30 Min Pause pro Schicht | Monatsjournale | `pause` 0.5 |
| 13. Monatslohn = 1/12 der Grundlöhne, mit der Novemberabrechnung | GAV Art. 45, Abrechnung Nov | `dreizehnter`, `dreizehnterMonat` 11 |
| AHV/ALV/NBU/KTG je auf 5 Rappen, PK fix aus Parametern, Quellensteuer nach Brutto-Stufe | Abrechnungen | `abzuege` in `monatsDaten` |
| Vorauszahlung ohne Zuschläge ab dem 16. und ohne Abs.Entsch. Ferien | Abrechnungen Okt/Nov | `vorBrutto` |
| Zeitkonto ab 1.9.2026 bei 0 | Monatsjournal Sep | `zeitkontoAb` |

### R2 – 75 % Sonntagszuschlag und Nachtgrenze nicht gerechnet (Medium, bekannt)
- **Befund [Belegt]:** Die Parameter `grenzeNaechte` (24) und `grenzeSonntage` (6) gibt es, sie werden aber nicht verwendet. Die App rechnet Sonn- und Feiertage immer mit 50 % und jede Nacht mit 25 % Geld + 10 % Zeit. Laut GAV gelten 75 % für die ersten 6 Sonn-/Feiertage im Jahr und 35 % bar bis 24 Nächte (Backlog F5).
- **Bewertung:** Okt/Nov stimmen trotzdem auf den Rappen, weil dort keine Fälle vorkamen bzw. Coop die Nachtarbeit als dauernd behandelt. Sobald ein Sonntag oder Feiertag gearbeitet wird, könnte die App zu tief liegen. «Abrechnung prüfen» zeigt das dann rot.
- **Empfehlung:** Nicht auf Verdacht bauen (Regel in `CLAUDE.md`: nur mit Beleg). Bei der ersten Abrechnung mit Sonntags- oder Feiertagsarbeit vergleichen und dann gezielt umsetzen.

### R3 – Offene Annahme Dezember (Low)
- `[VERIFY]` Der Samstag-Feiertag 26.12.2026 wird mit 7.40 h gutgeschrieben (wie in der Coop-Planung). Mit dem Monatsjournal Dezember bestätigen.

---

## 4. Teil C: Wichtige fehlende Features

Nur Punkte mit echtem Nutzen im Alltag. Alles andere bleibt weg, damit die App schlicht bleibt.

### N1 – Quellensteuer-Tarif pro Jahr, Tarif 2027 (High)
- **Befund [Belegt]:** `TARIF` in `src/rechnen.js` ist eine einzige Tabelle (Kanton Bern 2026). `steuersatz()` kennt kein Jahr. Der Parameter `qstBis` lässt die Quellensteuer noch bis Mitte 2027 laufen, also rechnet die App Januar bis Juni 2027 mit dem Tarif 2026.
- **Warum wichtig:** Die Tarife ändern sich jedes Jahr. Die ESTV meldet, dass der Kanton Bern die Tarifdatei 2027 am 14.12.2026 geliefert hat ([ESTV Quellensteuer](https://www.estv.admin.ch/de/quellensteuer)). Weichen die Sätze ab, stimmen Netto, Vorauszahlung und Abgleich ab Januar nicht mehr.
- **Lösung:** Tabelle pro Jahr (`TARIF[2026]`, `TARIF[2027]`), `steuersatz(brutto, jahr)`. Ein Jahr ohne eigene Tabelle nimmt die letzte frühere. Reine Codeänderung, kein neues Feld, keine Migration. Test: 2026 bleibt identisch (Vergleich wie R1), 2027 mit den neuen Stufen.
- **Voraussetzung:** Die Berner Tabelle 2027 für den Tarif, den die Abrechnung zeigt. `[VERIFY]` Der Tarifcode steht auf der Abrechnung. Prüfen, ob die Tabelle 2027 schon als PDF auf der Seite der Steuerverwaltung Bern liegt; sonst mit der Januarabrechnung nachtragen.

### N2 – Lohnparameter 2027 kontrollieren (Medium, keine Programmierung)
- **Befund [Belegt]:** Jahreswerte erben vom Vorjahr (`paramsFuer`). Der Ferienanspruch 2026 ist als Sonderwert für das Eintrittsjahr hinterlegt (`ferienJahr`), ab 2027 gilt `ferienTage`.
- **Lösung:** Vor dem 1.1.2027 in Einstellungen › Lohnparameter › 2027 Lohn, Pensum und Ferien prüfen. Die AHV/IV/EO- und ALV-Sätze bleiben 2027 gleich ([KPMG Factsheet 2027](https://assets.kpmg.com/content/dam/kpmgsites/ch/pdf/aps-social-security-factsheet-2027-de.pdf.coredownload.inline.pdf)).

### Bewusst nicht vorgeschlagen [Bewertung]
| Idee | Warum nicht |
|---|---|
| Erinnerung «Schichten eintragen» | Braucht ein neues Plugin und Berechtigungen; Nutzen klein |
| Abs.Entsch. Ferien automatisch | Die Formel von Coop ist nicht bekannt; Eingabe von Hand reicht |
| Export als Datei, Diagramme, Statistik | Bereits entschieden (16.12.2026) bzw. widerspricht «aufgeräumt» |
| Schichten über Mitternacht | Kommt bei den Coop-Öffnungszeiten kaum vor `[ASSUMPTION]`; wäre eine Änderung am Datenmodell |
| Debug-Build `.debug` (Backlog) | Weiter sinnvoll für Tests, aber kein Alltagsnutzen; bleibt Low |

---

## 5. Prüfung bestehender Entscheidungen

| Entscheidung | Einschätzung | Begründung |
|---|---|---|
| Web-App mit Capacitor statt Neubau | Behalten | Optisch auf Augenhöhe mit nativen Apps; der geprüfte Rechenkern bleibt |
| Navigation unten, 3 Ziele | Behalten | Daumenbereich, klar |
| Export als Textfeld | Behalten | Firebase und Sicherung decken den Alltag ab |
| Grosse Systemschrift übersprungen | Behalten | Wird nicht genutzt |
| Rechenregeln nur mit Beleg ändern | Behalten | Darum R2 erst mit Abrechnung; N1 ist durch die neue Tabelle belegt |

---

## 6. Entscheidungen und Prüfungen für Yannic

1. **Kurzprüfung mit echten Daten (2 Minuten):** In der App Oktober und November öffnen, «Abrechnung prüfen» aufklappen. Stehen überall grüne ✓, ist die Logik auch mit den echten Daten bestätigt.
2. **N1 Quellensteuer 2027 bauen?** Empfehlung: **Ja, als nächster Schritt**, sobald die Berner Tabelle 2027 vorliegt (Tarifcode von der Abrechnung).
3. **S1–S4 als ein kleiner Feinschliff-PR?** Empfehlung: **Ja, S1 und S2 zusammen, S3 und S4 im selben PR**, weil alles nur CSS bzw. Anzeige ist.
