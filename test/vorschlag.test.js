// Tests für den ↧-Vorschlag (letzte Schicht vor dem Tag). Alle Zeiten sind ERFUNDEN.
import { describe, it, expect } from 'vitest';
import { letzteSchicht } from '../src/tage.js';

describe('letzteSchicht', () => {
  it('nimmt die Schicht vom Vortag, nicht die häufigste des Wochentags', () => {
    const E = {
      '2026-12-14': {v: '06:00', b: '13:00'},          // Vortag
      '2026-12-08': {v: '14:00', b: '22:30'},          // gleicher Wochentag
      '2026-12-01': {v: '14:00', b: '22:30'},
    };
    expect(letzteSchicht(E, '2026-12-15')).toEqual({v: '06:00', b: '13:00'});
  });

  it('übergeht freie und leere Tage, Absenzen und fehlerhafte Zeiten', () => {
    const E = {
      '2026-12-14': {t: 'frei', v: '', b: ''},
      '2026-12-12': {t: 'ferien', v: '', b: ''},
      '2026-12-11': {v: '14:00'},
      '2026-12-10': {v: '22:00', b: '06:00'},
      '2026-12-09': {v: '25:00', b: '26:00'},
      '2026-12-08': {v: '09:00', b: '17:00', t: 'arbeit'},
    };
    expect(letzteSchicht(E, '2026-12-15')).toEqual({v: '09:00', b: '17:00'});
  });

  it('geht über den Monats- und Jahreswechsel', () => {
    expect(letzteSchicht({'2026-12-31': {v: '08:00', b: '16:00'}}, '2027-01-01'))
      .toEqual({v: '08:00', b: '16:00'});
  });

  it('nimmt keine Schicht vom selben oder einem späteren Tag', () => {
    const E = {'2026-12-15': {v: '08:00', b: '16:00'}, '2026-12-16': {v: '08:00', b: '16:00'}};
    expect(letzteSchicht(E, '2026-12-15')).toBeNull();
  });

  it('sucht höchstens 8 Wochen zurück', () => {
    expect(letzteSchicht({'2026-10-20': {v: '09:00', b: '17:00'}}, '2026-12-15')).toEqual({v: '09:00', b: '17:00'});
    expect(letzteSchicht({'2026-10-19': {v: '09:00', b: '17:00'}}, '2026-12-15')).toBeNull();
    expect(letzteSchicht({}, '2026-12-15')).toBeNull();
  });
});
