# Entscheidungen

Ein Eintrag pro Entscheid, neueste oben.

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
