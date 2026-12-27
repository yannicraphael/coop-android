# UI-Audit Pesito, Seite für Seite (27.12.2026)

Auftrag (Yannic, 27.12.2026): «Vollständiges UI-Audit, kritisch. Alles aufzeigen, was nicht schön dargestellt ist: Buttons, Dialogkacheln, Übergänge. Seite für Seite, Punkt für Punkt. Auch: was soll standardmässig ausgeklappt sein und was nicht.»

Grundlage: Code auf `main` (Stand Release build-97, nach PR 52) und Screenshots der App mit **erfundenen Daten** (Firebase durch eine Attrappe ersetzt), 393 × 852 px, hell und dunkel. Bilder «Heute / Neu» liegen in den Projektdateien unter `coop-android/audit-ui/`. Die «Neu»-Bilder sind Skizzen mit zusätzlichem CSS, kein fertiger Code.

Kennzeichnung: **[Code]** = im Code belegt, **[Bild]** = auf dem Screenshot sichtbar, **[Bewertung]** = Einschätzung, **[ASSUMPTION]** = nicht geprüft, auf dem Handy bestätigen.

---

## 1. Zusammenfassung (die 10 wichtigsten Befunde)

| Nr. | Befund | Seite | Priorität | Bild |
|---|---|---|---|---|
| UI1 | Hauptknöpfe und Kopfzeile sind im Dunkelmodus fast unsichtbar (Kontrast 1.05 : 1) | alle | **Critical** | `u2-dunkel-tag.png`, `d1-sheet-abmelden-dunkel.png` |
| UI2 | Kein Tipp-Feedback: kein gedrückter Zustand, Android zeigt sein eckiges Standard-Highlight | alle | High | – |
| UI3 | Geöffneter Tag: Art-Knöpfe liegen unter der Navigationsleiste, die Seite scrollt nicht nach; bei «Frei» stehen leere, gesperrte Zeitfelder da | Monat | High | `m1-tag-offen.png` |
| UI4 | Keine Übergänge: Dialog, Kurzmeldung und Klappblöcke erscheinen ruckartig | alle | Medium | – |
| UI5 | Dialog: «Leeren» sieht wie ein Nebenknopf aus, kein Griff, Knöpfe ungleich breit | Dialoge | Medium | `d1-sheet-leeren.png` |
| UI6 | «Nächste Einsätze» erscheint nur, weil die nächste Woche zugeklappt ist; Zeile liest sich verkehrt (Stunden vor Zeit) | Monat | Medium | `m4-monat-start.png` |
| UI7 | Doppelte dicke Summenlinien (Arbeitszeit, Brutto und Abzüge, Ferien) | Monat, Jahr | Medium | `u5-arbeitszeit.png`, `u5-jahr.png` |
| UI8 | «Abrechnung prüfen»: Silbentrennung «Sonntagsstun-den», Platzhalter «0.00» sieht aus wie ein Wert, «Zeitsaldo» zeigt das Zeitkonto ohne Vorzeichen | Monat | Medium | `m6-abrechnung.png` |
| UI9 | Daten-Knöpfe als einzelne Kästen, «Jahr leeren» als roter Kasten, Import in zwei Schritten mit plötzlich erscheinendem Knopf | Einstellungen | Medium | `e2-daten.png` |
| UI10 | Parameterfelder: Zahlen uneinheitlich («4500», «80.00», «0.5», «22680»), Felder und Ergebniszeilen nicht bündig | Einstellungen | Low | `e1-parameter.png` |

Dazu kleinere Punkte UI11 bis UI16 (Abschnitt 2) und die Tabelle zum Auf- und Zuklappen (Abschnitt 3).

---

## 2. Audit, Seite für Seite

### 2.1 Alle Seiten

**UI1 – Dunkelmodus: Hauptknöpfe und Kopfzeile verschwinden** (Kriterium 4 Farbe/Dark Mode)
- [Code] `.btn`, `.seg button.on` und der gedrückte Art-Knopf nutzen `--navy`. Im Dunkelmodus ist `--navy` `#0f1b2a`, die Fläche darunter `#161f2b`: Kontrast **1.05 : 1**. Die Kopfzeile (`--navy`) gegen den Hintergrund `#0d131b`: **1.07 : 1**.
- [Bild] Im Dialog «Abmelden» ist der Knopf «Abmelden» nur am Text erkennbar. Beim geöffneten Tag sieht man kaum, welche Art gewählt ist. In «Darstellung» ist «System» kaum hervorgehoben.
- Lösung: Im Dunkelmodus füllen Hauptknöpfe, gewählte Segmente und die gewählte Art mit `--accent` und dunkler Schrift. Die Kopfzeile bekommt eine feine Linie unten. Gilt für alle sechs Farbwelten, weil alle ein sehr dunkles `navy` haben.
- Priorität: **Critical** (eine Auswahl, die man nicht sieht, ist ein Bedienfehler).

**UI2 – Kein Tipp-Feedback** (Kriterium 3 und 6)
- [Code] In `style.css` gibt es kein `:active` und kein `-webkit-tap-highlight-color`. Knöpfe, Tageszeilen, Wochenköpfe und Monatszeilen reagieren beim Antippen nicht sichtbar.
- [ASSUMPTION] Android zeichnet dann sein eigenes, eckiges Highlight über die abgerundeten Knöpfe. Auf dem Handy prüfen.
- Lösung: Standard-Highlight ausschalten. Alle antippbaren Flächen bekommen beim Drücken eine leichte Tönung (z. B. 8 % Textfarbe), Knöpfe zusätzlich `transform: scale(.98)`.
- Priorität: High.

**UI4 – Keine Übergänge** (Kriterium 6)
- [Code] Animiert ist nur der kleine Pfeil der Klappblöcke (`transition: transform .15s`). Dialog (`.sheet`), Kurzmeldung (`.snack`), Klappinhalt, Tabwechsel und Monatswechsel springen.
- Lösung:
  - Dialog: Hintergrund blendet in 150 ms ein, die Kachel gleitet in 200 ms von unten hoch, beim Schliessen umgekehrt.
  - Kurzmeldung: gleitet 8 px hoch und blendet ein.
  - Klappblöcke: Inhalt blendet in 120 ms ein (keine Höhenanimation, die ruckelt in der WebView).
  - Tabwechsel: Inhalt blendet in 120 ms ein.
  - Alles ausgeschaltet, wenn auf dem Handy «Animationen entfernen» aktiv ist (`prefers-reduced-motion`).
  - Der Monatswechsel bleibt ohne Bewegung (Backlog Punkt 12, Empfehlung «Nein»).
- Priorität: Medium.

**UI11 – Kurzmeldung im Dunkelmodus** (Kriterium 4)
- [Code/Bild] Im Dunkelmodus ist die Kurzmeldung hell (`--snack-bg: var(--text)`), «Rückgängig» bleibt aber hellblau (`--accent` `#6fa3d6` auf `#e6edf5`): Kontrast **2.26 : 1**, zu schwach.
- Lösung: Im Dunkelmodus ist «Rückgängig» in `--mid` (dunkelblau), im Hellmodus in einem aufgehellten Akzent.
- Priorität: Medium. Bild `u4-snack-dunkel.png`.

**UI7 – Summenlinien doppelt und am falschen Ort** (Kriterium 3)
- [Bild] Unter «Arbeitszeit» stehen zwei dicke Linien direkt untereinander (Zeitsaldo, Zeitkonto). «Brutto und Abzüge» beginnt mit einer dicken Linie direkt unter dem Titel. Bei «Ferien» trennt eine dicke Linie «Bezogen» von «Rest».
- [Code] Jede Zeile mit `sum` bekommt `border-top: 2px solid var(--rule)`, auch wenn sie zuoberst steht oder direkt auf eine andere Summe folgt.
- Lösung: Pro Block höchstens eine dicke Linie vor dem Endergebnis. Folgt eine Summe auf eine Summe oder steht sie zuoberst, ist sie nur fett.
- Priorität: Medium.

### 2.2 Monat

**UI3 – Geöffneter Tag** (Kriterium 2 und 5)
- [Bild] Tippt man auf «So 27.», öffnet sich die Zeile, aber die Art-Knöpfe (Arbeit, Frei, Ferien, Krank, Unbez.) liegen unter der Navigationsleiste. Mit offener Tastatur ist noch mehr verdeckt.
- [Code] `tagOeffnen()` setzt nur den Fokus und scrollt nicht. Bei Frei, Ferien, Krank und Unbez. sind die Zeitfelder gesperrt (`disabled`), sehen aber aus wie leere, normale Felder.
- [Bild] Die offene Zeile zeigt nicht, wie man sie wieder schliesst (Antippen des Kopfs).
- Lösung: Nach dem Öffnen so weit scrollen, dass die ganze Zeile über der Navigationsleiste steht. Zeitfelder nur zeigen, wenn «Arbeit» gewählt ist. Rechts im Kopf der offenen Zeile ein Pfeil nach oben, wie bei den Klappblöcken.
- Priorität: High.

**UI6 – «Nächste Einsätze»** (Kriterium 1 und 3)
- [Bild] Am Sonntag 27.12. steht oben die Karte «Nächste Einsätze» mit einer Zeile «Di 29.12. · 8.00 h · 13:30–22:00». Die Stunden stehen klein und grau vor der Zeit, die Reihenfolge ist anders als in den Tageszeilen (Zeit links, Stunden rechts).
- [Code] Die Karte erscheint nur, wenn die nächste Schicht in einer zugeklappten Woche liegt. Am Wochenende ist das fast immer so, weil nur die laufende Woche offen ist.
- Lösung: Ab Freitag ist auch die Folgewoche offen (siehe Abschnitt 3). Damit ist die nächste Schicht direkt in den Tageszeilen sichtbar, die Karte fällt meist weg. Erscheint sie doch, dann im Aufbau der Tageszeilen: Datum, Zeit, Stunden rechts.
- Priorität: Medium.

**UI8 – Abrechnung prüfen** (Kriterium 3 und 5)
- [Bild] Silbentrennung mitten im Wort: «Sonntagsstun-den», «Abs.Entsch. Fe-rien / Feiertage». Das erste Feld zeigt «0.00» als Platzhalter, alle anderen «–»: «0.00» sieht aus wie ein eingetragener Wert.
- [Bild] Die Zeile heisst «Zeitsaldo», vergleicht aber das **Zeitkonto** (App-Spalte 88.54 bzw. im laufenden Monat 94.93, Kachel oben «Konto +113.17 h»). Ohne Vorzeichen.
- [Code] Der Block erscheint auch in künftigen Monaten, wo es noch keine Abrechnung gibt.
- Lösung: `hyphens` für die Postenspalte ausschalten (Umbruch nur zwischen Wörtern), Beschriftung «Abs.Entsch. Ferien», alle Platzhalter «–», Zeile «Zeitkonto» mit Vorzeichen. Block in künftigen Monaten weglassen.
- Priorität: Medium.

**UI12 – Leere Wochen zeigen «0.00 h»** (Kriterium 3)
- [Bild] Im Januar 2027 stehen vier Wochenköpfe mit «0.00 h». Das wirkt wie ein Fehler.
- Lösung: Woche ohne Einträge zeigt «–».
- Priorität: Low.

**UI13 – Kachel Netto in künftigen Monaten** (Kriterium 3)
- [Bild] Januar 2027: Unterzeile «25.: 2'851.65 · 10.: 0.00». Der Teil «10.: 0.00» ist Lärm.
- Lösung: Restzahlung 0 nicht zeigen.
- Priorität: Low.

### 2.3 Jahr

**UI14 – Kacheln und Monatstabelle** (Kriterium 3)
- [Bild] Kachel-Titel «NETTO INKL. DEZ»: abgekürzter Monat in Grossbuchstaben liest sich holprig. Besser «Netto bis Dez.» bzw. «Netto 2026», sobald das Jahr vollständig ist.
- [Bild] Monatstabelle: Kopfzeile grau hinterlegt direkt unter dem Kartentitel, zwei Kopfzeilen übereinander. Monate kleiner (13.5 px) als die Zeilen auf den anderen Seiten (15 px).
- Lösung: Tabellenkopf ohne graue Fläche, nur als kleine graue Beschriftung. Schrift der Monatszeilen wie in den anderen Listen.
- Priorität: Low.

Ferien und «Brutto und Abzüge»: siehe UI7.

### 2.4 Einstellungen

**UI9 – Daten** (Kriterium 3 und 6)
- [Bild] «Daten exportieren», «Daten importieren», «Sicherung zurückholen» sind je ein umrandeter Kasten, «Jahr 2026 leeren» ein roter Kasten mit zentriertem Text. Die Gruppen darüber sind dagegen Listenzeilen. Zwei verschiedene Bausteine auf einer Karte.
- [Code] «Importieren» braucht zwei Taps: Beim ersten erscheinen plötzlich ein Textfeld und ein zusätzlicher Knopf «Datei wählen», dazu eine Kurzmeldung mit Anleitung. Das Textfeld hat keine Beschriftung und ist im Code inline gestylt.
- Lösung: Alle Daten-Aktionen als Listenzeilen mit Pfeil, «Jahr leeren» als rote Textzeile zuunterst. «Daten importieren» öffnet einen Dialog mit «Datei wählen» und «Text einfügen», statt die Seite umzubauen. «Daten exportieren» zeigt den Text im selben Dialog.
- Priorität: Medium.

**UI10 – Parameterfelder** (Kriterium 3 und 5)
- [Bild] Zahlen uneinheitlich: «4500» ohne Rappen und Apostroph, «80.00» mit, «0.5 h», «22680» ohne Apostroph.
- [Bild] Felder enden 17 px vor dem rechten Rand (Platz für «%»/«h»), die berechneten Werte darunter am Rand: zwei rechte Kanten.
- [Code] `type="number"` erlaubt keinen Apostroph.
- Lösung: Beträge im App-Format (`4'500.00`, `22'680`), Stunden mit zwei Stellen. Ergebniszeilen bündig mit den Feldern.
- Priorität: Low.

**UI15 – Darstellung** (Kriterium 4)
- [Bild] In den Farbvorschauen ist das dritte Feld (Fläche) im Hellmodus weiss auf weiss, im Dunkelmodus ist das erste Feld (navy) fast schwarz auf schwarz. Man erkennt die Farbwelt nur am mittleren Feld.
- Lösung: Vorschau zeigt Kopfzeile, Akzent und Fläche mit sichtbarem Rand.
- Priorität: Low.

### 2.5 Dialoge (Bestätigungen)

**UI5 – Dialogkachel** (Kriterium 3 und 6)
- [Bild] «Leeren» ist ein roter Umriss, «Abbrechen» ein grauer Umriss: beide sehen gleich gewichtig aus, der gefährliche Knopf wirkt wie ein Nebenknopf. Knöpfe 120 px breit, rechtsbündig, mit Lücke links.
- [Bild] Titel mit Trennlinie wie eine Kopfzeile, kein Griff oben, der die Kachel als «von unten» erkennbar macht.
- Lösung: Gefährliche Aktion rot gefüllt mit weisser Schrift. Beide Knöpfe gleich breit über die ganze Kachel. Kleiner Griff oben, Titel ohne Linie, Titel 16 px. Einblenden wie in UI4.
- Priorität: Medium.

### 2.6 Anmeldung

**UI16 – Anmeldeseite** (Kriterium 3)
- [Bild] Kein App-Icon. «Pesito» als Titel, darunter klein «ANMELDEN», und der Knopf heisst nochmals «Anmelden».
- Lösung: Icon über dem Namen, die kleine Zeile «Anmelden» weg. Kommt selten vor, darum tief priorisiert.
- Priorität: Low. Bild `l1-login.png`.

### 2.7 Geprüft und in Ordnung

- Navigationsleiste: drei Ziele, 64 px hoch, aktives Ziel mit Farbe **und** Fettschrift.
- Tageszeilen geschlossen: ruhig, Zeiten tabellarisch, «offen» mit Balken **und** Text in der Wochenzeile.
- Heute: getönte Zeile mit Balken, hell und dunkel gut lesbar.
- Abweichungen in «Abrechnung prüfen»: Rot **mit** Vorzeichen, Übereinstimmung Grün **mit** ✓.
- Alle Felder und Knöpfe mindestens 48 px hoch.

---

## 3. Was standardmässig auf- oder zugeklappt sein soll

| Block | Heute | Empfehlung | Grund |
|---|---|---|---|
| Laufende Woche (Monat) | offen | **behalten** | Da wird erfasst. |
| Folgewoche (laufender Monat) | zu | **ab Freitag offen** | Die nächste Schicht steht dann in den Tageszeilen, die Karte «Nächste Einsätze» fällt meist weg (UI6). |
| «Frühere Wochen» | zu | behalten | Erledigt, nur die Wochensumme zählt. |
| Wochen in vergangenen Monaten | alle zu | behalten | Übersicht über die Wochensummen, Tage nur bei Bedarf. |
| Wochen in künftigen Monaten | alle zu | behalten | Meist leer. |
| Offener Tag | höchstens einer, schliesst beim Monatswechsel | behalten | – |
| Lohnberechnung | zu | behalten (entschieden 26.12.2026) | Kachel zeigt das Netto. |
| Arbeitszeit | zu | behalten (entschieden 26.12.2026) | Kachel zeigt den Saldo. |
| Abrechnung prüfen | zu, offen bei Abweichung | **zusätzlich offen im Vormonat, solange noch kein Wert eingetragen ist**; in künftigen Monaten ganz weg (UI8) | Im Vormonat kommt die Abrechnung, dann soll das Feld bereitstehen. |
| Merken über Monate | ein geöffneter Block bleibt in allen Monaten offen, bis die App neu startet | behalten | Wer vergleicht, blättert oft Monat für Monat. |
| Jahr: Brutto und Abzüge (Hochrechnung) | zu | behalten | Selten gebraucht. |
| Einstellungen: Parametergruppen, Darstellung, Daten | alle zu | behalten | Seite bleibt kurz, alles mit einem Tap erreichbar. |

---

## 4. Prüfung bestehender Entscheidungen

| Entscheidung | Einschätzung | Begründung | Bessere Alternative |
|---|---|---|---|
| Farbwelten mit dunklem `navy` als Knopffarbe auch im Dunkelmodus | **Anpassen** | Knöpfe und Auswahl im Dunkelmodus unsichtbar (UI1) | Im Dunkelmodus `accent` als Füllfarbe |
| Bestätigung als Kachel von unten (Brief Schritt 11) | Behalten, anpassen | Richtiges Muster, aber gefährliche Aktion zu schwach (UI5) | Rot gefüllt, gleich breite Knöpfe |
| Export als Textfeld (16.12.2026) | Behalten, anders zeigen | Kein Plugin nötig, aber das Textfeld baut die Seite um | Textfeld im Dialog statt in der Seite (UI9) |
| Daten-Knöpfe als Liste (Design-Brief Schritt 9) | **Anpassen** | Umgesetzt als Kästen, nicht als Listenzeilen | Listenzeilen wie die Gruppen darüber |
| Keine Bewegung beim Monatswechsel (Backlog 12) | Behalten | Wischen wechselt schnell, Bewegung bremst | – |
| «Nächste Einsätze» (Brief Schritt 12) | Behalten, seltener zeigen | Nur nötig, weil die Folgewoche zu ist | Folgewoche ab Freitag offen |

---

## 5. Skizze Neu (kurz)

Navigation, Seiten und Abläufe bleiben gleich. Es ändert sich nur das Aussehen und Verhalten der Bausteine:
- **Knöpfe:** drei Sorten. Hauptknopf gefüllt (hell: navy, dunkel: accent), Nebenknopf mit Umriss, gefährlich rot gefüllt. Alle mit gedrücktem Zustand.
- **Listenzeilen:** ein Baustein für Gruppen, Daten-Aktionen und Monate: 48 px, Text links, Wert oder Pfeil rechts.
- **Dialog:** Kachel von unten mit Griff, Ein- und Ausblenden.
- **Bewegung:** nur kurze Einblendungen (120–200 ms), aus bei «Animationen entfernen».

---

## 6. Entscheidungen für Yannic

1. **Umfang:** (a) UI1–UI10 bauen, UI11–UI16 in den Backlog *(Empfehlung)*; (b) alles von UI1 bis UI16; (c) nur UI1–UI3.
2. **Übergänge (UI4):** (a) kurze Einblendungen wie in Abschnitt 2.1 *(Empfehlung)*; (b) keine Bewegung, nur Tipp-Feedback.
3. **Auf- und Zuklappen:** (a) wie in Abschnitt 3 (Folgewoche ab Freitag offen, Abrechnung im Vormonat offen) *(Empfehlung)*; (b) alles bleibt wie heute.

Bilder zum Vergleichen: Projektdateien `coop-android/audit-ui/` (je links Heute, rechts Neu).
