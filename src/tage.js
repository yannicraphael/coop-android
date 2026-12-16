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
