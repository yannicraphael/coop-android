// Tests fuer das Lesen von Betraegen. Alle Werte sind ERFUNDEN.
import { describe, it, expect } from 'vitest';
import { leseBetrag } from '../src/betrag.js';

describe('leseBetrag', () => {
  it('Minus hinten wie auf der Coop-Abrechnung', () => {
    expect(leseBetrag('12.60-')).toBe(-12.6);
  });
  it('Minus vorne, auch typografisches Minus', () => {
    expect(leseBetrag('-12.60')).toBe(-12.6);
    expect(leseBetrag('−12.60')).toBe(-12.6);
  });
  it('positive Werte, Tausender-Apostroph, Komma, CHF', () => {
    expect(leseBetrag('56')).toBe(56);
    expect(leseBetrag("1'234.50")).toBe(1234.5);
    expect(leseBetrag('12,6')).toBe(12.6);
    expect(leseBetrag('CHF 3.05')).toBe(3.05);
    expect(leseBetrag('+4.20')).toBe(4.2);
  });
  it('rundet auf 2 Stellen', () => {
    expect(leseBetrag('1.006')).toBe(1.01);
  });
  it('leer gibt null', () => {
    expect(leseBetrag('')).toBeNull();
    expect(leseBetrag('  ')).toBeNull();
    expect(leseBetrag(null)).toBeNull();
  });
  it('ungueltig gibt NaN', () => {
    expect(leseBetrag('abc')).toBeNaN();
    expect(leseBetrag('-12.60-')).toBeNaN();
    expect(leseBetrag('1.2.3')).toBeNaN();
    expect(leseBetrag('-')).toBeNaN();
  });
  it('null bleibt null, nicht minus null', () => {
    expect(Object.is(leseBetrag('0.00-'), 0)).toBe(true);
  });
});
