// Abgleich der Tageseinträge eines Monats mit dem Stand aus Firestore.
// Reine Funktionen ohne Firebase, damit sie sich testen lassen.

export const ymOf = ds => ds.slice(0, 7);

/** Wert, der für einen Tag geschrieben wird: Kopie des Eintrags oder null (= Tag löschen). */
export function tagWert(E, ds){
  return E[ds] ? Object.assign({}, E[ds]) : null;
}

/**
 * Übernimmt den Serverstand eines Monats in E.
 * Tage in `offen` (eigene Änderung wartet noch aufs Schreiben) bleiben wie sie sind.
 * entries = null bedeutet: Monatsdokument gibt es nicht (mehr).
 */
export function uebernimmMonat(E, ym, entries, offen){
  Object.keys(E).forEach(k => { if (ymOf(k) === ym && !offen.has(k)) delete E[k]; });
  const ents = entries || {};
  Object.keys(ents).forEach(k => {
    if (ymOf(k) === ym && !offen.has(k)) E[k] = Object.assign({}, ents[k]);
  });
  return E;
}

const ZEIT = /^([01]\d|2[0-3]):[0-5]\d$/;
const tagIso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;

/**
 * Häufigste vollständige Schicht (Beginn–Ende) am selben Wochentag in den 8 Wochen vor `ds`.
 * Bei Gleichstand gewinnt die jüngste. Ohne Treffer: null (Brief 3.2, ↧-Knopf).
 */
export function vorschlagSchicht(E, ds){
  const [y, m, d] = ds.split('-').map(Number);
  const zaehler = new Map();                    // "v–b" -> {v, b, n, juengste}
  for (let w = 1; w <= 8; w++){
    const e = E[tagIso(new Date(y, m - 1, d - 7 * w))];
    if (!e || (e.t && e.t !== 'arbeit')) continue;
    if (!ZEIT.test(e.v || '') || !ZEIT.test(e.b || '') || e.b <= e.v) continue;
    const k = e.v + '–' + e.b;
    const z = zaehler.get(k) || {v: e.v, b: e.b, n: 0, juengste: w};
    z.n++;
    zaehler.set(k, z);
  }
  let best = null;
  zaehler.forEach(z => {
    if (!best || z.n > best.n || (z.n === best.n && z.juengste < best.juengste)) best = z;
  });
  return best ? {v: best.v, b: best.b} : null;
}

/** Gleicher Inhalt? Reihenfolge der Felder egal, undefined zählt wie nicht vorhanden. */
export function gleich(a, b){
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].every(k => gleich(a[k], b[k]));
}
