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

/** Vollständige Arbeitsschicht eines Eintrags oder null. */
function schicht(e){
  if (!e || (e.t && e.t !== 'arbeit')) return null;
  if (!ZEIT.test(e.v || '') || !ZEIT.test(e.b || '') || e.b <= e.v) return null;
  return {v: e.v, b: e.b};
}

/**
 * Letzte vollständige Schicht (Beginn–Ende) vor `ds`: die vom Vortag, sonst die vom
 * nächstfrüheren Arbeitstag. Sucht höchstens 8 Wochen zurück, ohne Treffer null (Vorschlag in der Tageszeile).
 */
export function letzteSchicht(E, ds){
  const [y, m, d] = ds.split('-').map(Number);
  for (let n = 1; n <= 56; n++){
    const s = schicht(E[tagIso(new Date(y, m - 1, d - n))]);
    if (s) return s;
  }
  return null;
}

/**
 * Übliche Schichten für die Auswahl: zuerst der Vorschlag (letzteSchicht), dann die häufigsten
 * der 8 Wochen vor `ds`, bei Gleichstand die jüngere. Höchstens `max`, jede nur einmal.
 */
export function ueblicheSchichten(E, ds, max = 3){
  const [y, m, d] = ds.split('-').map(Number);
  const zahl = new Map();                // Reihenfolge = jüngste zuerst
  for (let n = 1; n <= 56; n++){
    const s = schicht(E[tagIso(new Date(y, m - 1, d - n))]);
    if (!s) continue;
    const k = s.v + s.b;
    zahl.set(k, {s, n: (zahl.has(k) ? zahl.get(k).n : 0) + 1});
  }
  const alle = [...zahl.values()];
  if (!alle.length) return [];
  const [erste, ...rest] = alle;
  return [erste, ...rest.sort((a, b) => b.n - a.n)].slice(0, max).map(x => x.s);
}

/** Gleicher Inhalt? Reihenfolge der Felder egal, undefined zählt wie nicht vorhanden. */
export function gleich(a, b){
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].every(k => gleich(a[k], b[k]));
}
