# Backlog

Stand 30.12.2026. Erledigte Punkte und die alten Audits mit den Kürzeln (UI, T, G, O) wurden am 30.12.2026 aus `docs/` entfernt und stehen in der Git-Historie (Stand `1740bc4`).
Status: **offen** = Yannic entscheidet, **gewählt** = wird gebaut, **nein** = kommt nach `entscheidungen.md`.

## A. Zur Entscheidung

| Nr. | Was sich ändert | Nutzen | Aufwand | Empfehlung | Status |
|---|---|---|---|---|---|
| **Daten** | | | | | |
| 9 | Mehrere Sicherungen statt nur der letzten (G3) | gross, aber selten | mittel | Später | offen |
| **Feinschliff** | | | | | |
| 10 | Schnellerer Start (O5); zuerst auf dem Handy messen | klein | klein | Später | offen |
| 11 | Programmpakete aktualisieren (O6) | klein | klein | Später | offen |
| 12 | Kurze Bewegung beim Monatswechsel (O7, Geschmack) | klein | klein | Nein | offen |

Punkte 1 bis 8 sind am 26.12.2026 gebaut worden. Punkte 13 bis 23 (UI-Audit) sind am 27.12.2026 gebaut worden. Punkte 24 bis 27 (Look) sind am 27.12.2026 gebaut worden. Punkt 9 wurde am 23.12.2026 schon einmal abgelehnt (G3).

## B. Zu erledigen, keine Entscheidung nötig

- [ ] **Vor dem 1. Januar:** Lohnparameter 2027 in der App prüfen (N2, Yannic).
- [ ] Quellensteuer Januar 2027 mit der ersten Abrechnung 2027 abgleichen (N2).
- [ ] Samstag-Feiertag 26.12.2026 mit dem Monatsjournal Dezember vergleichen (R3).
- [ ] Zuschläge 75 % (erste 6 Sonn-/Feiertage) und 35 % bar (bis 24 Nächte) prüfen, sobald eine Abrechnung sie zeigt (F5). Die Parameter `grenzeNaechte` und `grenzeSonntage` werden heute nicht gerechnet.
- [ ] Repo wieder auf privat stellen, sobald die Optimierung abgeschlossen ist (Yannic).

## C. Zurückgestellt

- Test-App neben der echten App, ID `ch.payday.app.debug`: nur nützlich, wenn ihr Änderungen vor dem Update ausprobieren wollt.

## D. Aus dem abgebrochenen Audit (30.12.2026)

Am 30.12.2026 im Funktions-Audit 2027-q1 (Pass 5, `docs/func-audit-master.md`) neu geprüft: Der Vermerk nennt jetzt die Master-ID und den Status. «unbestätigt» steht nur noch bei Punkten, die dieses Audit nicht abdeckt (Darstellung L…, D14, C15).

Funde aus dem abgebrochenen Audit (Pass 1–4; der Bericht wurde mit dem Branch `audit/full-review` am 30.12.2026 gelöscht). Noch von niemandem bestätigt; ein neuer Audit prüft sie neu und vermerkt «bekannt: [alte ID]». Nicht übernommen: A3 und A4 (schon entschieden, siehe `entscheidungen.md` 17.12. und 23.12.2026) und D16 (steht schon in B als F5). Prio nach altem Audit: P0 sofort, P1 wichtig, P2 Verbesserung, P3 Feinschliff oder Prüfung.

| Alte ID | Prio | Wo | Heute | Neu | Aufwand | Vermerk |
|---|---|---|---|---|---|---|
| D1 | P0 | Monat, Tageszeile (`main.js` `tagZustand`) | «Unbezahlt» zeigt 6.56 h, obwohl nichts gutgeschrieben wird | Zeile zeigt keine Stunden, wie bei «Frei»; Test dazu | Klein | bestätigt: FM-27Q1-003 |
| C1 | P0 | Einstellungen › Daten › «Jahr leeren» (`main.js` `rst`) | Text nennt nur die Einträge | Text nennt Schichten **und** Abrechnungswerte | Klein | bestätigt: FM-27Q1-004 |
| D2 | P1 | Monat, Abrechnung prüfen (`main.js` `abgleich`, `renderMonat`) | Laufender Monat zeigt ein zweites, anderes Zeitkonto | Block erst ab dem Vormonat zeigen (laufender Monat ohne Block) | Klein | bestätigt: FM-27Q1-011 |
| D18 | P1 | Tagesauswahl, «Andere Zeit» (`main.js` `felderVerbinden`) | Daneben tippen speichert «1» als 01:00, ohne Rückgängig | Daneben tippen verwirft eine halbe Zeit; gespeicherte Zeit mit «Rückgängig» | Klein | bestätigt: FM-27Q1-008 |
| L12 | P1 | Alle Eingabefelder (`style.css` `--feld-line`) | Feldrand 1.53:1, leere Felder kaum zu sehen | Rand dunkler (hell `#948b7e` 3.36:1, dunkel `#857a6a` 3.94:1) | Klein | aus altem Audit, unbestätigt |
| L19 | P1 | Monat, leere Tageszeile (`style.css` `.day .mehr`) | Pfeil › 40 px breit | 48 px breit, Pfeil bündig mit den Stunden | Klein | aus altem Audit, unbestätigt |
| A1 | P1 | Zurück-Taste (`zurueck.js`) | Monat aus «Jahr» geöffnet: Zurück schliesst die App | Zurück führt zu «Jahr», wenn man von dort kam; im Monat zuerst zu heute | Klein | offen, Entscheid: FM-27Q1-006 |
| C5 | P1 | Monat, Wochenzeile (`main.js` `updateMonat`) | «1 prüfen» | «1 Ende fehlt» bzw. «1 unvollständig», gleiches Wort wie in der Zeile | Klein | bestätigt: FM-27Q1-021 |
| C8 | P1 | Ganze App (`main.js` `chf`) | Negative Beträge mit Bindestrich | Echtes Minus «−» wie bei `std()` (Regel `CLAUDE.md`) | Klein | bestätigt: FM-27Q1-022 |
| D17 | P1 | Monat, Tageszeile | Doppeltipp auf «Frei» öffnet die Tagesauswahl | Zweiten Tipp innert ca. 400 ms auf derselben Zeile ignorieren | Klein | bestätigt: FM-27Q1-007 |
| L20 | P1 | Monat, «Nächste Einsätze» (`main.js` `renderNaechste`) | Sieht antippbar aus, tut nichts | Tipp öffnet die Tagesauswahl wie in der Liste | Klein | bestätigt: FM-27Q1-009 |
| D7 | P1 | Start ohne Daten (`main.js` Start) | «CHF 0.00» und «0.00 h» wie echte Werte | «–» bis Parameter geladen sind | Klein | bestätigt: FM-27Q1-010 |
| D3 | P2 | Lohnparameter (`rechnen.js` `paramsFuer`) | Änderung gilt fürs ganze Jahr, auch rückwirkend | Entscheid: so lassen oder «gültig ab Monat» (siehe Innovations-Radar I1) | Gross | offen, Entscheid: FM-27Q1-043 |
| D4 | P2 | Monat, Wochensumme | Woche 22.00 h, Tage 3 × 7.33 h | Woche aus gerundeten Tageswerten summieren | Klein | bestätigt: FM-27Q1-041 |
| D5 | P2 | Monat, Kachel Zeitsaldo in künftigen Monaten | stark negatives Plan-Saldo bei wenigen eingetragenen Schichten | Plan nur bis zum letzten eingetragenen Tag rechnen oder «–» | Mittel | offen, Entscheid: FM-27Q1-042 |
| D6 | P2 | Monat vor Anstellung | Woche zeigt 6.56 h Feiertag, Abrechnung bedienbar | Keine Gutschrift, Block «Abrechnung prüfen» weg | Klein | bestätigt: FM-27Q1-033, FM-27Q1-034 |
| D9 | P2 | Nur-Lesen (`main.js` `schreibFehler`) | Abgelehnte Änderung bleibt sichtbar | Änderung zurücknehmen und melden | Klein | bestätigt: FM-27Q1-029 |
| D11 | P2 | Import-Dialog | «Neu: 0 Tageseinträge», obwohl nichts ersetzt wird | «Tage bleiben unverändert», wenn die Datei keine Tage hat | Klein | bestätigt: FM-27Q1-049 |
| C2 | P2 | Abrechnung, Lohnberechnung | «Abs.Entsch. Ferien» in drei Schreibweisen | Eine Schreibweise, z. B. «Ferienentschädigung» | Klein | bestätigt: FM-27Q1-060 |
| C3 | P2 | Tagesauswahl | «Krank» / «Krankheit» | Ein Wort für Knopf und Zeile | Klein | bestätigt: FM-27Q1-061 |
| C4 | P2 | Monat | «Schicht», «Einsatz», «Eintrag» | «Nächste Schichten», «+ Schicht», «Tag leeren» | Klein | bestätigt: FM-27Q1-062 |
| C6 | P2 | Netto-Kachel | Auszahlungen als «25.: … · 10.: …» | Datum mit Monat, z. B. «25.12. … · 10.1. …» | Klein | bestätigt: FM-27Q1-063 |
| C7 | P2 | Ganze App | Datumsformate gemischt | Ein Format «1.1.» / «1.1.2027» | Klein | bestätigt: FM-27Q1-064 |
| C11 | P2 | Anmeldung | Jeder Fehler = «Passwort stimmt nicht» | Eigener Text für «zu viele Versuche» | Klein | bestätigt: FM-27Q1-065 |
| C12 | P2 | Parameter zurücksetzen | «Werte des Vorjahres» auch für 2026 | Für das erste Jahr «Grundwerte» | Klein | bestätigt: FM-27Q1-066 |
| C13 | P2 | Lohnparameter › Zuschläge | «Abend 20–23 Uhr» | Label passend zur Regel oder Regel prüfen | Klein | bestätigt: FM-27Q1-067 |
| L13 | P2 | Felder (`style.css`) | Platzhalter 3.99:1 / 3.04:1 | Platzhalter in `--muted` (5.01 / 5.22) | Klein | aus altem Audit, unbestätigt |
| L14 | P2 | Monat, heutige Zeile dunkel | Rot 4.10:1 | Rot für «heute» etwas heller | Klein | aus altem Audit, unbestätigt |
| L15 | P2 | Dunkelmodus (`style.css` `--schatten`) | Karten 1.11:1 zum Hintergrund | Feiner Rand oder hellere Kartenfläche | Klein | aus altem Audit, unbestätigt |
| L22 | P2 | Tagesauswahl | Fokus auf erster Schicht | Fokus auf dem Titel | Klein | aus altem Audit, unbestätigt |
| A2 | P2 | Jahr, Lohnparameter nach Neujahr | Bleiben auf dem alten Jahr | Beim Zurückkommen am neuen Tag auch «Jahr» auf heute | Klein | bestätigt: FM-27Q1-035 |
| A5 | P2 | Kurzmeldung | «Rückgängig» bleibt nach Tabwechsel | Kurzmeldung beim Tabwechsel schliessen | Klein | bestätigt: FM-27Q1-028 |
| D8 | P2 | Laden Abrechnung/Sicherung | Fehler verschluckt | Gleiche Meldung wie bei den anderen Daten | Klein | bestätigt: FM-27Q1-030 |
| D13 | P2 | Abmelden | Daten bleiben auf dem Handy und hinter der Anmeldung | Beim Abmelden lokale Daten leeren (Firebase hat alles) | Klein | bestätigt: FM-27Q1-031 |
| D19 | P2 | Lohnparameter + Zurück-Taste | Eingabe evtl. verloren `[Prüfung]` | Auf dem Handy testen; falls ja, Feld vor dem Wechsel verlassen | Klein | offen, Gerätetest: FM-27Q1-032 |
| L9 | P2 | Tagesauswahl mit Tastatur | Fenster evtl. oben abgeschnitten `[Prüfung]` | Auf dem Handy testen; sonst Höhe mit `dvh` | Klein | aus altem Audit, unbestätigt |
| L1 | P3 | Abrechnung prüfen, 130 % Schrift | Seite zu breit | Spalten umbrechen lassen (nur nötig, wenn grosse Schrift genutzt wird) — Entscheid 17.12.2026 | Mittel | aus altem Audit, unbestätigt |
| L2 | P3 | Felder, 130 % Schrift | Beträge abgeschnitten | Felder breiter oder Schrift darin fest — Entscheid 17.12.2026 | Klein | aus altem Audit, unbestätigt |
| L3 | P3 | Tageszeile, 130 % Schrift | Datum läuft in die Pille | Datumsspalte mitwachsen lassen — Entscheid 17.12.2026 | Klein | aus altem Audit, unbestätigt |
| L4 | P3 | Frühere Wochen, 130 % Schrift | «1..» | Zeitraum zweite Zeile — Entscheid 17.12.2026 | Klein | aus altem Audit, unbestätigt |
| L5 | P3 | Netto-Kachel, 130 % Schrift | Unterzeile zweizeilig | hinnehmen oder kürzer (siehe C6) | Klein | aus altem Audit, unbestätigt |
| L6 | P3 | Jahr | Titel zweizeilig | «Hochrechnung» als Titel, «Brutto und Abzüge» weg | Klein | aus altem Audit, unbestätigt |
| L7 | P3 | Tageszeile | Tageszahlen nicht bündig | Punkt «offen» vor den Wochentag oder feste Breite | Klein | aus altem Audit, unbestätigt |
| L8 | P3 | Tageszeile | Pfeil 10 px links der Stunden | Bündig (kommt mit L19) | Klein | aus altem Audit, unbestätigt |
| L10 | P3 | `style.css` | 8 feste Schriftgrössen | Auf `--t1`…`--t5` bzw. zwei neue Stufen — Entscheid 17.12.2026 | Klein | aus altem Audit, unbestätigt |
| L11 | P3 | `main.js` | 5 Inline-Abstände | Klasse statt `style=` | Klein | aus altem Audit, unbestätigt |
| L16 | P3 | Kopfzeile | ● nur Farbe | Bleibt so (Text beim Antippen); evtl. «!» statt ● | Klein | aus altem Audit, unbestätigt |
| L17 | P3 | Heutige Zeile | Nur Farbe | Vorlesetext «heute» | Klein | aus altem Audit, unbestätigt |
| L18 | P3 | Netto-Kachel | `#fff` fest | Token `--on-navy` | Klein | aus altem Audit, unbestätigt |
| L21 | P3 | Kacheln | Wirken antippbar | Entscheid: Tipp öffnet Lohnberechnung bzw. Arbeitszeit, oder so lassen | Klein | aus altem Audit, unbestätigt |
| C9 | P3 | Meldungen | «—» und «–» gemischt | Ein Strich oder Punkt | Klein | bestätigt: FM-27Q1-082 |
| C10 | P3 | Import-Meldung | «kein gültiges JSON» | «Text ist keine Pesito-Sicherung» | Klein | bestätigt: FM-27Q1-083 |
| C14 | P3 | Prozent | «80.00%» | bleibt (Schweizer Praxis uneinheitlich) oder «80.00 %» | Klein | offen, Entscheid: FM-27Q1-084 |
| C15 | P3 | `style.css` | Toter Stil | entfernen | Klein | aus altem Audit, unbestätigt |
| D10 | P3 | Start (`pruneAlt`) | Tage vor 1.9.2026 verschwinden lokal | so lassen (kommt nicht vor) oder auch in Firebase bereinigen | Klein | bestätigt: FM-27Q1-077 |
| D12 | P3 | Import | Form der Daten ungeprüft | Kurze Formprüfung vor dem Überschreiben | Klein | bestätigt: FM-27Q1-019 |
| D14 | P3 | App-Übersicht Android | Lohn im Vorschaubild sichtbar | Entscheid: `FLAG_SECURE` (verbietet auch Screenshots) oder so lassen | Klein | aus altem Audit, unbestätigt |
| D15 | P3 | Rechenkern Pause | 0.50 h pauschal `[Prüfung]` | Mit Monatsjournal kurzer/langer Schicht prüfen, erst dann ändern | Klein | entkräftet: FM-27Q1-085 |

Ideen aus demselben Audit (Innovations-Radar, keine Fehler; neue Funktionen nur auf ausdrücklichen Wunsch, Entscheid 17.12.2026):

| Alte ID | Idee | Aufwand | Vermerk |
|---|---|---|---|
| I1 | Lohn- oder Pensumänderung «gültig ab Monat», frühere Monate rechnen mit alten Werten (zu D3) | Gross, Migration | aus altem Audit, unbestätigt |
| I2 | Im Jahr Januar–März Block «Lohnausweis prüfen» mit ✓/≠ | Mittel | aus altem Audit, unbestätigt |
| I3 | In Lohnparameter «übernommen aus Vorjahr» zeigen, bis ein Wert geändert wird | Klein | aus altem Audit, unbestätigt |
| I4 | Im Tagesfenster «geändert von …, Datum» für zwei Nutzer | Mittel, Datenmodell | aus altem Audit, unbestätigt |

## E. Funktions-Audit 2027-q1 (30.12.2026)

Master-Bericht `docs/func-audit-master.md`: 85 Funde, 70 verifiziert, 2 entkräftet, 4 Gerätetests, 9 Entscheide. Gebaut wird erst, wenn Yannic ein PR-Paket wählt (Bericht, Abschnitt «PR-Pakete»). Neu gegenüber Abschnitt D und darum nur dort aufgeführt sind u. a. die zwei P0: FM-27Q1-001 (leere Grundwerte können die Parameter auf dem Server überschreiben) und FM-27Q1-002 (Eingabe direkt nach dem Öffnen geht verloren). Status: **offen**.
