/* Merkt sich, ob Schreibvorgänge noch nicht beim Server angekommen sind.
   Firestore mit lokalem Zwischenspeicher meldet ein set() erst als erledigt,
   wenn der Server es bestätigt hat. Offline bleibt das Versprechen also offen.
   Das Symbol erscheint erst nach `verzug` ms, damit es bei normalem Netz nicht flackert,
   und sofort, wenn ein Schreibversuch fehlschlug. */
export function syncWaechter(anzeigen, verzug = 3000){
  let offen = 0, fehler = false, sichtbar = false, timer = null;
  const setze = v => { if (v !== sichtbar){ sichtbar = v; anzeigen(v); } };
  const pruefe = () => setze(fehler || (offen > 0 && timer === null));
  return {
    /** Schreibvorgang verfolgen. Gibt das Versprechen unverändert weiter. */
    verfolge(p){
      offen++;
      if (offen === 1){ clearTimeout(timer); timer = setTimeout(() => { timer = null; pruefe(); }, verzug); }
      return p.then(
        r => { offen--; fehler = false; if (offen === 0){ clearTimeout(timer); timer = null; } pruefe(); return r; },
        e => { offen--; fehler = true; pruefe(); throw e; });
    },
    /** Symbol ausblenden, z. B. bei Nur-Lesen (dort wird nie synchronisiert). */
    zuruecksetzen(){ fehler = false; offen = 0; clearTimeout(timer); timer = null; setze(false); },
    get sichtbar(){ return sichtbar; }
  };
}
