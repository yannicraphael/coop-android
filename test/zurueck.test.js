// Tests für die Zurück-Taste (src/zurueck.js).
import { describe, it, expect } from 'vitest';
import { zurueckZiel } from '../src/zurueck.js';

describe('zurueckZiel', () => {
  it('schliesst zuerst ein offenes Fenster', () => {
    expect(zurueckZiel({fensterOffen: true, login: false, tab: 'einst'})).toBe('fenster');
    expect(zurueckZiel({fensterOffen: true, login: false, tab: 'monat'})).toBe('fenster');
  });
  it('geht von Jahr und Einstellungen zu Monat', () => {
    expect(zurueckZiel({fensterOffen: false, login: false, tab: 'jahr'})).toBe('monat');
    expect(zurueckZiel({fensterOffen: false, login: false, tab: 'einst'})).toBe('monat');
  });
  it('verlässt die App von Monat und von der Anmeldung aus', () => {
    expect(zurueckZiel({fensterOffen: false, login: false, tab: 'monat'})).toBe('minimieren');
    expect(zurueckZiel({fensterOffen: false, login: true, tab: 'einst'})).toBe('minimieren');
  });
});
