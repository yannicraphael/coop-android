// Tests für die Sicherung vor Parameteränderungen (src/sicherung.js).
import { describe, it, expect } from 'vitest';
import { parameterSicherungFaellig, GRUND_PARAMETER, ABSTAND_MS, abrechnungsMonate } from '../src/sicherung.js';

const T0 = Date.parse('2026-12-16T10:00:00Z');
const bk = (grund, ms) => ({ts: new Date(ms).toISOString(), grund});

describe('parameterSicherungFaellig', () => {
  it('sichert, wenn noch keine Sicherung besteht', () => {
    expect(parameterSicherungFaellig(null, T0)).toBe(true);
  });
  it('sichert, wenn die letzte Sicherung einen anderen Grund hat', () => {
    expect(parameterSicherungFaellig(bk('vor dem Import', T0 - 1000), T0)).toBe(true);
  });
  it('sichert nicht erneut innerhalb von 10 Minuten', () => {
    expect(parameterSicherungFaellig(bk(GRUND_PARAMETER, T0 - ABSTAND_MS + 1000), T0)).toBe(false);
  });
  it('sichert wieder nach 10 Minuten', () => {
    expect(parameterSicherungFaellig(bk(GRUND_PARAMETER, T0 - ABSTAND_MS), T0)).toBe(true);
  });
  it('sichert bei ungültigem oder zukünftigem Zeitstempel', () => {
    expect(parameterSicherungFaellig({grund: GRUND_PARAMETER, ts: 'x'}, T0)).toBe(true);
    expect(parameterSicherungFaellig(bk(GRUND_PARAMETER, T0 + 60000), T0)).toBe(true);
  });
});

describe('abrechnungsMonate', () => {
  it('nimmt neue, geänderte und entfernte Monate, jeden einmal', () => {
    expect(abrechnungsMonate({'2026-10': {netto: 1}, '2026-09': {netto: 2}}, {'2026-10': {netto: 3}, '2026-11': {}}))
      .toEqual(['2026-09', '2026-10', '2026-11']);
  });
  it('leer oder fehlend ergibt nichts', () => {
    expect(abrechnungsMonate(null, undefined)).toEqual([]);
  });
});
