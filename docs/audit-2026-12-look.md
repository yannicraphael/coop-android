# Audit Look & Charakter (27.12.2026)

Frage von Yannic: Pesito sieht hier und da wie eine Buchhaltungs-App aus. Wie wird sie liebevoller und moderner?
Nur Stil, keine neuen Funktionen und keine neuen Felder. Grundlage: `main` nach PR 55. Bilder mit erfundenen Werten in den Projektdateien unter `coop-android/audit-look/`.

## 1. Warum Pesito nach Buchhaltung aussieht

Bewertung (UX), aus den Screenshots und `src/style.css` abgeleitet:

| # | Ursache | Wo im Code |
|---|---|---|
| K1 | Dunkelblauer Balken über die ganze Breite oben, wie bei Bank-Apps | `header.top` mit `--kopf-bg:var(--navy)` |
| K2 | Kachel-Titel in Grossbuchstaben mit Sperrung («NETTO», «ZEITSALDO») wirken wie ein Kontoauszug | `.kpi .l{text-transform:uppercase}` |
| K3 | Jede Zeile hat eine graue Trennlinie, jede Karte einen grauen Rand: das liest sich wie ein Tabellenblatt | `.day`, `.card`, `table.yr` mit `border` |
| K4 | Kalenderwochen als graue Balken wie Gruppenzeilen in Excel | `details.wk > summary{background:var(--surface2)}` |
| K5 | Summenlinie in Navy, 2 px, wie eine Bilanz | `.row.sum`, `--rule` |
| K6 | Eine Schicht ist nur Text «13:30–22:00». Früh, Spät oder Nacht erkennt man erst beim Lesen | `tagZustand()` in `src/main.js` |
| K7 | Kühle Grau-Blau-Fläche, Systemschrift ohne Eigenart, alle Zahlen gleich fett | Tokens in `style.css`, `THEMES` |

Was gut ist und bleibt: klare Struktur, grosse Tippflächen, Zahlen im Format `3'519.55`, Farbe nur mit Text. Das Problem ist die Oberfläche, nicht der Aufbau.

## 2. Drei Stilrichtungen

Alle drei ändern nur CSS (Farben, Formen, Schrift). Navigation, Felder und Rechnung bleiben gleich. Bild: `1-stilrichtungen-monat.png`.

**A – Ruhig & weich.** Kein Balken oben, der Monat steht gross auf der Fläche. Karten ohne Rand mit weichem Schatten, grössere Rundungen, keine Linien zwischen den Tagen. «Heute» als runde Fläche, «offen» als Punkt beim Datum. Aktiver Navigationspunkt mit Pille hinter dem Symbol. Systemschrift bleibt.
- Pro: kleinster Schritt, wirkt sofort moderner. Contra: bleibt eher nüchtern, «liebevoll» kaum.

**B – Warm & persönlich (Empfehlung).** Alles aus A, dazu:
- runde, freundliche Schrift (Nunito, in die App eingebaut, rund 40 KB, offline),
- leicht warme Fläche statt Grau-Blau,
- Netto als farbige Kachel, Zeitsaldo daneben weiss,
- jede Schicht als kleine farbige Pille mit Symbol: ☀ Früh (gelb), Abendsonne Spät (orange), ☾ Nacht (lila). Nie Grün oder Rot, damit die Farbsemantik (Grün = stimmt, Rot = Fehler) bleibt; die Uhrzeit steht immer in der Pille,
- im Jahr ein dünner Balken unter jedem Netto, damit die Monate vergleichbar werden.
- Pro: erkennt man auf einen Blick, wirkt persönlich, Dunkelmodus funktioniert (Bild 2). Contra: am meisten Arbeit (etwa 3 PR), neue Schriftdatei.

**C – Kräftig.** Farbverlauf Lila-Blau oben, Kacheln aus Milchglas darauf, Hauptknöpfe mit Verlauf.
- Pro: am «modernsten» auf den ersten Blick. Contra: wirkt wie eine Neobank, also wieder Finanz-App; viel Farbe passt schlecht zu den sechs Farbwelten; der Verlauf widerspricht dem Entscheid L3 (keine farbigen Kopfbalken).

Verworfen: Monat als Kalendergitter. Sieht verspielter aus, macht das Erfassen aber langsamer (kleine Felder, Schichten nicht lesbar) und wäre eine Änderung der Navigation.

## 3. Konflikte mit früheren Entscheiden

- **L3, Kartentitel als Text (16.12.2026):** A und B halten ihn ein. Die farbige Netto-Kachel in B ist eine Kachel, kein Kopfbalken. C widerspricht ihm.
- **Navy-Kopfzeile (Design-Brief):** A und B entfernen sie. Die Statusleiste des Handys nimmt dann die Hintergrundfarbe an (`applyTheme()`).
- **Farbwelten:** Die warme Fläche in B muss pro Farbwelt aus deren Farben gemischt werden, sonst passt sie nur zu «Standard». Die Netto-Kachel nimmt `navy` und `accent` der gewählten Farbwelt.
- **Neue Abhängigkeit:** Die Schrift in B ist entweder eine kopierte Schriftdatei (Lizenz OFL, frei) oder das npm-Paket `@fontsource-variable/nunito`. Empfehlung: Datei kopieren, kein neues Paket.
- **Neutrale Eingabefelder (L7):** bleibt in allen drei Richtungen.

## 4. Zu entscheiden

1. Richtung: A, B (empfohlen) oder C.
2. Bei B: Schicht-Pillen mit Symbol ja/nein (das ist der grösste Unterschied zu A).

Danach folgt ein kurzer `[BRIEF]` mit den Bauschritten.
