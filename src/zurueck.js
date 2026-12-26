/** Zurück-Taste/-Geste: Was passiert als Nächstes?
    Offenes Fenster schliessen, sonst zu «Monat», sonst App in den Hintergrund. */
export function zurueckZiel({fensterOffen, login, tab}){
  if (fensterOffen) return 'fenster';
  if (!login && tab !== 'monat') return 'monat';
  return 'minimieren';
}
