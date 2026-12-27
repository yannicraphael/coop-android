// Tests für Grundwerte und Migration der Parameter. Alle Werte sind ERFUNDEN.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { DEFAULTS, migriere, leseParameter } from '../src/parameter.js';

// Gespeicherter Stand wie in settings/main auf beiden Handys (v 8), mit erfundenen Werten
const gespeichert = () => ({
  ...JSON.parse(JSON.stringify(DEFAULTS)),
  v: 8, monatslohn: 3500.00, vollzeitlohn: 4000.00, pensum: 0.875,
  qstBis: '2030-12',
  ferienEntsch: {'2026-10': 12.34},
  ferienJahr: {'2026': 9},
  historie: {'2026-05': {b: 1000.00, n: 800.00, q: 50.00}},
  sonder: {'2026-09': {t: 'Erfundene Position', b: 111.10, d13: true}},
  jahre: {'2027': {monatslohn: 3600.00}},
});

describe('Grundwerte ohne persönliche Daten', () => {
  it('Lohn, Pensum und Abrechnungswerte sind leer', () => {
    expect(DEFAULTS.monatslohn).toBe(0);
    expect(DEFAULTS.vollzeitlohn).toBe(0);
    expect(DEFAULTS.pensum).toBe(0);
    expect(DEFAULTS.qstBis).toBe('');
    expect(DEFAULTS.historie).toEqual({});
    expect(DEFAULTS.sonder).toEqual({});
    expect(DEFAULTS.ferienEntsch).toEqual({});
    expect(DEFAULTS.ferienJahr).toEqual({});
  });
  it('Parameterstand bleibt 8', () => {
    expect(DEFAULTS.v).toBe(8);
  });
  it('src/ enthält keine der früheren Lohnbeträge mehr', () => {
    // Prüfmuster bewusst ohne die echten Beträge: nur Merkmale der früheren Einträge
    const code = readdirSync('src').filter(f => f.endsWith('.js'))
      .map(f => readFileSync('src/' + f, 'utf8')).join('\n');
    expect(code).not.toMatch(/sonder:\s*\{\s*'/);
    expect(code).not.toMatch(/historie:\s*\{\s*'/);
    expect(code).not.toMatch(/Heirat/);
  });
});

describe('Migration', () => {
  it('lässt einen gespeicherten Stand v 8 unverändert', () => {
    const s = gespeichert();
    const vorher = JSON.parse(JSON.stringify(s));
    expect(migriere(s)).toBe(false);
    expect(s).toEqual(vorher);
  });
  it('Laden wie in der App: gespeicherte Werte gewinnen über die Grundwerte', () => {
    const roh = JSON.parse(JSON.stringify(gespeichert()));
    const s = Object.assign({}, DEFAULTS, roh);
    migriere(s);
    expect(s).toEqual(roh);
  });
  it('alter Stand (v 5) behält eigenen Lohn und eigene Positionen', () => {
    const s = {...gespeichert(), v: 5};
    migriere(s);
    expect(s.v).toBe(8);
    expect(s.monatslohn).toBe(3500.00);
    expect(s.pensum).toBe(0.875);
    expect(s.qstBis).toBe('2030-12');
    expect(s.sonder).toEqual({'2026-09': {t: 'Erfundene Position', b: 111.10, d13: true}});
    expect(s.dreizehnterMonat).toBe(11);
  });
  it('sehr alter Stand (v 2) behält eigenen Ferienanspruch', () => {
    const s = {...gespeichert(), v: 2};
    migriere(s);
    expect(s.ferienJahr).toEqual({'2026': 9});
    expect(s.zNachtZeit).toBe(0.10);
  });
});

describe('leseParameter', () => {
  it('speichert ein leeres oder ungültiges Feld nicht als 0', () => {
    ['', '  ', null, undefined, 'abc', '-5'].forEach(x => expect(leseParameter('vollzeitlohn', x)).toBeNull());
    expect(leseParameter('ahv', '', true)).toBeNull();
  });
  it('verbietet 0 nur dort, wo damit alles 0 würde', () => {
    expect(leseParameter('vollzeitlohn', '0')).toBeNull();
    expect(leseParameter('pensum', '0', true)).toBeNull();
    expect(leseParameter('pkSpar', '0', true)).toBe(0);
    expect(leseParameter('pause', '0')).toBe(0);
  });
  it('liest Zahlen und Prozente innerhalb der Grenzen', () => {
    expect(leseParameter('vollzeitlohn', '5000.05')).toBe(5000.05);
    expect(leseParameter('pensum', '80', true)).toBe(0.8);
    expect(leseParameter('pensum', '100', true)).toBe(1);
    expect(leseParameter('pensum', '101', true)).toBeNull();
    expect(leseParameter('dreizehnterMonat', '11')).toBe(11);
    expect(leseParameter('dreizehnterMonat', '13')).toBeNull();
  });
  it('liest das Anzeigeformat mit Apostroph, Leerzeichen und Komma (UI10)', () => {
    expect(leseParameter('vollzeitlohn', "4'500.00")).toBe(4500);
    expect(leseParameter('vollzeitlohn', '4’500.05')).toBe(4500.05);
    expect(leseParameter('pkSchwelle', ' 22 680.00 ')).toBe(22680);
    expect(leseParameter('pause', '0,75')).toBe(0.75);
    expect(leseParameter('ahv', '5,30', true)).toBeCloseTo(0.053, 10);
    expect(leseParameter('vollzeitlohn', "4'5x0")).toBeNull();
  });
});
