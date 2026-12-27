/* Welche Kalenderwochen im Monat standardmässig offen sind (UI-Brief 4.1, Entscheid 27.12.2026).
   Ohne Abhängigkeit von Oberfläche oder Firebase, darum mit Vitest prüfbar. */

/**
 * wochen: [{w, tage: [{ds: 'JJJJ-MM-TT'}]}] eines Monats, heuteIso: 'JJJJ-MM-TT'.
 * Offen ist die Woche mit heute, ab Freitag zusätzlich die Folgewoche, soweit sie
 * im selben Monat liegt. In anderen Monaten ist keine Woche offen.
 * Gibt die Wochennummern als Strings zurück.
 */
export function offeneWochen(wochen, heuteIso){
  const offen = new Set();
  const i = wochen.findIndex(wo => wo.tage.some(t => t.ds === heuteIso));
  if (i < 0) return offen;
  offen.add(String(wochen[i].w));
  const [y, m, d] = heuteIso.split('-').map(Number);
  const wt = new Date(y, m - 1, d).getDay();          // 0 = Sonntag
  if ((wt === 5 || wt === 6 || wt === 0) && wochen[i + 1]) offen.add(String(wochen[i + 1].w));
  return offen;
}
