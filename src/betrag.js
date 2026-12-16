// Betraege aus Eingabefeldern lesen. Coop schreibt Abzuege mit Minus hinten («12.60-»).

/**
 * Liest «12.60-», «-12.60», «−12.60», «1'234.50» oder «12,60».
 * Gibt null bei leerem Feld und NaN bei ungueltiger Eingabe zurueck; sonst auf 2 Stellen gerundet.
 */
export function leseBetrag(text){
  let t = String(text ?? '').replace(/\s| |'|’|CHF/gi, '').replace(/−/g, '-').replace(',', '.');
  if (t === '') return null;
  let neg = false;
  if (t.endsWith('-')){ neg = true; t = t.slice(0, -1); }
  if (t.startsWith('-')){ if (neg) return NaN; neg = true; t = t.slice(1); }
  if (t.startsWith('+') && !neg) t = t.slice(1);
  if (!/^(\d+\.?\d*|\.\d+)$/.test(t)) return NaN;
  const v = Math.round(Number(t) * 100) / 100;
  return neg && v !== 0 ? -v : v;
}
