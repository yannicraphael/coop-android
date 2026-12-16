// Sicherung vor Parameteränderungen (Brief 3.3, Audit F3).
// Jedes Parameterfeld speichert einzeln. Damit die Sicherung nicht von jedem
// Feld überschrieben wird, entsteht sie höchstens einmal pro 10 Minuten.

export const GRUND_PARAMETER = 'vor Parameteränderung';
export const ABSTAND_MS = 10 * 60 * 1000;

/** true, wenn vor einer Parameteränderung neu gesichert werden soll. */
export function parameterSicherungFaellig(backup, jetztMs, abstandMs = ABSTAND_MS){
  if (!backup || backup.grund !== GRUND_PARAMETER) return true;
  const t = Date.parse(backup.ts);
  if (isNaN(t)) return true;
  const alter = jetztMs - t;
  return alter < 0 || alter >= abstandMs;
}
