// Tests für das Sync-Symbol (src/sync.js).
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { syncWaechter } from '../src/sync.js';

function offenesVersprechen(){
  let ok, nein;
  const p = new Promise((a, b) => { ok = a; nein = b; });
  return {p, ok, nein};
}

describe('syncWaechter', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('zeigt nichts, wenn der Server rasch bestätigt', async () => {
    const anz = vi.fn();
    const w = syncWaechter(anz, 3000);
    const v = offenesVersprechen();
    const fertig = w.verfolge(v.p);
    await vi.advanceTimersByTimeAsync(500);
    v.ok(); await fertig;
    await vi.advanceTimersByTimeAsync(5000);
    expect(anz).not.toHaveBeenCalled();
    expect(w.sichtbar).toBe(false);
  });

  it('zeigt das Symbol offline nach dem Verzug und blendet es nach Bestätigung aus', async () => {
    const anz = vi.fn();
    const w = syncWaechter(anz, 3000);
    const v = offenesVersprechen();
    const fertig = w.verfolge(v.p);
    await vi.advanceTimersByTimeAsync(3000);
    expect(w.sichtbar).toBe(true);
    v.ok(); await fertig;
    expect(w.sichtbar).toBe(false);
    expect(anz.mock.calls).toEqual([[true], [false]]);
  });

  it('bleibt sichtbar, solange noch ein zweiter Vorgang offen ist', async () => {
    const w = syncWaechter(() => {}, 3000);
    const a = offenesVersprechen(), b = offenesVersprechen();
    const fa = w.verfolge(a.p), fb = w.verfolge(b.p);
    await vi.advanceTimersByTimeAsync(3000);
    a.ok(); await fa;
    expect(w.sichtbar).toBe(true);
    b.ok(); await fb;
    expect(w.sichtbar).toBe(false);
  });

  it('zeigt einen Fehler sofort und gibt ihn weiter', async () => {
    const w = syncWaechter(() => {}, 3000);
    const v = offenesVersprechen();
    const fertig = w.verfolge(v.p);
    v.nein(new Error('unavailable'));
    await expect(fertig).rejects.toThrow('unavailable');
    expect(w.sichtbar).toBe(true);
    // nächster erfolgreicher Schreibvorgang räumt auf
    await w.verfolge(Promise.resolve());
    expect(w.sichtbar).toBe(false);
  });

  it('zuruecksetzen blendet aus', async () => {
    const w = syncWaechter(() => {}, 0);
    w.verfolge(new Promise(() => {}));
    await vi.advanceTimersByTimeAsync(1);
    expect(w.sichtbar).toBe(true);
    w.zuruecksetzen();
    expect(w.sichtbar).toBe(false);
  });
});
