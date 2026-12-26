# Audit Alltagstauglichkeit (26.12.2026)

Auftrag (`[AUDIT]`): Wie wird Payday noch alltagstauglicher, sinnvoll, aufgeräumt und übersichtlich? Kein App-Code.
Geprüfter Stand: `main` nach PR 39 (`b22b013`, Release build-84). Dateiname mit Zusatz, weil `audit-2026-12.md` belegt ist.

**Wie geprüft:** Testbuild mit erfundenen Daten (Sept.–Dez. 2026), Bildschirm 384 × 800 px, hell und dunkel, Datum Samstag 26.12.2026. Alle Beträge hier sind erfunden. Kein echtes Gerät, keine echten Daten.
**Markierungen:** [Belegt] = gemessen oder im Code gelesen. [Bewertung] = meine Einschätzung. `[ASSUMPTION]` = Annahme.

**Zu früheren Entscheiden:** Einige Befunde standen schon im Gesamtaudit (G-Nummern) und wurden am 23.12. nicht umgesetzt. Sie stehen hier wieder, weil der neue Auftrag genau danach fragt, und sind gekennzeichnet.

---

## 1. Zusammenfassung

| # | Befund | Prio |
|---|---|---|
| T1 | Der heutige Tag ist beim Öffnen oft nicht sichtbar: an 9 von 31 Tagen im Dezember, auf einem kleineren Bildschirm (700 px) an 15 | High |
| T2 | Jede Tageszeile zeigt drei Eingabefelder, auch wenn der Tag längst erfasst ist. Eine Woche sind 21 Kästchen | High |
| T3 | Freie Tage brauchen 2 Taps und stehen sonst als «offen» da (G4) | High |
| T4 | Der Monat ist rund 2,3 Bildschirme lang. Lohnberechnung und Arbeitszeit sind immer ganz offen | Medium |
| T5 | «Jahr» zeigt dieselben Summen bis zu dreimal, und die Monate lassen sich nicht antippen (G9) | Medium |
| T6 | Einstellungen: Das Auffälligste ist der seltenste Knopf («Daten exportieren»), die Farbwelten belegen rund die Hälfte eines Bildschirms | Medium |
| T7 | Zahlen, die nicht zusammenpassen: Karte Arbeitszeit im laufenden Monat (G5), Minussaldo in künftigen Monaten (G6) | Medium |
| T8 | «Nächste Einsätze» erscheint auch in vergangenen Monaten und schiebt dort alles nach unten (G7) | Low |
| T9 | Aus einem anderen Monat führt kein kurzer Weg zu heute zurück (G8) | Low |

**Gesamturteil [Bewertung]:** Die App rechnet gut und wirkt ordentlich, sie ist aber als **Formular** gebaut. Im Alltag gibt es zwei Fragen: «Was trage ich heute ein?» und «Wo stehe ich?». Die zweite beantworten die Kacheln sofort. Für die erste muss man an vielen Tagen zuerst scrollen und dann zwischen Kästchen suchen. Der grösste Gewinn liegt darum in der Wochenansicht, nicht in neuen Funktionen.

---

## 2. Audit

### T1 Heute ist nicht sichtbar (Kriterien 1, 2) – High
- **[Belegt]** Beim Start steht die Seite ganz oben. Darüber liegen die Kacheln, der Titel, «x von 31 Tagen erfasst» und jede frühere Woche als eigene Zeile. Für jeden Dezembertag gemessen: Bei 800 px Höhe liegt die heutige Zeile am 5., 6., 13., 19., 20., 25., 26., 27. und 31. unter der Navigation. Bei 700 px sind es 15 Tage. Heute ist zudem nirgends markiert.
- **Auswirkung:** Ausgerechnet gegen Ende der Woche und des Monats muss man zuerst scrollen und das Datum suchen.
- **Lösung:** Frühere Wochen in einer Zeile «Frühere Wochen» zusammenfassen (antippen öffnet sie). Titel und Zählzeile weglassen, denn «2 offen» steht schon bei der Woche. Heute dezent hinterlegen und mit einem Balken links markieren.

### T2 Tageszeile als Formular (Kriterien 3, 5) – High
- **[Belegt]** `renderMonat()` baut für jeden Tag zwei Zeitfelder und eine Auswahl, 63 px hoch, Feiertage rund 93 px. Bei einem erfassten Tag steht überall «Arbeit», was nichts sagt.
- **Auswirkung:** Erfasste und leere Tage sehen fast gleich aus. Man kann die Woche nicht auf einen Blick lesen und trifft beim Scrollen leicht ein Feld.
- **Lösung:** Ein erfasster Tag ist eine ruhige Textzeile: `Mo 21. | 13:00–22:00 | 8.50 h`. Antippen öffnet die Felder genau für diesen Tag, der Cursor steht im Beginn. Der Feiertag steht klein in derselben Zeile.
- **Nachteil, ehrlich:** Nur das Ende eines erfassten Tages zu korrigieren braucht 1 Tap mehr als heute. Der Zuschlag pro Tag («+ 11.22») erscheint erst beim Antippen; die Summe steht weiterhin in der Lohnberechnung.

### T3 Freie Tage und Vorschlag (Kriterium 5, früher G4) – High
- **[Belegt]** Ein freier Tag: Auswahl öffnen, «Frei» wählen = 2 Taps, bei 8–12 freien Tagen rund 20 Taps im Monat. Ohne Markierung bleibt der Tag orange «offen», auch Sonntage und Feiertage wie der 25.12.
- **Lösung:** Ein leerer Tag zeigt drei Knöpfe: **[↧ 06:00–14:30] [Frei] [⋯]**. Die zwei häufigsten Fälle brauchen je 1 Tap, «⋯» öffnet die Felder und die übrigen Arten (Ferien, Krank, Unbezahlt). Ein Feiertag ohne Schicht zählt nicht mehr als «offen».
- **Absicherung:** Nach dem Tippen erscheint die vorhandene Kurzmeldung mit «Rückgängig» (`snackbar(text, aktion)`), damit ein falscher Tap nichts kostet.
- **Datenmodell:** unverändert; es wird derselbe Eintrag geschrieben wie heute.

### T4 Langer Monat (Kriterien 1, 3) – Medium
- **[Belegt]** 1862 px Gesamthöhe bei 800 px Bildschirm. Lohnberechnung beginnt bei 1053 px, Arbeitszeit bei 1517 px, «Abrechnung prüfen» bei 1732 px. Netto, Vorauszahlung und Restzahlung stehen in Kachel **und** Karte.
- **Lösung:** Lohnberechnung und Arbeitszeit zuklappen wie «Abrechnung prüfen» heute schon. Der Monat passt dann auf etwa eineinhalb Bildschirme, und alle drei Blöcke liegen beieinander. Offene Blöcke bleiben offen, bis die App neu startet.
- **Zusatz:** Die Kachel Zeitsaldo zeigt als Unterzeile das Zeitkonto («Konto +133.63 h»). Diese Zahl ist im Alltag die wichtigere (Wie viele Überstunden habe ich?) und steht heute fast zuunterst.

### T5 Jahr mit Wiederholungen (Kriterium 6, teils G9) – Medium
- **[Belegt]** 1325 px, vier Karten. Das Netto des Jahres steht in Kachel, Tabelle und «Hochrechnung». «Bezug nach Monat» besteht im Test aus einer Zeile mit Werten und drei Zeilen mit Strichen. Die Monatszeilen reagieren nicht auf Antippen.
- **Lösung:**
  - Tabelle «Monate» mit Netto und Zeitsaldo; **Antippen öffnet den Monat**.
  - Ferien in zwei Zeilen: «Bezogen 5 von 25 Tagen» und «Rest». Krankheitstage nur zeigen, wenn es welche gibt.
  - «Hochrechnung» und «Bezug nach Monat» entfallen als eigene Karten. Brutto und Abzüge des Jahres bleiben als zugeklappter Block, nützlich zum Beispiel für die Steuererklärung `[ASSUMPTION]`.

### T6 Einstellungen (Kriterien 1, 3) – Medium
- **[Belegt]** 1483 px. «Daten exportieren» ist der einzige gefüllte Knopf der App, die sechs Farbwelten brauchen rund 340 px.
- **Lösung:** «Darstellung» und «Daten» werden je eine Zeile zum Aufklappen, «Darstellung» mit der aktuellen Wahl daneben. Export wird ein normaler Knopf. «Importieren» und «Datei wählen» werden ein Eintrag. Alles passt dann auf einen Bildschirm, und gefährliche Knöpfe liegen einen Tap tiefer.

### T7 Zahlen, die nicht aufgehen (Kriterium 6, G5 und G6) – Medium
- **[Belegt]** Dezember im Test: Ist 155.75 + Feiertage 13.12 − Soll 150.88 = +17.99, angezeigt wird «Zeitsaldo bis heute +27.98». Soll und Ist gelten für den ganzen Monat, der Saldo nur bis heute. Im leeren Januar 2027 zeigt die Kachel «–», die Karte aber −124.64.
- **Lösung:** Im laufenden Monat auch Soll und Ist bis heute zeigen, im künftigen Monat ohne Einträge «–». Die Rechenregeln bleiben unverändert, es ändert sich nur, welcher Zeitraum angezeigt wird.

### T8 «Nächste Einsätze» (G7) – Low
- **[Belegt]** Im November steht oben die Karte mit Schichten vom 26., 28. und 29. Dezember (rund 175 px). Schichten im Januar fehlen dafür Ende Dezember, weil `renderNaechste()` am Jahreswechsel abschneidet.
- **Lösung:** Nur im laufenden Monat zeigen und über den Jahreswechsel schauen.

### T9 Zurück zu heute (G8) – Low
- **[Belegt]** Drei Monate zurückgeblättert heisst dreimal vorwärts.
- **Lösung:** Antippen von «Monat» unten springt zum heutigen Monat, wenn «Monat» schon aktiv ist. Kein neuer Knopf.

**Geprüft, kein Handlungsbedarf:** dunkle Darstellung, Schriftgrössen, Höhe der Bedienelemente (48 px), untere Navigation, Kacheln oben, «Abrechnung prüfen», Wischen zwischen Monaten.

### Taps im Vergleich

| Aufgabe | Heute | Vorschlag |
|---|---|---|
| Schicht wie am Vortag | 1 | 1 |
| Freier Tag | 2 | **1** |
| Andere Zeiten eintragen | 1 + 8 Ziffern | 1 + 8 Ziffern |
| Ferien oder Krank | 2 | 2 |
| Nur das Ende korrigieren | 1 + 4 Ziffern | 2 + 4 Ziffern |
| Heute finden | bis 1× scrollen | sofort sichtbar |
| Vom Jahr in einen Monat | 1 + bis zu 11 | **1** |

---

## 3. Prüfung bestehender Entscheidungen

| Entscheidung | Einschätzung | Begründung | Bessere Alternative |
|---|---|---|---|
| Navigation unten mit 3 Zielen | Behalten | klar, mit dem Daumen erreichbar | – |
| Wochen zum Aufklappen | Anpassen | frühere Wochen verdrängen heute | «Frühere Wochen» als eine Zeile |
| Zeitfelder und Art immer sichtbar | **Verwerfen** | gut zum Tippen, schlecht zum Lesen | Textzeile, Felder erst beim Antippen |
| ↧ in der rechten Spalte (L1) | Anpassen | richtige Idee, aber klein und zweizeilig | breiter Knopf in der Mitte, daneben «Frei» |
| Kacheln Netto und Zeitsaldo | Behalten | beantworten die häufigste Frage | Zeitkonto als Unterzeile |
| Einstellungen: Daten-Knöpfe als Liste (L10) | Anpassen | fünf seltene Knöpfe immer sichtbar | zuklappen |
| Aufgeräumte Oberfläche (11.12.) | Behalten | dieser Vorschlag entfernt mehr, als er hinzufügt | – |
| Gesamtaudit: nichts umsetzen (23.12.) | Anpassen für G4–G9 | passt genau zum neuen Auftrag | T3, T5, T7–T9 |

---

## 4. Neues UX-Konzept (Skizze)

**Monat**
```
‹        Dezember 2026        ›
[ Netto 3'214.80 ] [ Zeitsaldo +27.98 h ]
[ 25.: … 10.: …  ] [ Konto +133.63 h    ]

› Frühere Wochen  1.–20.12.   2 offen
⌄ KW 52  21.–27.12.           38.12 h
  Mo 21.  13:00–22:00          8.50 h
  Mi 23.  Frei
▌ Do 24.  [↧ 06:00–14:30] [Frei] [⋯]
█ Sa 26.  13:00–22:00          8.50 h   ← heute
› KW 53  28.–31.12.           16.25 h

› Lohnberechnung
› Arbeitszeit
› Abrechnung prüfen
```
- In der Skizze (384 × 800 px) endet die ganze Woche samt nächster Woche 64 px über der Navigation. `[ASSUMPTION]` Bei 700 px Höhe passt sie bis auf die letzten ein bis zwei Zeilen.
- Vergangene Monate: alle Wochen einzeln zugeklappt wie heute.

**Jahr:** Kacheln, Monate zum Antippen, Ferien in zwei Zeilen, «Brutto und Abzüge» zugeklappt.
**Einstellungen:** Lohnparameter, Darstellung, Daten, Konto auf einem Bildschirm.

**Umfang [Bewertung]:** rund 6 kleine Schritte, je ein PR. Keine neue Dependency, keine Berechtigung, keine Änderung am Datenmodell. Vorschlag für die Reihenfolge: Tageszeile (T2, T3), Heute und frühere Wochen (T1), Blöcke zuklappen und Zeitkonto (T4, T7), Jahr (T5), Einstellungen (T6), Kleines (T8, T9).

---

## 5. Entscheidungen vor dem Brief

1. **Monat umbauen** (T1–T4, T7–T9): ruhige Tageszeilen, «Frei» mit 1 Tap, heute immer im Blick. Empfehlung: ja.
2. **Jahr und Einstellungen verschlanken** (T5, T6). Empfehlung: ja, nach dem Monat.
3. Kleinere Variante, falls der Umbau zu viel ist: Tageszeile bleibt, dazu kommen nur der Knopf «Frei», die Markierung von heute und «Frühere Wochen».

## 6. Nicht beurteilbar ohne Handy

- Bildschirmhöhe beider Handys und damit, wie oft heute wirklich verdeckt ist.
- Ob sie Schichten im Voraus einträgt oder erst danach; das bestimmt, ob künftige leere Tage dieselben Knöpfe zeigen sollen.
