# Audit Layout und Design – Dezember 2026

Auftrag: `[AUDIT]` vom 16.12.2026, gezielt Gesamtlayout und Design nach Abschluss des Umbaus (Brief Schritte 1–12, Stand `main` nach PR 18).
Vorlage: `docs/vorlagen/ux-audit.md`. Kein App-Code in diesem Schritt.

**Grundlage:** Build von `main`, im Browser (Chromium) mit **erfundenen Werten** gerendert: 393 × 851 px hell und dunkel (Standard), Salbei dunkel, 360 × 740 px, Querformat 851 × 393 px, Schrift 130 % (angenähert über CSS-Zoom, `[VERIFY ON DEVICE]` mit echter Android-Systemschrift). Ohne Anmeldung, daher ohne Sync-Zustände.
Kennzeichnung: **Fakt** = im Code oder Screenshot gesehen, **Bewertung** = meine Einschätzung.

---

## 1. Zusammenfassung (priorisiert)

| # | Befund | Prio |
|---|---|---|
| L1 | Leere Tage sind doppelt so hoch, weil der ↧-Knopf eine eigene Zeile hat, auch für künftige Tage. Die offene Woche braucht dadurch über einen Bildschirm. | High |
| L2 | Zwei Zeitsalden auf demselben Screen: Kachel «−6.72 h bis heute» und Karte Arbeitszeit «Zeitsaldo Monat −41.76». | High |
| L3 | Jede Karte hat einen farbigen Balken als Kopf, in zwei Blautönen ohne Bedeutung. Das wirkt schwer und lenkt von den Zahlen ab. | Medium |
| L4 | «Abrechnung prüfen» ist ein langes Formular (8 grosse gelbe Felder), der App-Wert steht klein darunter. Der Vergleich ist mühsam. | Medium |
| L5 | Orange hat drei Bedeutungen (offen, unvollständig, Feiertag/Sonntag). Rot und Orange mischen sich in derselben Zeile. | Medium |
| L6 | Ergebnisspalte der Tageszeile bei 360–430 px in 10.5–11.5 px, zu klein zum Ablesen. | Medium |
| L7 | Zwei Eingabe-Stile: Zeitfelder weiss, alle anderen Felder gelb. | Low |
| L8 | 14 verschiedene Schriftgrössen im CSS, trotz Tokens. | Low |
| L9 | Grosse Systemschrift: Wochenkopf und Kachel-Notiz brechen um. | Low |
| L10 | Einstellungen: «Daten»-Knöpfe verteilen sich unruhig auf 3 Zeilen, «Eigene Werte 2026» ist unklar. | Low |

**Gesamturteil (Bewertung):** Struktur und Navigation sind nach dem Umbau gut (3 Tabs, Kopf mit ‹ ›, Kacheln, Wochen). Die Schwächen liegen jetzt im Feinlayout des Monats: zu viel Höhe pro Tag, zu viel Farbe in Kopfzeilen, zwei konkurrierende Saldi. Jahr-Screen und Dark Mode sind in Ordnung.

---

## 2. Audit

### A. Monat

#### L1 – ↧-Knopf auf eigener Zeile (Kriterium 2, 3, 5) – **High**
- **Fakt:** Für jeden leeren Arbeitstag steht der Vorschlag «↧ 14:00–22:30» in einer zweiten Zeile, 48 px hoch (`.day .out.vs`, `src/style.css`; `src/main.js` Tageszeilen). Das gilt auch für künftige Tage. Eine leere Tageszeile ist damit ca. 115 px hoch statt ca. 64 px. Im Screenshot (393 px) zeigt die offene Woche nur 4 Tage pro Bildschirm.
- **Auswirkung:** Mehr Scrollen genau beim häufigsten Vorgang (Schicht erfassen). Künftige Tage voller gestrichelter Knöpfe wirken unruhig.
- **Lösung:** Den ↧-Knopf in die rechte Ergebnisspalte setzen, die bei leeren Tagen ohnehin leer ist (gleiche Zeile, 48 px hoch, ca. 100 px breit). Optional nur bis heute + 7 Tage zeigen.

#### L2 – Zwei Zeitsalden (Kriterium 3, 6) – **High**
- **Fakt:** Kachel «Zeitsaldo −6.72 h, bis heute»; Karte Arbeitszeit «Zeitsaldo Monat −41.76» (ganzer Monat gegen volles Soll) und «Zeitkonto +39.52».
- **Auswirkung:** Zwei verschiedene Zahlen unter fast gleichem Namen auf einem Screen. Man muss wissen, was «bis heute» bedeutet.
- **Lösung:** Im laufenden Monat in der Karte Arbeitszeit ebenfalls «bis heute» rechnen und so beschriften («Zeitsaldo bis heute»), oder die Zeile «Zeitsaldo Monat» im laufenden Monat weglassen. Vergangene Monate bleiben wie heute. Keine Änderung an Rechenregeln, nur an der Anzeige.

#### L4 – «Abrechnung prüfen» als Formular (Kriterium 3, 5) – **Medium**
- **Fakt:** 8 Felder à 104 × 48 px, gelb hinterlegt, je mit «App: …» in 12 px unter der Bezeichnung und der Differenz unter dem Feld. Bei 360 px über 700 px hoch.
- **Auswirkung:** App-Wert und Abrechnungswert stehen nicht nebeneinander. Der eigentliche Zweck (stimmt es?) ist schwer zu überblicken.
- **Lösung:** Kompakte Tabelle mit 3 Spalten: Posten | App | Abrechnung (Feld). Die Zeile bekommt rechts ✓ (grün) oder die Differenz mit Vorzeichen (rot). Felder bleiben 48 px hoch, die Höhe sinkt um ca. ein Drittel.

#### L5 – Farbsemantik Orange/Rot (Kriterium 4) – **Medium**
- **Fakt:** Orange (`--warn`) steht für «offen» (Balken links, Wochenkopf), «Unvollständig/Ende fehlt» (Text), Feiertag-Badge und Sonntag in «Nächste Einsätze». Die Zeile 14.12. hat einen roten Balken (Fehler) mit orangem Text «Unvollständig».
- **Bewertung:** Regel aus CLAUDE.md: Rot = Abweichung oder Fehler. Unvollständig ist im Wochenkopf als «prüfen» (rot) gezählt, im Text aber orange.
- **Lösung:** Unvollständig in Rot wie der Balken. Orange nur für «offen». Feiertag-Badge neutral (Umriss in Textfarbe gedämpft).

#### L6 – Kleine Schrift in der Tageszeile (Kriterium 3) – **Medium**
- **Fakt:** Unter 430 px: Ergebnis 11.5 px fett, Details («5.50 N · 2.50 Ab», «+ 13.45») 10.5 px (`@media (max-width:430px)`).
- **Lösung:** Mindestens 12 px für Details und 13 px für die Stunden. Platz entsteht, wenn die Zeitfelder von 60 auf 56 px und die Art-Auswahl von 80 auf 72 px schrumpfen (Inhalt «Arbeit» passt), oder wenn Details erst bei Tap auf die Zeile erscheinen. Vorschlag: nur Stunden und Zuschlag in der Zeile, die N/Ab/Na-Aufteilung weglassen (steht in der Lohnberechnung).

### B. Ganze App

#### L3 – Farbige Kartenköpfe (Kriterium 3, 4) – **Medium** (Farbschema, nur nach Entscheid)
- **Fakt:** Jede Karte hat einen vollflächigen Kopf in Navy oder Mittelblau (`.card > h2`, `.card > h2.dark`), Text 12 px in Grossbuchstaben. Der Wechsel zwischen den zwei Blautönen folgt keiner Regel, die man sieht. Dazu kommt der Navy-Kopf der App. Auf dem Monat sind es 4 farbige Balken, in den Einstellungen 4.
- **Auswirkung:** Die Balken sind das Auffälligste auf dem Screen, wichtiger wirken als Netto oder Stunden. Im Dunkelmodus hebt sich das Mittelblau stark ab.
- **Lösung (Optionen siehe Abschnitt 5):** Kartentitel als Text auf der Kartenfläche (fett, 14 px, normale Schreibweise), Farbe nur noch im App-Kopf, in der Navigation und bei Knöpfen. Dies war im ersten Audit als D5 vorgemerkt.

#### L7 – Zwei Eingabe-Stile (Kriterium 6) – **Low**
- **Fakt:** Zeitfelder und Art-Auswahl: Kartenfarbe mit grauem Rand. Parameter, Abs.Entsch. und Abgleich: gelber Hintergrund (`input.inp`).
- **Bewertung:** Gelb sagt «hier kannst du eingeben». Das gilt für die Zeitfelder genauso. Einheitlich wäre ruhiger.
- **Lösung:** Ein Stil für alle Felder. Vorschlag: Kartenfarbe mit Rand, gelb weg (Felder sind als Felder erkennbar). Alternative: alle gelb.

#### L8 – Viele Schriftgrössen (Kriterium 3) – **Low**
- **Fakt:** 14 verschiedene `font-size`-Werte in `src/style.css` (10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 15, 16, 19, 22, 24, 26 px), obwohl Tokens `--fs-xs` bis `--fs-xl` existieren.
- **Lösung:** Auf 5 Stufen zurückführen (12 / 13.5 / 15 / 16 / 22 px). Ohne sichtbaren Bruch, wenn zusammen mit L6 gemacht.

#### L9 – Grosse Systemschrift (Kriterium 3) – **Low** `[VERIFY ON DEVICE]`
- **Fakt (angenähert, 130 %):** Wochenkopf bricht um («KW / 51», «1 / prüfen»), Kachel-Notiz «25.: … · 10.: …» auf 2 Zeilen, Erfassungsstand auf 2 Zeilen. Nichts wird abgeschnitten.
- **Lösung:** Im Wochenkopf Datum «14.–20.12.» bei wenig Platz ausblenden, Zähler als Symbol mit Zahl. Erst nach Test auf dem Handy.

#### L10 – Einstellungen (Kriterium 1, 6) – **Low**
- **Fakt:** «Daten»: 5 Knöpfe unterschiedlicher Breite auf 3 Zeilen, «Sicherung zurückholen» deaktiviert sehr blass. «Lohnparameter» zeigt «Eigene Werte 2026» ohne Erklärung. Darstellung steht zuoberst.
- **Lösung:** Daten-Knöpfe als Liste in voller Breite (je 48 px), gleiche Reihenfolge wie heute. «Eigene Werte» weglassen oder als «Werte für 2026 gesetzt» nur, wenn das angezeigte Jahr keine eigenen Werte hat. Reihenfolge: Lohnparameter, Daten, Darstellung, Konto (Bewertung: Darstellung ändert man einmal).

### C. Was gut ist (behalten)
- Navigation unten, Kopf mit ‹ Monat Jahr ›, Wischen.
- Kacheln Netto (mit 25./10.) und Zeitsaldo, Beträge bündig, Format `3'075.55`.
- Jahr-Screen: Tabelle mit fixierter erster Spalte, Ferienblock, Summenlinien. Keine Befunde ausser L3.
- Dunkelmodus und Farbwelten: lesbar, Kontraste ausreichend (Sichtprüfung).
- Querformat: funktioniert, Kopf und Leiste nehmen zusammen ca. 30 % der Höhe. Akzeptabel, da selten gebraucht.

---

## 3. Prüfung bestehender Entscheidungen

| Entscheidung | Einschätzung | Begründung | Bessere Alternative |
|---|---|---|---|
| ↧-Vorschlag als eigene Zeile (Schritt 9) | **Anpassen** | Kostet die Hälfte der Höhe jedes leeren Tags. | In die rechte Spalte (L1). |
| Lohnberechnung und Arbeitszeit immer offen unter den Wochen | Behalten | Kurz, nützlich, unten nicht im Weg. | – |
| «Abrechnung prüfen» einklappbar (Schritt 10) | Behalten, Inhalt **anpassen** | Einklappen ist richtig, das Innere zu lang. | Tabelle (L4). |
| 6 Farbwelten × hell/dunkel | Behalten | Funktioniert, Pflegeaufwand nur bei neuen Farbrollen. | – |
| Zeitsaldo neutral mit Vorzeichen (Schritt 8) | Behalten | Richtig umgesetzt. | – |
| Kartenköpfe farbig (Ur-Design) | **Anpassen** | Visuell lauter als die Inhalte. | L3. |

---

## 4. Skizze (nach Entscheid)

```
┌ ‹  Dezember 2026  › ──────────────┐  Navy (bleibt)
│ [Netto CHF 3'075.55] [Saldo −6.72]│
│ Zeiterfassung          15/31 · 3 offen
│ › KW 50   7.–13.12.        40.00 h│
│ ⌄ KW 51  14.–20.12.  1 prüfen 8.00│
│ 14.12 Mo [06:00][--:--][Arbeit] Ende fehlt (rot)
│ 15.12 Di [--:--][--:--][Arbeit] [↧ 14:00–22:30]
│ 16.12 Mi [--:--][--:--][Frei  ]          Frei
│ Lohnberechnung  (Titel als Text, ohne Balken)
│ Arbeitszeit     (Zeitsaldo bis heute)
│ › Abrechnung prüfen  (Tabelle Posten | App | Abrechnung | ✓/±)
└ [Monat] [Jahr] [Einstellungen] ───┘
```

Umsetzung in kleinen PRs, Reihenfolge nach Nutzen pro Aufwand: L1 → L2 → L5+L6 → L4 → L3+L7+L8 (nach Entscheid) → L10 → L9 (nach Gerätetest).

---

## 5. Entscheidungen für Yannic

1. **Kartenköpfe (L3, Farbschema):**
   a) Titel als Text ohne Farbbalken, Farbe nur im App-Kopf und in der Navigation (**Empfehlung**, **entschieden 16.12.2026**).
   b) Balken behalten, aber alle in einer Farbe und schmaler.
   c) So lassen.
2. **↧-Vorschlag (L1):**
   a) In die rechte Spalte derselben Zeile, für alle leeren Tage (**Empfehlung**, **entschieden 16.12.2026**).
   b) Wie a), aber nur bis 7 Tage nach heute.
   c) So lassen.
3. **Eingabefelder (L7):**
   a) Alle Felder neutral (Kartenfarbe mit Rand), gelb weg (**Empfehlung**, **entschieden 16.12.2026**).
   b) Alle Felder gelb, auch die Zeitfelder.
   c) So lassen.
