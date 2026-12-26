// Tests für das Speichern pro Tag. Alle Schichten und Daten sind ERFUNDEN.
import { describe, it, expect, vi, beforeEach } from 'vitest';

const aufrufe = [];
vi.mock('firebase/app', () => ({ initializeApp: () => ({}) }));
vi.mock('firebase/auth', () => ({}));
vi.mock('firebase/firestore', () => {
  class FieldPath { constructor(...teile){ this.teile = teile; } }
  const LOESCHEN = {loeschen: true};
  return {
    FieldPath,
    deleteField: () => LOESCHEN,
    doc: (fs, path) => ({path}),
    collection: (fs, name) => ({name}),
    onSnapshot: () => () => {},
    setDoc: (ref, data, opt) => { aufrufe.push({path: ref.path, data, opt}); return Promise.resolve(); },
    initializeFirestore: () => ({}), persistentLocalCache: () => ({}), persistentSingleTabManager: () => ({}),
  };
});

const { wrap } = await import('../src/firebase.js');
const { gleich, ymOf, tagWert, uebernimmMonat } = await import('../src/tage.js');

beforeEach(() => { aufrufe.length = 0; });

describe('Schreiben eines Tages (firebase.js)', () => {
  it('schreibt nur entries.<Tag> im Monatsdokument', async () => {
    await wrap({}).doc('monate/2031-03').setzeTag('2031-03-04', {v: '06:00', b: '14:30', t: 'arbeit'});
    expect(aufrufe).toHaveLength(1);
    const a = aufrufe[0];
    expect(a.path).toBe('monate/2031-03');
    expect(a.data).toEqual({entries: {'2031-03-04': {v: '06:00', b: '14:30', t: 'arbeit'}}});
    expect(a.opt.mergeFields).toHaveLength(1);
    expect(a.opt.mergeFields[0].teile).toEqual(['entries', '2031-03-04']);
  });
  it('null entfernt den Tag mit deleteField()', async () => {
    await wrap({}).doc('monate/2031-03').setzeTag('2031-03-04', null);
    expect(aufrufe[0].data.entries['2031-03-04']).toEqual({loeschen: true});
    expect(aufrufe[0].opt.mergeFields[0].teile).toEqual(['entries', '2031-03-04']);
  });
  it('lässt undefined-Felder weg (Firestore lehnt sie ab)', async () => {
    await wrap({}).doc('monate/2031-03').setzeTag('2031-03-05', {v: '07:00', b: undefined});
    expect(aufrufe[0].data.entries['2031-03-05']).toEqual({v: '07:00'});
  });
  it('ganzer Monat wird weiterhin ohne merge geschrieben', async () => {
    await wrap({}).doc('monate/2031-03').set({entries: {}});
    expect(aufrufe[0].opt).toBeUndefined();
  });
});

describe('Abgleich mit dem Serverstand (tage.js)', () => {
  it('ymOf liefert den Monat', () => { expect(ymOf('2031-03-04')).toBe('2031-03'); });

  it('tagWert: Kopie oder null', () => {
    const E = {'2031-03-04': {v: '06:00', b: '14:30'}};
    const w = tagWert(E, '2031-03-04');
    expect(w).toEqual(E['2031-03-04']);
    expect(w).not.toBe(E['2031-03-04']);
    expect(tagWert(E, '2031-03-05')).toBeNull();
  });

  it('übernimmt den Monat vom Server und lässt andere Monate unverändert', () => {
    const E = {'2031-02-27': {v: '08:00', b: '16:00'}, '2031-03-01': {v: '09:00', b: '17:00'}};
    uebernimmMonat(E, '2031-03', {'2031-03-02': {t: 'ferien'}}, new Set());
    expect(E).toEqual({'2031-02-27': {v: '08:00', b: '16:00'}, '2031-03-02': {t: 'ferien'}});
  });

  it('gleichzeitige Eingaben: Tag des anderen Handys kommt dazu, eigener offener Tag bleibt', () => {
    // Handy A hat den 4. erfasst, das Schreiben ist noch offen
    const E = {'2031-03-04': {v: '06:00', b: '14:30'}};
    const offen = new Set(['2031-03-04']);
    // Server kennt nur den 5. von Handy B
    uebernimmMonat(E, '2031-03', {'2031-03-05': {v: '13:00', b: '21:30'}}, offen);
    expect(E).toEqual({
      '2031-03-04': {v: '06:00', b: '14:30'},
      '2031-03-05': {v: '13:00', b: '21:30'},
    });
  });

  it('offener gelöschter Tag kommt nicht vom Server zurück', () => {
    const E = {};
    uebernimmMonat(E, '2031-03', {'2031-03-04': {v: '06:00', b: '14:30'}}, new Set(['2031-03-04']));
    expect(E).toEqual({});
  });

  it('gelöschtes Monatsdokument leert den Monat', () => {
    const E = {'2031-03-04': {v: '06:00', b: '14:30'}, '2031-04-01': {t: 'frei'}};
    uebernimmMonat(E, '2031-03', null, new Set());
    expect(E).toEqual({'2031-04-01': {t: 'frei'}});
  });

  it('Datenformat bleibt monate/JJJJ-MM -> {entries: {Tag: {v,b,t}}} (keine Migration nötig)', () => {
    const server = {'2031-03-04': {v: '06:00', b: '14:30', t: 'arbeit'}};
    const E = uebernimmMonat({}, '2031-03', server, new Set());
    expect(tagWert(E, '2031-03-04')).toEqual(server['2031-03-04']);
  });
});

describe('gleich', () => {
  it('vergleicht den Inhalt unabhängig von der Reihenfolge', () => {
    expect(gleich({a: 1, b: {c: [1, 2]}}, {b: {c: [1, 2]}, a: 1})).toBe(true);
    expect(gleich({v: '08:00', b: undefined}, {v: '08:00'})).toBe(true);
  });
  it('erkennt geänderte, neue und entfernte Werte', () => {
    expect(gleich({v: '08:00'}, {v: '09:00'})).toBe(false);
    expect(gleich({}, {x: ''})).toBe(false);
    expect(gleich({x: 0}, {})).toBe(false);
    expect(gleich({a: {}}, {a: null})).toBe(false);
  });
});
