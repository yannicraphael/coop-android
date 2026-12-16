// Tests für den ↧-Vorschlag (häufigste Schicht des Wochentags). Alle Zeiten sind ERFUNDEN.
import { describe, it, expect } from 'vitest';
import { vorschlagSchicht } from '../src/tage.js';

// Dienstage vor dem 15.12.2026 (Di): 8.12., 1.12., 24.11., 17.11., 10.11., 3.11., 27.10., 20.10., 13.10.
describe('vorschlagSchicht', () => {
  it('nimmt die häufigste Schicht desselben Wochentags', () => {
    const E = {
      '2026-12-08': {v: '07:00', b: '12:00'},
      '2026-12-01': {v: '14:00', b: '22:30'},
      '2026-11-24': {v: '14:00', b: '22:30'},
      '2026-12-14': {v: '06:00', b: '13:00'},          // Montag, zählt nicht
      '2026-12-09': {v: '06:00', b: '13:00'},          // Mittwoch, zählt nicht
    };
    expect(vorschlagSchicht(E, '2026-12-15')).toEqual({v: '14:00', b: '22:30'});
  });

  it('bei Gleichstand gewinnt die jüngste', () => {
    const E = {
      '2026-12-08': {v: '07:00', b: '12:00'},
      '2026-12-01': {v: '14:00', b: '22:30'},
      '2026-11-24': {v: '14:00', b: '22:30'},
      '2026-11-17': {v: '07:00', b: '12:00'},
    };
    expect(vorschlagSchicht(E, '2026-12-15')).toEqual({v: '07:00', b: '12:00'});
  });

  it('schaut nur 8 Wochen zurück und über den Monats- und Jahreswechsel', () => {
    const E = {'2026-10-20': {v: '09:00', b: '17:00'}};  // 8 Wochen vor 15.12.
    expect(vorschlagSchicht(E, '2026-12-15')).toEqual({v: '09:00', b: '17:00'});
    expect(vorschlagSchicht({'2026-10-13': {v: '09:00', b: '17:00'}}, '2026-12-15')).toBeNull();
    expect(vorschlagSchicht({'2026-12-29': {v: '08:00', b: '16:00'}}, '2027-01-05'))
      .toEqual({v: '08:00', b: '16:00'});
  });

  it('übergeht Absenzen, unvollständige und unplausible Zeiten', () => {
    const E = {
      '2026-12-08': {v: '', b: '', t: 'ferien'},
      '2026-12-01': {v: '14:00'},
      '2026-11-24': {v: '22:00', b: '06:00'},
      '2026-11-17': {v: '25:00', b: '26:00'},
    };
    expect(vorschlagSchicht(E, '2026-12-15')).toBeNull();
    expect(vorschlagSchicht({}, '2026-12-15')).toBeNull();
  });
});
