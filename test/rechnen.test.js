// Tests für den Rechenkern. Alle Löhne, Schichten und Daten sind ERFUNDEN.
import { describe, it, expect, beforeEach } from 'vitest';
import {
  laden, feiertage, ostern, steuersatz, splitStunden, tagStunden,
  monatsDaten, saldoBis, saldoKachel, zeitkonto, kontoBis, dreizehnter, paramsFuer,
} from '../src/rechnen.js';

// Erfundene Parameter: Vollzeit 5'000.00, Pensum 80 %, Tagessoll 46.25 / 5 x 0.8 = 7.40 h
const basis = () => ({
  v: 8, jahr: 2026,
  monatslohn: 4000.00, vollzeitlohn: 5000.00, pensum: 0.8, wochenstunden: 46.25,
  lohnzahlungen: 13, startMonat: 1, grundloehneVor: 0,
  zAbend: 0.20, zNacht: 0.25, zSonntag: 0.50, zNachtZeit: 0.10,
  grenzeNaechte: 24, grenzeSonntage: 6,
  ahv: 0.053, alv: 0.011, nbu: 0.0107, ktg: 0.0188,
  pkKoord: 0.29, pkSatz: 0.168, pkAnteil: 1/3, pkSpar: 0, pkSchwelle: 22680,
  qstBis: '', ferienTage: 25, dreizehnterMonat: 11, ferienEntsch: {},
  zeitkontoAb: '2026-01', ferienJahr: {}, pause: 0.5, jahre: {},
  minJahr: 2026, datenAb: '2026-01-01', historie: {}, sonder: {},
});

let S, E;
const setze = () => laden(S, E);
beforeEach(() => { S = basis(); E = {}; setze(); });

describe('Feiertage', () => {
  it('2026: Ostern und bewegliche Feiertage', () => {
    const f = feiertage(2026);
    expect(f['2026-04-05']).toBe('Ostersonntag');
    expect(f['2026-04-03']).toBe('Karfreitag');
    expect(f['2026-04-06']).toBe('Ostermontag');
    expect(f['2026-05-14']).toBe('Auffahrt');
    expect(f['2026-05-25']).toBe('Pfingstmontag');
    expect(f['2026-09-20']).toBe('Bettag');
    expect(f['2026-12-26']).toBe('Stephanstag');
  });
  it('2027: Ostern und bewegliche Feiertage', () => {
    const f = feiertage(2027);
    expect(f['2027-03-28']).toBe('Ostersonntag');
    expect(f['2027-03-26']).toBe('Karfreitag');
    expect(f['2027-03-29']).toBe('Ostermontag');
    expect(f['2027-05-06']).toBe('Auffahrt');
    expect(f['2027-05-17']).toBe('Pfingstmontag');
    expect(f['2027-09-19']).toBe('Bettag');
  });
  it('24. und 31. Dezember sind keine Feiertage', () => {
    const f = feiertage(2026);
    expect(f['2026-12-24']).toBeUndefined();
    expect(f['2026-12-31']).toBeUndefined();
    expect(Object.keys(f)).toHaveLength(11);
  });
  it('Ostersonntag ist immer ein Sonntag', () => {
    for (let y = 2026; y <= 2040; y++) expect(ostern(y).getDay()).toBe(0);
  });
});

describe('Soll', () => {
  it('Tagessoll 7.40 h', () => {
    expect(tagStunden()).toBe(7.4);
  });
  it('Februar 2026 ohne Feiertage: 20 Werktage x 7.40 h', () => {
    const M = monatsDaten(2026, 1);
    expect(M.soll).toBeCloseTo(148.0, 9);
    expect(M.saldo).toBeCloseTo(-148.0, 9);
  });
  it('April 2026: Karfreitag und Ostermontag werden gutgeschrieben', () => {
    const M = monatsDaten(2026, 3);
    expect(M.soll).toBeCloseTo(22 * 7.4, 9);
    expect(M.feiertagStd).toBeCloseTo(2 * 7.4, 9);
    expect(M.saldo).toBeCloseTo(-20 * 7.4, 9);
  });
  it('Dezember 2026: Feiertag am Samstag (26.12.) wird auch gutgeschrieben', () => {
    const M = monatsDaten(2026, 11);
    expect(M.ftRed).toBe(2);              // 25.12. (Fr) und 26.12. (Sa)
    expect(M.soll).toBeCloseTo(23 * 7.4, 9);
  });
  it('Ferien an einem Werktag zählen ein Tagessoll', () => {
    E['2026-02-02'] = {t: 'ferien'};       // Montag
    E['2026-02-07'] = {t: 'ferien'};       // Samstag: keine Gutschrift
    const M = monatsDaten(2026, 1);
    expect(M.ferienStd).toBeCloseTo(7.4, 9);
    expect(M.ferienKT).toBe(2);
  });
});

describe('Zuschläge', () => {
  it('Abendzuschlag nur, wenn die Schicht nach 21:30 endet', () => {
    expect(splitStunden('14:00', '21:30')).toEqual({n: 7, a: 0, nt: 0});
    expect(splitStunden('14:00', '21:45')).toEqual({n: 5.5, a: 1.75, nt: 0});
  });
  it('Ungültige oder leere Zeiten ergeben 0', () => {
    expect(splitStunden('', '')).toEqual({n: 0, a: 0, nt: 0});
    expect(splitStunden('22:00', '06:00')).toEqual({n: 0, a: 0, nt: 0});
  });
  it('Sonntag: alle Stunden zum Sonntagssatz, kein Abend- oder Nachtzuschlag', () => {
    E['2026-02-01'] = {v: '15:00', b: '23:30'};   // Sonntag
    const M = monatsDaten(2026, 1);
    expect(M.soFt).toBeCloseTo(8, 9);
    expect(M.abend).toBe(0);
    expect(M.nacht).toBe(0);
  });
});

describe('Nacht-Zeitgutschrift pro Schicht auf ganze Minuten', () => {
  const gutschriftMin = (v, b) => {
    E = {'2026-02-03': {v, b}};             // Dienstag
    setze();
    return Math.round(monatsDaten(2026, 1).zeitNacht * 60 * 1e6) / 1e6;
  };
  it('15 Min Nacht ergeben 2 Min', () => expect(gutschriftMin('20:00', '23:15')).toBe(2));
  it('45 Min Nacht ergeben 5 Min', () => expect(gutschriftMin('20:00', '23:45')).toBe(5));
  it('60 Min Nacht ergeben 6 Min', () => expect(gutschriftMin('05:00', '13:00')).toBe(6));
  it('Rundung pro Schicht, nicht pro Monat', () => {
    E = {'2026-02-03': {v: '20:00', b: '23:15'}, '2026-02-04': {v: '20:00', b: '23:15'}};
    setze();
    // 2 x 2 Min = 4 Min (pro Monat gerundet wären es 3 Min)
    expect(Math.round(monatsDaten(2026, 1).zeitNacht * 60 * 1e6) / 1e6).toBe(4);
  });
});

describe('13. Monatslohn', () => {
  it('wird im November ausbezahlt, nicht im Dezember', () => {
    expect(monatsDaten(2026, 10).dreizehn).toBe(4000);
    expect(monatsDaten(2026, 11).dreizehn).toBe(0);
    expect(monatsDaten(2026, 9).dreizehn).toBe(0);
  });
  it('1/12 der Monatslöhne ab Datenbeginn (Eintritt September: 4 Monate)', () => {
    S.datenAb = '2026-09-01'; setze();
    expect(dreizehnter(2026)).toBeCloseTo(4 * 4000 / 12, 9);
    expect(monatsDaten(2026, 10).dreizehn).toBe(1333.35);   // auf 5 Rappen
  });
});

describe('Auszahlung', () => {
  it('Vorauszahlung am 25. + Rest am 10. = Netto', () => {
    E = {
      '2026-03-03': {v: '14:00', b: '22:30'},
      '2026-03-10': {v: '15:00', b: '23:45'},
      '2026-03-17': {v: '14:00', b: '22:30'},
      '2026-03-24': {v: '05:00', b: '13:00'},
    };
    setze();
    const M = monatsDaten(2026, 2);
    expect(M.vorNetto).toBeLessThan(M.netto);
    expect(M.vorNetto + M.restNetto).toBeCloseTo(M.netto, 9);
  });
  it('Quellensteuer nach Stufen von 50.00', () => {
    expect(steuersatz(1650, 2026)).toBe(0);
    expect(steuersatz(3000, 2026)).toBeCloseTo(0.0562, 9);
    expect(steuersatz(3000.05, 2026)).toBeCloseTo(0.0582, 9);
    expect(steuersatz(1e9, 2026)).toBeCloseTo(0.1659, 9);
  });
  it('Quellensteuer: Tabelle pro Jahr', () => {
    // Stichproben aus den Tabellen der Steuerverwaltung Bern 2026 und 2027
    expect(steuersatz(1800, 2026)).toBeCloseTo(0.0044, 9);
    expect(steuersatz(1800, 2027)).toBe(0);
    expect(steuersatz(3000, 2027)).toBeCloseTo(0.0504, 9);
    expect(steuersatz(4500, 2026)).toBeCloseTo(0.0996, 9);
    expect(steuersatz(4500, 2027)).toBeCloseTo(0.0947, 9);
    expect(steuersatz(7000, 2026)).toBeCloseTo(0.1353, 9);
    expect(steuersatz(7000.05, 2026)).toBeCloseTo(0.1358, 9);
    expect(steuersatz(10000, 2027)).toBeCloseTo(0.1645, 9);
    // Jahr ohne eigene Tabelle: letzte fruehere, vor der ersten: die erste
    expect(steuersatz(3000, 2028)).toBe(steuersatz(3000, 2027));
    expect(steuersatz(3000, 2025)).toBe(steuersatz(3000, 2026));
  });
  it('Monat rechnet mit der Tabelle seines Jahres', () => {
    S.jahre = {'2027': {}};
    setze();
    const dez = monatsDaten(2026, 11), jan = monatsDaten(2027, 0);
    expect(dez.brutto).toBe(jan.brutto);
    expect(dez.steuersatz).toBeCloseTo(steuersatz(dez.brutto, 2026), 9);
    expect(jan.steuersatz).toBeCloseTo(steuersatz(jan.brutto, 2027), 9);
    expect(jan.steuersatz).toBeLessThan(dez.steuersatz);
  });
});

describe('Erwartungswerte (unverändert gegenüber der Version vor dem Auslagern)', () => {
  it('März 2026 mit erfundenen Schichten', () => {
    E = {
      '2026-03-02': {v: '06:00', b: '14:30'},
      '2026-03-03': {v: '14:00', b: '22:30'},
      '2026-03-04': {v: '14:00', b: '21:30'},
      '2026-03-08': {v: '09:00', b: '17:00'},          // Sonntag
      '2026-03-10': {v: '15:00', b: '23:45'},
      '2026-03-17': {t: 'ferien'},
      '2026-03-18': {t: 'krankheit'},
      '2026-03-19': {t: 'unbezahlt'},
      '2026-03-24': {v: '05:00', b: '13:00'},
      '2026-03-28': {v: '16:00', b: '23:00'},          // Samstag
    };
    setze();
    const M = monatsDaten(2026, 2);
    const w = {};
    ['ist','abend','nacht','soFt','zeitNacht','soll','saldo','zuschlag','brutto','soz','pk',
     'steuer','netto','vorNetto','restNetto'].forEach(k => w[k] = Math.round(M[k] * 1e6) / 1e6);
    expect(w).toEqual(ERWARTET_MAERZ);
  });
  it('Zeitkonto Januar bis März 2026', () => {
    E = {'2026-01-05': {v: '06:00', b: '14:30'}, '2026-03-10': {v: '15:00', b: '23:45'}};
    setze();
    expect(Math.round(zeitkonto(2026, 2) * 1e6) / 1e6).toBe(ERWARTET_KONTO);
  });
});

describe('saldoBis', () => {
  it('am Monatsletzten gleich wie der Monatssaldo', () => {
    E = {'2026-03-03': {v: '14:00', b: '22:30'}, '2026-03-17': {t: 'ferien'}};
    setze();
    expect(saldoBis(2026, 2, '2026-03-31')).toBeCloseTo(monatsDaten(2026, 2).saldo, 9);
  });
  it('zählt Soll nur bis und mit dem Stichtag', () => {
    expect(saldoBis(2026, 1, '2026-02-10')).toBeCloseTo(-7 * 7.4, 9);  // 7 Werktage
  });
  it('ohne Stichtag unverändert', () => {
    E = {'2026-03-03': {v: '14:00', b: '22:30'}};
    setze();
    expect(monatsDaten(2026, 2, null)).toEqual(monatsDaten(2026, 2));
  });
});

describe('Kachel Zeitsaldo', () => {
  it('laufender Monat ohne Einträge am 1.: ein Tagessoll bis heute statt ganzes Monatssoll', () => {
    const k = saldoKachel(2026, 5, '2026-06-01');          // Montag
    expect(k.notiz).toBe('bis heute');
    expect(k.wert).toBeCloseTo(-7.4, 9);
    expect(monatsDaten(2026, 5).saldo).toBeCloseTo(-22 * 7.4, 9);
  });
  it('vergangener Monat: Monatssaldo, Monatsende', () => {
    E = {'2026-03-03': {v: '14:00', b: '22:30'}};
    setze();
    const k = saldoKachel(2026, 2, '2026-06-01');
    expect(k).toEqual({wert: monatsDaten(2026, 2).saldo, notiz: 'Monatsende'});
  });
  it('laufender Monat vollständig erfasst: Monatssaldo, Monatsende', () => {
    E = {};
    for (let i = 1; i <= 28; i++) E[`2026-02-${String(i).padStart(2, '0')}`] = {t: 'frei'};
    E['2026-02-02'] = {v: '06:00', b: '14:30'};
    setze();
    const k = saldoKachel(2026, 1, '2026-02-10');
    expect(k).toEqual({wert: monatsDaten(2026, 1).saldo, notiz: 'Monatsende'});
  });
  it('künftiger Monat: «–» ohne Einträge, Plan mit Einträgen', () => {
    expect(saldoKachel(2026, 7, '2026-06-01')).toEqual({wert: null, notiz: ''});
    E = {'2026-08-04': {v: '06:00', b: '14:30'}};
    setze();
    expect(saldoKachel(2026, 7, '2026-06-01')).toEqual({wert: monatsDaten(2026, 7).saldo, notiz: 'Plan'});
  });
  it('vor dem Datenbeginn: «–»', () => {
    S.datenAb = '2026-05-01'; setze();
    expect(saldoKachel(2026, 2, '2026-06-01')).toEqual({wert: null, notiz: ''});
  });
});

describe('kontoBis', () => {
  it('Konto Ende Vormonat plus Saldo bis heute', () => {
    E = {'2026-05-05': {v: '06:00', b: '14:30'}, '2026-06-02': {v: '14:00', b: '22:30'}};
    setze();
    const vormonat = zeitkonto(2026, 4);
    expect(kontoBis(2026, 5, '2026-06-10')).toBeCloseTo(vormonat + saldoBis(2026, 5, '2026-06-10'), 9);
  });
  it('im Januar mit Vormonat im Vorjahr', () => {
    S.zeitkontoAb = '2026-11'; S.datenAb = '2026-01-01';
    E = {'2026-12-01': {v: '06:00', b: '14:30'}, '2027-01-05': {v: '06:00', b: '14:30'}};
    setze();
    const vormonat = zeitkonto(2026, 11);
    expect(kontoBis(2027, 0, '2027-01-08')).toBeCloseTo(vormonat + saldoBis(2027, 0, '2027-01-08'), 9);
  });
  it('am Monatsletzten gleich wie das Zeitkonto', () => {
    E = {'2026-03-03': {v: '14:00', b: '22:30'}};
    setze();
    expect(kontoBis(2026, 2, '2026-03-31')).toBeCloseTo(zeitkonto(2026, 2), 9);
  });
});

describe('Jahresparameter', () => {
  it('ein Jahr ohne eigene Werte erbt vom letzten früheren Jahr', () => {
    S.jahre = {'2027': {monatslohn: 4100.00}};
    setze();
    expect(paramsFuer(2026).monatslohn).toBe(4000);
    expect(paramsFuer(2027).monatslohn).toBe(4100);
    expect(paramsFuer(2028).monatslohn).toBe(4100);
  });
});

// Mit dem Code vor dem Auslagern (main.js, build-24-Stand) berechnet.
const ERWARTET_MAERZ = {
  ist: 52.75, abend: 8.5, nacht: 1.75, soFt: 7.5, zeitNacht: 0.183333, soll: 155.4, saldo: -87.666667,
  zuschlag: 146.4, brutto: 4146.4, soz: 387.65, pk: 172.3, steuer: 380.2, netto: 3206.25,
  vorNetto: 3188.9, restNetto: 17.35,
};
const ERWARTET_KONTO = -442.466667;

describe('Karte Arbeitszeit bis heute (T7)', () => {
  it('Ist + Feiertage + Absenzen + Nacht − Soll ergibt den Saldo bis heute', () => {
    E = {'2026-12-22': {v: '14:00', b: '23:45'}, '2026-12-23': {t: 'ferien'}, '2026-12-28': {v: '08:00', b: '16:30'}};
    setze();
    const Z = monatsDaten(2026, 11, '2026-12-26');
    expect(Z.ftRed).toBe(2);
    expect(Z.soll).toBeCloseTo(19 * 7.4, 9);
    expect(Z.ist + Z.absenzen + Z.feiertagStd + Z.zeitNacht - Z.soll).toBeCloseTo(saldoBis(2026, 11, '2026-12-26'), 9);
  });
});
