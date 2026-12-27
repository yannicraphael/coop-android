// Tests für den Vorschlag in der Tageszeile und die Auswahl (übliche Schichten). Alle Zeiten sind ERFUNDEN.
import { describe, it, expect } from 'vitest';
import { letzteSchicht, ueblicheSchichten } from '../src/tage.js';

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

describe('ueblicheSchichten', () => {
  const s = (v, b, t) => Object.assign({v, b}, t ? {t} : {});
  it('nennt zuerst den Vorschlag, dann die häufigsten', () => {
    const E = {
      '2026-12-14': s('10:00', '18:00'),               // Vortag, nur einmal
      '2026-12-13': s('09:00', '17:00'),               // einmal
      '2026-12-12': s('06:00', '14:00'), '2026-12-11': s('06:00', '14:00', 'arbeit'),
      '2026-12-10': s('14:00', '22:00'), '2026-12-09': s('14:00', '22:00'), '2026-12-08': s('14:00', '22:00'),
    };
    const u = ueblicheSchichten(E, '2026-12-15');
    expect(u).toEqual([s('10:00', '18:00'), s('14:00', '22:00'), s('06:00', '14:00')]);
    expect(u[0]).toEqual(letzteSchicht(E, '2026-12-15'));
  });

  it('nimmt bei Gleichstand die jüngere und nennt keine doppelt', () => {
    const E = {
      '2026-12-14': s('10:00', '18:00'), '2026-12-13': s('10:00', '18:00'),
      '2026-12-12': s('06:00', '14:00'), '2026-12-11': s('14:00', '22:00'), '2026-12-10': s('09:00', '17:00'),
    };
    expect(ueblicheSchichten(E, '2026-12-15'))
      .toEqual([s('10:00', '18:00'), s('06:00', '14:00'), s('14:00', '22:00')]);
  });

  it('übergeht Absenzen, unvollständige Tage, den Tag selbst und alles vor 8 Wochen', () => {
    const E = {
      '2026-12-15': s('08:00', '16:00'),
      '2026-12-14': s('', '', 'frei'), '2026-12-13': {v: '08:00'}, '2026-12-12': s('22:00', '06:00'),
      '2026-10-19': s('07:00', '15:00'),               // 57 Tage zurück
    };
    expect(ueblicheSchichten(E, '2026-12-15')).toEqual([]);
    expect(ueblicheSchichten({}, '2026-12-15')).toEqual([]);
  });
});
