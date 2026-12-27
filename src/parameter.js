/* Parameter von Pesito: Grundwerte und Migration der gespeicherten Parameter.
   Ohne Abhängigkeit von Oberfläche oder Firebase, darum mit Vitest prüfbar. */

export const DEFAULTS = {
  v: 8,                 // Parameterstand; siehe migriere()
  jahr: Math.max(2026, new Date().getFullYear()),
  // Persönliche Werte (Lohn, Pensum, Abrechnungen) stehen nicht im Code,
  // sondern nur in settings/main (Firebase) und im Speicher des Handys.
  monatslohn: 0,
  vollzeitlohn: 0,
  pensum: 0,
  wochenstunden: 41,
  lohnzahlungen: 13,
  startMonat: 1,
  grundloehneVor: 0,
  zAbend: 0.20, zNacht: 0.25, zSonntag: 0.50,
  zNachtZeit: 0.10,     // Zeitgutschrift bei dauernder Nachtarbeit, GAV Art. 37.1
  grenzeNaechte: 24, grenzeSonntage: 6,
  ahv: 0.053, alv: 0.011, nbu: 0.0107, ktg: 0.0188,
  pkKoord: 0.29, pkSatz: 0.168, pkAnteil: 1/3, pkSpar: 0, pkSchwelle: 22680,
  qstBis: '',           // letzter Monat mit Quellensteuer ('' = ohne Ende)
  ferienTage: 25,
  dreizehnterMonat: 11, // Coop zahlt den 13. Monatslohn mit der Novemberabrechnung aus
  // Abs.Entsch. Ferien laut Abrechnung (Brutto je Monat), z.B. {'JJJJ-MM': Betrag}
  ferienEntsch: {},
  zeitkontoAb: '2026-09', // Coop fuehrt das Zeitkonto ab 1.9.2026, Start bei 0 (Monatsjournal September)
  // Abweichender Ferienanspruch einzelner Jahre (Eintrittsjahr, GAV Art. 41.3), z.B. {'JJJJ': Tage}
  ferienJahr: {},
  pause: 0.5,
  // Jahresweise abweichende Parameter, z.B. {'2027': {monatslohn: 4100.00, ahv: 0.054}}
  // Ein Jahr ohne eigenen Satz uebernimmt den des letzten frueheren Jahres.
  jahre: {},
  minJahr: 2026,
  datenAb: '2026-09-01',
  // Monate ohne Zeiterfassung: Werte direkt aus den Lohnabrechnungen,
  // z.B. {'JJJJ-MM': {b: Brutto, n: Netto, q: Quellensteuer}}
  historie: {},
  // Einmalige Positionen, die nicht aus der Zeiterfassung stammen,
  // z.B. {'JJJJ-MM': {t: Text, b: Betrag, d13: true}}
  sonder: {}
};

/* Gespeicherte Parameter auf den aktuellen Stand (S.v) heben.
   Die Zweige unter v 6 enthielten früher feste Lohnwerte. Diese stehen nicht mehr
   im Code; gespeicherte Werte bleiben dort unverändert. Beide Handys stehen auf v 8.
   Ändert S direkt; gibt true zurück, wenn etwas angepasst wurde. */
export function migriere(S){
  let geaendert = false;
  if ((S.v || 0) < 6){
    S.zNacht       = 0.25;
    S.ktg          = 0.0188;
    S.sonder = Object.assign({}, DEFAULTS.sonder, S.sonder || {});
    if ((S.v || 0) < 3){
      S.zNachtZeit = 0.10;
      S.ferienJahr = Object.assign({}, DEFAULTS.ferienJahr, S.ferienJahr || {});
    }
    if ((S.v || 0) < 4){
      delete S.steuerFallback;
    }
    if ((S.v || 0) < 6){
      // Bisherige Werte gelten ab dem ersten gefuehrten Jahr; eigene Jahressaetze gibt es noch keine.
      S.jahre = Object.assign({}, S.jahre);
    }
    S.v = 6;
    geaendert = true;
  }
  if ((S.v || 0) < 7){
    // Lohnabrechnung November 2026: der 13. Monatslohn wird im November ausbezahlt.
    S.dreizehnterMonat = 11;
    S.v = 7;
    geaendert = true;
  }
  if ((S.v || 0) < 8){
    // Monatsjournale Sep-Nov 2026: Zeitkonto ab 1.9. bei 0; Ferientage ergeben sich aus den Eintraegen.
    S.zeitkontoAb = '2026-09';
    delete S.zeitkontoStart;
    delete S.ferienTageCoop;
    S.v = 8;
    geaendert = true;
  }
  return geaendert;
}

/* Diese Werte dürfen nicht 0 sein, sonst rechnet die App das ganze Jahr mit 0. */
const NIE_NULL = new Set(['vollzeitlohn', 'pensum', 'wochenstunden', 'lohnzahlungen', 'dreizehnterMonat']);

/** Eingabe eines Lohnparameters lesen. Leer, keine Zahl, negativ, über 100 % oder
    unerlaubt 0: null (= nicht speichern). Prozentwerte kommen als Anteil zurück. */
export function leseParameter(key, roh, prozent){
  // «4'500.00» und «4500,5» wie in der Anzeige (UI10)
  const text = String(roh == null ? '' : roh).replace(/['’\s]/g, '').replace(',', '.');
  if (!text) return null;
  const v = Number(text);
  if (!Number.isFinite(v) || v < 0) return null;
  if (prozent && v > 100) return null;
  if (key === 'dreizehnterMonat' && (v > 12 || !Number.isInteger(v))) return null;
  if (v === 0 && NIE_NULL.has(key)) return null;
  return prozent ? v / 100 : v;
}
