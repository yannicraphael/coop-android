import { describe, it, expect } from 'vitest';
import { offeneWochen } from '../src/wochen.js';

// Dezember 2026 (erfundene Wochenaufteilung wie im Monat-Screen): KW 49 1.–6., KW 50 7.–13., … KW 53 28.–31.
const dez = (() => {
  const w = [];
  for (let d = 1; d <= 31; d++){
    const dt = new Date(2026, 11, d), wd = (dt.getDay() + 6) % 7;   // 0 = Montag
    if (!w.length || wd === 0) w.push({w: 49 + w.length, tage: []});
    w[w.length - 1].tage.push({ds: `2026-12-${String(d).padStart(2, '0')}`});
  }
  return w;
})();

describe('offeneWochen', () => {
  it('Montag bis Donnerstag: nur die laufende Woche', () => {
    expect([...offeneWochen(dez, '2026-12-21')]).toEqual(['52']);
    expect([...offeneWochen(dez, '2026-12-24')]).toEqual(['52']);
  });
  it('Freitag bis Sonntag: dazu die Folgewoche', () => {
    expect([...offeneWochen(dez, '2026-12-25')]).toEqual(['52', '53']);
    expect([...offeneWochen(dez, '2026-12-27')]).toEqual(['52', '53']);
  });
  it('letzte Woche des Monats: keine Folgewoche aus dem nächsten Monat', () => {
    expect([...offeneWochen(dez, '2026-12-31')]).toEqual(['53']);
  });
  it('anderer Monat: keine Woche offen', () => {
    expect(offeneWochen(dez, '2027-01-04').size).toBe(0);
  });
  it('Februar mit vier Wochen, Sonntag in der letzten Woche', () => {
    const feb = [{w: 5, tage: [{ds: '2027-02-01'}]}, {w: 6, tage: []}, {w: 7, tage: []},
      {w: 8, tage: [{ds: '2027-02-28'}]}];
    expect([...offeneWochen(feb, '2027-02-28')]).toEqual(['8']);
  });
});
