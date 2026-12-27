import './style.css';
import { App } from '@capacitor/app';
import { zurueckZiel } from './zurueck.js';
import { startFirebase, signIn, signOutUser, onUser } from './firebase.js';
import { laden, aktiviere, P, pad, iso, kw, hhmm, addDays, feiertage, r5,
  tagStunden, stundenansatz, satzAbend, satzNacht, satzSonntag, jahreslohn, versicherterLohn,
  pkAbzug, sozSatz, sonder13, dreizehnter, tagDaten, monatsDaten, zeitkonto,
  vollstaendig, zaehltMonat, jahresDaten, saldoKachel, kontoBis } from './rechnen.js';
import { DEFAULTS, migriere, leseParameter } from './parameter.js';
import { gleich, ymOf, tagWert, uebernimmMonat, letzteSchicht } from './tage.js';
import { syncWaechter } from './sync.js';
import { offeneWochen } from './wochen.js';
import { leseBetrag } from './betrag.js';
import { parameterSicherungFaellig, GRUND_PARAMETER, abrechnungsMonate } from './sicherung.js';


/* ------------------------------------------------------------ Darstellung */
const THEMES = {
  standard: {n:'Standard',
    l:{navy:'#1f3a5f',mid:'#35618f',accent:'#4a7fb5',bg:'#f4f6f9',surface:'#ffffff',surface2:'#eef2f7',text:'#17212e',muted:'#606e7e',line:'#d7dfe8',ok:'#1e8449',warn:'#94600b',bad:'#b03a2e',cool:'#1f618d',rule:'#1f3a5f',edge:'rgba(0,0,0,.16)'},
    d:{navy:'#0f1b2a',mid:'#2b4f74',accent:'#6fa3d6',bg:'#0d131b',surface:'#161f2b',surface2:'#1d2836',text:'#e6edf5',muted:'#93a3b5',line:'#2a3747',ok:'#4cc38a',warn:'#e0a84a',bad:'#e8705f',cool:'#6fa3d6',rule:'#4a7294',edge:'rgba(255,255,255,.16)'}},
  graphit: {n:'Graphit',
    l:{navy:'#333c4c',mid:'#505b72',accent:'#66748e',bg:'#f4f4f6',surface:'#ffffff',surface2:'#f1f2f4',text:'#1d2025',muted:'#6a6d75',line:'#dddfe4',ok:'#1e8449',warn:'#94600b',bad:'#b03a2e',cool:'#1f618d',rule:'#333c4c',edge:'rgba(0,0,0,.16)'},
    d:{navy:'#171a21',mid:'#414a5d',accent:'#909db6',bg:'#121317',surface:'#1d2025',surface2:'#24272e',text:'#eaecf0',muted:'#9da1a9',line:'#33363e',ok:'#4cc38a',warn:'#e0a84a',bad:'#e8705f',cool:'#6fa3d6',rule:'#626c7e',edge:'rgba(255,255,255,.16)'}},
  indigo: {n:'Indigo',
    l:{navy:'#2c1f60',mid:'#46348d',accent:'#5f49b6',bg:'#f3f2f8',surface:'#ffffff',surface2:'#efeef7',text:'#1b162c',muted:'#6e6786',line:'#dbd8e9',ok:'#1e8449',warn:'#94600b',bad:'#b03a2e',cool:'#1f618d',rule:'#2c1f60',edge:'rgba(0,0,0,.16)'},
    d:{navy:'#140f29',mid:'#392b73',accent:'#8875d7',bg:'#100d1c',surface:'#1b162c',surface2:'#211c35',text:'#e8e5f6',muted:'#9993b4',line:'#2f2a47',ok:'#4cc38a',warn:'#e0a84a',bad:'#e8705f',cool:'#6fa3d6',rule:'#5a4b95',edge:'rgba(255,255,255,.16)'}},
  salbei: {n:'Salbei',
    l:{navy:'#265947',mid:'#3c8067',accent:'#3f7e67',bg:'#f2f7f5',surface:'#ffffff',surface2:'#eff6f3',text:'#192a23',muted:'#5e736b',line:'#dae7e2',ok:'#1e8449',warn:'#94600b',bad:'#b03a2e',cool:'#1f618d',rule:'#265947',edge:'rgba(0,0,0,.16)'},
    d:{navy:'#12261f',mid:'#336b57',accent:'#7ccbae',bg:'#0f1a16',surface:'#192a23',surface2:'#1f332b',text:'#e7f4ef',muted:'#96b0a7',line:'#2d433b',ok:'#4cc38a',warn:'#e0a84a',bad:'#e8705f',cool:'#6fa3d6',rule:'#538d78',edge:'rgba(255,255,255,.16)'}},
  terra: {n:'Terrakotta',
    l:{navy:'#5e3222',mid:'#8a4e38',accent:'#a76248',bg:'#f8f4f2',surface:'#ffffff',surface2:'#f6f0ee',text:'#2b1c17',muted:'#7b6861',line:'#e8ddd9',ok:'#1e8449',warn:'#94600b',bad:'#8d1b35',cool:'#1f618d',rule:'#5e3222',edge:'rgba(0,0,0,.16)'},
    d:{navy:'#281610',mid:'#713f2e',accent:'#d28e75',bg:'#1b110e',surface:'#2b1c17',surface2:'#34231d',text:'#f5eae5',muted:'#b29c94',line:'#46322b',ok:'#4cc38a',warn:'#e0a84a',bad:'#ff7a93',cool:'#6fa3d6',rule:'#92604e',edge:'rgba(255,255,255,.16)'}},
  ozean: {n:'Ozean',
    l:{navy:'#1f5560',mid:'#337b8a',accent:'#377d8b',bg:'#f2f7f8',surface:'#ffffff',surface2:'#eef5f7',text:'#16282c',muted:'#5b7277',line:'#d8e6e9',ok:'#1e8449',warn:'#94600b',bad:'#b03a2e',cool:'#1f618d',rule:'#1f5560',edge:'rgba(0,0,0,.16)'},
    d:{navy:'#0f2529',mid:'#2b6773',accent:'#71c5d6',bg:'#0d191c',surface:'#16282c',surface2:'#1c3135',text:'#e5f3f6',muted:'#93aeb4',line:'#2a4247',ok:'#4cc38a',warn:'#e0a84a',bad:'#e8705f',cool:'#6fa3d6',rule:'#4b8995',edge:'rgba(255,255,255,.16)'}},
};

const UIKEY = 'lohnapp-ui';
// Nur lokal auf diesem Geraet — die gemeinsamen Parameter bleiben davon unberuehrt,
// so kann jede Person ihre eigene Darstellung waehlen.
let UI = {theme:'standard', modus:'auto'};
function uiLoad(){
  try { const r = JSON.parse(localStorage.getItem(UIKEY) || 'null');
        if (r && typeof r === 'object') UI = Object.assign(UI, r); } catch(e){}
}
function uiSave(){ try { localStorage.setItem(UIKEY, JSON.stringify(UI)); } catch(e){} }
const mqDark = (window.matchMedia)
  ? matchMedia('(prefers-color-scheme: dark)')
  : {matches:false, addEventListener(){}, addListener(){}};
function istDunkel(){ return UI.modus === 'dark' || (UI.modus === 'auto' && mqDark.matches); }
function themeAkt(){ return THEMES[UI.theme] || THEMES.standard; }
function applyTheme(){
  const dunkel = istDunkel(), p = dunkel ? themeAkt().d : themeAkt().l;
  const r = document.documentElement;
  r.setAttribute('data-theme', dunkel ? 'dark' : 'light');
  Object.keys(p).forEach(k => r.style.setProperty('--' + k, p[k]));
  const m = document.getElementById('tc');
  if (m) m.setAttribute('content', dunkel ? p.surface : p.navy);   // Statusleiste wie die Kopfzeile
}
function renderDarstellung(){
  const dunkel = istDunkel();
  document.querySelectorAll('#modus button').forEach(b =>
    b.classList.toggle('on', b.dataset.m === UI.modus));
  document.getElementById('darstwahl').textContent =
    `${{auto:'System', light:'Hell', dark:'Dunkel'}[UI.modus] || 'System'} · ${themeAkt().n}`;
  document.getElementById('themes').innerHTML = Object.keys(THEMES).map(k => {
    const t = THEMES[k], p = dunkel ? t.d : t.l;
    return `<button class="th${k === UI.theme ? ' on' : ''}" data-t="${k}">
      <span class="sw" style="background:${p.bg}">
        <i style="background:${p.navy}"></i><i style="background:${p.accent}"></i>
        <i style="background:${p.surface}"></i></span>
      <span class="thn">${t.n}</span></button>`;
  }).join('');
}
function initDarstellung(){
  renderDarstellung();
  document.getElementById('modus').addEventListener('click', ev => {
    const b = ev.target.closest('button[data-m]'); if (!b) return;
    UI.modus = b.dataset.m; uiSave(); applyTheme(); renderDarstellung();
  });
  document.getElementById('themes').addEventListener('click', ev => {
    const b = ev.target.closest('button[data-t]'); if (!b) return;
    UI.theme = b.dataset.t; uiSave(); applyTheme(); renderDarstellung();
  });
  document.getElementById('themereset').onclick = () => {
    UI = {theme:'standard', modus:'auto'};
    try { localStorage.removeItem(UIKEY); } catch(e){}
    applyTheme(); renderDarstellung();
  };
  const folgen = () => { if (UI.modus === 'auto'){ applyTheme(); renderDarstellung(); } };
  if (mqDark.addEventListener) mqDark.addEventListener('change', folgen);
  else if (mqDark.addListener) mqDark.addListener(folgen);
}


/* ---------------------------------------------------------------- Helfer */
const MON = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const MK = ['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
const WD  = ['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
const chf = n => (n==null||isNaN(n)) ? '–' : n.toLocaleString('de-CH',{minimumFractionDigits:2,maximumFractionDigits:2});
// Anzeige mit echtem Minuszeichen «−» wie bei den Abzügen (Audit S4)
const std = n => (n==null||isNaN(n)) ? '–' : n.toLocaleString('de-CH',{minimumFractionDigits:2,maximumFractionDigits:2}).replace('-', '−');
const pct = n => (n*100).toLocaleString('de-CH',{minimumFractionDigits:2,maximumFractionDigits:2}) + '%';
const sgn = n => (n>0?'+':'') + std(n);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// "1425" / "14:25" / "9" / "930" -> "14:25" | null
function parseZeit(raw){
  if (raw == null) return null;
  const s = String(raw).trim();
  if (!s) return '';
  const dig = s.replace(/\D/g,'');
  if (!dig) return null;
  let h, m;
  if (dig.length <= 2){ h = +dig; m = 0; }
  else if (dig.length === 3){ h = +dig.slice(0,1); m = +dig.slice(1); }
  else { h = +dig.slice(0,2); m = +dig.slice(2,4); }
  if (!(h >= 0 && h <= 23 && m >= 0 && m <= 59)) return null;
  return pad(h) + ':' + pad(m);
}
function autoFormat(v){
  const d = String(v).replace(/\D/g,'').slice(0,4);
  return d.length > 2 ? d.slice(0,2) + ':' + d.slice(2) : d;
}

/* ---------------------------------------------------------------- Parameter */

let S = Object.assign({}, DEFAULTS);   // Einstellungen
let E = {};                            // Einträge  "YYYY-MM-DD" -> {v,b,t}
let A = {};                            // Abrechnung "YYYY-MM" -> {std,abend,nacht,soft,brutto,netto}
// Ansicht: nur auf diesem Handy, nicht gespeichert, beim Start immer heute (Brief 1.2).
// monat/jahr gehoeren zum Screen «Monat», jahrTab zu «Jahr» und den Lohnparametern.
// Das gemeinsame Feld S.jahr folgt nur dem Monat-Screen und wird sonst nicht gelesen,
// sonst wuerde ein Jahreswechsel auf einem Handy auch das andere umschalten.
const HEUTE0 = new Date();
const ANSICHT = { tab: 'monat', monat: HEUTE0.getMonth(),
  jahr: Math.max(DEFAULTS.minJahr, HEUTE0.getFullYear()),
  jahrTab: Math.max(DEFAULTS.minJahr, HEUTE0.getFullYear()),
  tag: null,     // Tag, dessen Felder gerade offen sind (höchstens einer)
  wochen: {} };   // "JJJJ-MM" -> Kalenderwochen, die von Hand auf- oder zugeklappt wurden (F2)
function minJahr(){ return S.minJahr || DEFAULTS.minJahr || 1900; }
function jahrAnsicht(){ S.jahr = ANSICHT.jahr; }
const PENDING = new Set(); // Monate mit noch nicht geschriebener Änderung (ganzer Monat)
const OFFEN = new Set();   // Tage, deren Änderung noch auf das Schreiben wartet


/* ---------------------------------------------------------------- Rendering */
function kpi(label, value, note, cls){
  // Waehrung als kleines Praefix, damit der Betrag auf einer Zeile bleibt
  const v = String(value).startsWith('CHF ')
    ? `<span class="cur">CHF</span><span>${String(value).slice(4)}</span>`
    : `<span>${value}</span>`;
  return `<div class="kpi"><div class="l">${label}</div>
    <div class="v ${cls||''}">${v}</div>${note?`<div class="n">${note}</div>`:''}</div>`;
}
/* Eine Zeile belegt vier Rasterspalten: Text, Satz, Herleitung, Betrag.
   Dadurch fluchten Saetze und Betraege ueber alle Zeilen einer Karte hinweg. */
function row(l, v, s, cls, sum, p){
  // Laengere Fliesstexte duerfen umbrechen, Zahlen nie.
  const lang = x => { const r = String(x).replace(/<[^>]*>/g,'');
    return r.length > 13 && /\s/.test(r) && /([A-Za-zÄÖÜäöüß]{4}| · )/.test(r) ? ' txt' : ''; };
  const txt = lang(v);
  return `<div class="row${sum?' sum':''}"><div class="l">${l}</div><div class="p">${p||''}</div>`
    + `<div class="s${s?lang(s):''}">${s||''}</div>`
    + `<div class="v"><span class="${cls||''}${txt}">${v}</span></div></div>`;
}

function renderMonat(){
  jahrAnsicht();
  laden(S, E);
  const M = monatsDaten(ANSICHT.jahr, ANSICHT.monat);

  let h = `<div class="kpis" id="mkpis"></div>
  <div id="mnextjobs"></div>
  <div class="card"><div class="daygrid" id="mdays">`;

  const heuteIso = iso(new Date());
  const mk = `${ANSICHT.jahr}-${pad(ANSICHT.monat+1)}`;
  const gemerkt = ANSICHT.wochen[mk];
  const wochen = [];
  M.tage.forEach(t => {
    const w = kw(t.d);
    if (!wochen.length || wochen[wochen.length-1].w !== w) wochen.push({w, tage: []});
    wochen[wochen.length-1].tage.push(t);
  });
  const standard = offeneWochen(wochen, heuteIso);   // laufende Woche, ab Freitag auch die nächste
  const spanne = (a, z) =>
    `${a.getDate() === z.getDate() ? '' : a.getDate()+'.–'}${z.getDate()}.${pad(ANSICHT.monat+1)}.`;
  const woche = (id, titel, tage, inhalt) => {
    const offen = gemerkt ? gemerkt.includes(id) : standard.has(id);
    return `<details class="wk" data-w="${id}"${offen ? ' open' : ''}><summary>`
      + `<span class="wn">${titel}</span><span class="wd">${spanne(tage[0].d, tage[tage.length-1].d)}</span>`
      + `<span class="ws" id="ws-${id}"></span></summary>${inhalt}</details>`;
  };
  const kwHtml = wo => woche(String(wo.w), 'KW ' + wo.w, wo.tage,
    wo.tage.map(t => `<div class="day${t.ds === heuteIso ? ' heute' : ''}" id="d-${t.ds}"></div>`).join(''));
  // Laufender Monat: ab zwei früheren Wochen eine Zeile, damit heute sichtbar bleibt (T1)
  const iHeute = wochen.findIndex(wo => wo.tage.some(t => t.ds === heuteIso));
  const frueher = iHeute >= 2 ? wochen.slice(0, iHeute) : [];
  if (frueher.length)
    h += woche('frueher', 'Frühere Wochen', frueher.flatMap(wo => wo.tage), frueher.map(kwHtml).join(''));
  h += wochen.slice(frueher.length).map(kwHtml).join('');
  h += `</div></div>`
    + klapp('lohnber', 'Lohnberechnung', '<div class="rows" id="mcalc"></div><div class="note" id="mtax"></div>')
    + klapp('zeit', 'Arbeitszeit', '<div class="rows" id="mtime"></div>');

  // Abrechnung pruefen: zu, ausser es gibt im Monat schon Abgleichwerte mit Differenz
  const F = [['abend','Abendstunden'],['nacht','Nachtstunden'],
             ['soft','Sonntagsstunden'],['brutto','Bruttolohn'],['netto','Nettolohn'],
             ['vor','Vorauszahlung'],['konto','Zeitkonto']];
  // Tabelle: Posten | App | Abrechnung (Feld) | Status (✓ oder Differenz)
  let ab = `<table class="abr"><thead><tr><th scope="col">Posten</th><th scope="col">App</th>
      <th scope="col">Abrechnung</th><th scope="col"><span class="sr">Differenz</span></th></tr></thead><tbody>
    <tr><th scope="row">Abs.Entsch. Ferien</th><td class="app">–</td>
      <td class="feld"><input class="inp" type="text" inputmode="decimal" id="fent" aria-label="Abs.Entsch. Ferien / Feiertage" placeholder="–"></td><td class="st"></td></tr>`;
  F.forEach(([k,l]) => {
    // Zeitsaldo als Text: Coop schreibt das Minus hinten («12.60-»), die Zahlentastatur hat oft keins
    const im = k === 'konto' ? 'text' : 'decimal';
    ab += `<tr><th scope="row">${l}</th><td class="app"><span id="ac-${k}">–</span></td>
      <td class="feld"><input class="inp" type="text" inputmode="${im}" autocomplete="off" data-abr="${k}" aria-label="${l} laut Abrechnung" placeholder="–"></td>
      <td class="st"><span id="ad-${k}"></span></td></tr>`;
  });
  ab += `</tbody></table>`;
  // Offen bei Abweichung oder im Vormonat, solange nichts eingetragen ist; künftige Monate ohne Block (UI8)
  const h0 = new Date(), jetztMk = `${h0.getFullYear()}-${pad(h0.getMonth()+1)}`;
  const vorMk = h0.getMonth() === 0 ? `${h0.getFullYear()-1}-12` : `${h0.getFullYear()}-${pad(h0.getMonth())}`;
  const leerAbr = !Object.values(A[mk] || {}).some(v => v != null && v !== '')
    && !(S.ferienEntsch && S.ferienEntsch[mk]);
  if (mk <= jetztMk)
    h += klapp('abr', 'Abrechnung prüfen', ab,
      !ABR_ZU.has(mk) && (abgleich(M, A[mk]).diff || (mk === vorMk && leerAbr)));

  const host = document.getElementById('tab-monat');
  host.innerHTML = h;

  document.getElementById('mdays').addEventListener('click', tagKlick);

  // Betraege: «12.60-» und «-12.60» sind negativ; nach Verlassen auf 2 Stellen
  const betrag = (el, speichern) => {
    el.addEventListener('focus', () => el.select());
    el.addEventListener('change', () => {
      const v = leseBetrag(el.value);
      if (Number.isNaN(v)){ el.classList.add('bad'); return; }
      el.classList.remove('bad');
      el.value = zeigeBetrag(v);
      speichern(v);
    });
  };
  const fent = document.getElementById('fent');
  if (fent){
    fent.value = zeigeBetrag(S.ferienEntsch && S.ferienEntsch[mk]);
    betrag(fent, v => {
      S.ferienEntsch = Object.assign({}, S.ferienEntsch);
      if (v === null || v === 0) delete S.ferienEntsch[mk];
      else S.ferienEntsch[mk] = v;
      saveSettings(); updateMonat();
    });
  }
  host.querySelectorAll('[data-abr]').forEach(el => {
    const f = el.dataset.abr;
    el.value = zeigeBetrag(A[mk] && A[mk][f]);
    betrag(el, v => {
      A[mk] = A[mk] || {};
      if (v === null) delete A[mk][f];
      else A[mk][f] = v;
      saveAbr(mk);
      updateMonat();
    });
  });
  // Von Hand geoeffnete Wochen merken, damit sie beim Neuaufbau offen bleiben (F2)
  host.querySelectorAll('details.wk').forEach(d => {
    d.querySelector('summary').addEventListener('click', () => {
      // click kommt vor dem Umschalten: neuer Zustand = Gegenteil von jetzt
      setTimeout(() => {
        ANSICHT.wochen[mk] = [...host.querySelectorAll('details.wk[open]')].map(x => x.dataset.w);
        renderNaechste();
      }, 0);
    });
  });
  ['lohnber', 'zeit'].forEach(k => {
    host.querySelector(`details.klapp[data-k="${k}"]`).addEventListener('toggle', ev => {
      if (ev.target.open) OFFENE_KLAPP.add(k); else OFFENE_KLAPP.delete(k);
    });
  });
  const abrK = host.querySelector('details.klapp[data-k="abr"]');
  if (abrK) abrK.querySelector('summary').addEventListener('click', () => {
    // Zustand nach dem Tippen merken (nur echte Taps, nicht das automatische Oeffnen)
    if (abrK.open){ OFFENE_KLAPP.delete('abr'); ABR_ZU.add(mk); }
    else { OFFENE_KLAPP.add('abr'); ABR_ZU.delete(mk); }
  });

  updateMonat();
}

/* ---------------------------------------------------------------- Tageszeilen
   Erfasster Tag = ruhige Textzeile, leerer Tag = drei Knöpfe, Felder nur für den
   angetippten Tag (Audit T2, T3). Gespeichert wird derselbe Eintrag wie bisher. */
const ARTEN = [['arbeit','Arbeit'],['frei','Frei'],['ferien','Ferien'],['krankheit','Krank'],['unbezahlt','Unbez.']];
const ARTNAME = {frei:'Frei', ferien:'Ferien', krankheit:'Krankheit', unbezahlt:'Unbezahlt'};

/** Stunden, die ein Tag ohne Schicht gutgeschrieben bekommt (Feiertag, Ferien, Krankheit). */
function gutschrift(t){
  const wd = t.d.getDay();
  if (t.feiertag) return wd !== 0 ? tagStunden() : 0;
  return (t.typ === 'ferien' || t.typ === 'krankheit') && wd >= 1 && wd <= 5 ? tagStunden() : 0;
}
/** art: erfasst | fehler | offen | leer; text/std für die geschlossene Zeile. */
function tagZustand(t, gesperrt, heuteD){
  const ent = E[t.ds] || {};
  const wd = t.d.getDay();
  if (t.typ !== 'arbeit'){
    const h = t.feiertag || t.typ === 'frei' ? gutschrift(t) : (wd >= 1 && wd <= 5 ? tagStunden() : 0);
    return {art: 'erfasst', ruhig: true, text: ARTNAME[t.typ] || t.typ, std: h};
  }
  if (ent.v && ent.b){
    const hv = hhmm(ent.v), hb = hhmm(ent.b);
    // Stille Null verhindern: unplausible Zeiten werden sichtbar gemacht.
    if (hv == null || hb == null || hb <= hv)
      return {art: 'fehler', text: `${ent.v}–${ent.b}`, fehler: 'Endzeit zu früh'};
    return {art: 'erfasst', text: `${ent.v}–${ent.b}`, std: t.total, zuschlag: t.zuschlag};
  }
  if (ent.v || ent.b)
    return {art: 'fehler', text: `${ent.v || '--:--'}–${ent.b || '--:--'}`, fehler: ent.v ? 'Ende fehlt' : 'Beginn fehlt'};
  // Ein Feiertag ohne Schicht ist nicht «offen», er zählt von selbst
  if (t.feiertag) return {art: 'leer', ruhig: true, text: t.feiertag, std: gutschrift(t)};
  return {art: t.d <= heuteD && !gesperrt ? 'offen' : 'leer', knoepfe: !gesperrt, text: '–', ruhig: true};
}
function tagStd(z){
  if (z.fehler) return `<b class="neg">${z.fehler}</b>`;
  return z.std ? `<b>${std(z.std)}\u00a0h</b>` : '';
}
/** Schreibt eine Tageszeile. Unveränderte Zeilen bleiben stehen, damit kein Tippen verloren geht. */
function tagZeichnen(zl, t, z, gesperrt){
  const wt = WD[t.d.getDay()].slice(0,2), dat = `${t.d.getDate()}.${pad(t.d.getMonth()+1)}.`;
  const auf = !gesperrt && ANSICHT.tag === t.ds;
  let h;
  if (auf){
    const out = tagStd(z) + (z.zuschlag > 0 ? `<span class="z">+ ${chf(z.zuschlag)}</span>` : '');
    if (zl.dataset.auf){                 // Felder stehen schon: nur Ergebnis und Art nachführen
      zl.querySelector('.out').innerHTML = out;
      zl.querySelectorAll('[data-t]').forEach(b =>
        b.setAttribute('aria-pressed', b.dataset.t === t.typ ? 'true' : 'false'));
      zl.querySelectorAll('input.t').forEach(i => { i.disabled = t.typ !== 'arbeit'; });
      zl.querySelector('.zeiten').hidden = t.typ !== 'arbeit';
      return;
    }
    const ent = E[t.ds] || {}, zu = t.typ !== 'arbeit' ? ' disabled' : '';
    const feld = (f, l) => `<input class="t" type="text" inputmode="numeric" maxlength="5" placeholder="--:--"
      autocomplete="off" aria-label="${l} ${dat}" data-f="${f}" data-d="${t.ds}" value="${ent[f]||''}"${zu}>`;
    zl.dataset.auf = '1'; zl._h = null;
    zl.innerHTML = `<button class="kopfz" data-zu aria-expanded="true"><span class="dt"><b>${wt}</b> ${dat}</span>`
      + `<span class="mi">${t.feiertag ? `<small>${esc(t.feiertag)}</small>` : ''}</span><span class="out">${out}</span></button>
      <div class="zeiten"${zu ? ' hidden' : ''}>${feld('v','Beginn')}<span>–</span>${feld('b','Ende')}</div>
      <div class="arten" role="group" aria-label="Art ${dat}">${ARTEN.map(([k,l]) =>
        `<button data-t="${k}" aria-pressed="${k === t.typ}">${l}</button>`).join('')}</div>`;
    felderVerbinden(zl);
    return;
  }
  const dt = `<span class="dt"><b>${wt}</b> ${t.d.getDate()}.</span>`;
  if (z.knoepfe){
    // ↧: Schicht vom Vortag, sonst die letzte davor (Entscheid 26.12.2026)
    const vs = letzteSchicht(E, t.ds);
    h = `<div class="zeile">${dt}<span class="knoepfe">`
      + (vs ? `<button class="vor" data-c data-v="${vs.v}" data-b="${vs.b}" aria-label="${dat} Schicht ${vs.v} bis ${vs.b} übernehmen">↧ ${vs.v}–${vs.b}</button>` : '')
      + `<button data-frei aria-label="${dat} Frei">Frei</button>`
      + `<button data-auf aria-label="${dat} andere Zeiten oder Art">⋯</button></span></div>`;
  } else {
    const inhalt = `${dt}<span class="mi${z.ruhig ? ' muted' : ''}">${esc(z.text)}`
      + (t.feiertag && z.text !== t.feiertag ? `<small>${esc(t.feiertag)}</small>` : '')
      + `</span><span class="out">${tagStd(z)}</span>`;
    h = gesperrt ? `<div class="zeile">${inhalt}</div>` : `<button class="zeile" data-auf>${inhalt}</button>`;
  }
  if (zl._h === h && !zl.dataset.auf) return;
  delete zl.dataset.auf;
  zl._h = h; zl.innerHTML = h;
}
/** Felder eines Tages öffnen (null = alle zu). */
function tagOeffnen(ds, fokus){
  const a = document.activeElement;
  if (a && a.matches && a.matches('#mdays input')) a.blur();      // Eingabe zuerst übernehmen
  ANSICHT.tag = ds;
  updateMonat();
  if (!ds) return;
  const zl = document.getElementById('d-' + ds);
  const f = fokus && zl && zl.querySelector('input.t[data-f="v"]:not(:disabled)');
  if (f) f.focus({preventScroll: true});
  sichtbarMachen(zl);
  // Die Tastatur geht verzögert auf: dann nochmals nachziehen
  if (f && window.visualViewport){
    const nach = () => { window.visualViewport.removeEventListener('resize', nach);
      if (ANSICHT.tag === ds) sichtbarMachen(document.getElementById('d-' + ds)); };
    window.visualViewport.addEventListener('resize', nach);
    setTimeout(() => window.visualViewport.removeEventListener('resize', nach), 1500);
  }
}
/** Eintrag eines Tages ersetzen, mit «Rückgängig» in der Kurzmeldung. */
function tagSetzen(ds, neu, meldung){
  const alt = tagWert(E, ds);
  const schreibe = w => {
    if (w && (w.v || w.b || (w.t || 'arbeit') !== 'arbeit')) E[ds] = w; else delete E[ds];
    saveTag(ds); updateMonat();
  };
  schreibe(neu);
  if (meldung) snackbar(meldung, {label: 'Rückgängig', fn: () => { if (CANWRITE){
    if (ANSICHT.tag === ds) tagOeffnen(null);
    schreibe(alt);
  }}});
}
function tagKlick(ev){
  const b = ev.target.closest('button'), zl = ev.target.closest('.day');
  if (!b || !zl || !CANWRITE) return;
  const ds = zl.id.slice(2), dat = `${+ds.slice(8)}.${ds.slice(5,7)}.`;
  const ent = E[ds] || {};
  if ('auf' in b.dataset) return tagOeffnen(ds, true);
  if ('zu' in b.dataset) return tagOeffnen(null);
  if ('c' in b.dataset) return tagSetzen(ds, Object.assign({}, ent, {v: b.dataset.v, b: b.dataset.b}), `${dat} ${b.dataset.v}–${b.dataset.b}`);
  if ('frei' in b.dataset) return tagSetzen(ds, Object.assign({}, ent, {t: 'frei', v: '', b: ''}), `${dat} Frei`);
  if (b.dataset.t){
    const art = b.dataset.t;
    if (art === (ent.t || 'arbeit')) return;
    if (art === 'arbeit'){
      tagSetzen(ds, Object.assign({}, ent, {t: 'arbeit', v: '', b: ''}));
      const f = zl.querySelector('input.t[data-f="v"]');
      if (f) f.focus({preventScroll: true});
      sichtbarMachen(zl);
      return;
    }
    tagOeffnen(null);                     // Ferien, Krank, Frei, Unbez.: fertig, Zeile schliessen
    tagSetzen(ds, Object.assign({}, ent, {t: art, v: '', b: ''}), `${dat} ${ARTNAME[art]}`);
  }
}
/** Zeitfelder des offenen Tages: speichern beim Tippen und beim Verlassen. */
function felderVerbinden(zl){
  const commit = (el, live) => {
    const ds = el.dataset.d, fld = el.dataset.f;
    const z = parseZeit(el.value);
    if (z === null){ el.classList.add('bad'); return; }
    el.classList.remove('bad');
    if (!live) el.value = z;
    if (((E[ds] || {})[fld] || '') === z) return;
    tagSetzen(ds, Object.assign({}, E[ds], {[fld]: z}));
  };
  zl.querySelectorAll('input.t').forEach(el => {
    // Beginn fertig -> weiter zum Ende; Ende fertig -> Tastatur zu (Brief 1.3)
    const weiter = () => {
      const ende = el.dataset.f === 'v' && zl.querySelector('input.t[data-f="b"]');
      if (ende && !ende.disabled) ende.focus(); else el.blur();
    };
    el.addEventListener('focus', () => el.select());
    el.addEventListener('input', () => {
      const f = autoFormat(el.value);
      if (f !== el.value) el.value = f;
      if (el.value.length === 5){
        commit(el, true);
        if (!el.classList.contains('bad')) weiter();
      }
    });
    el.addEventListener('change', () => commit(el, false));
    el.addEventListener('blur', () => commit(el, false));
    el.addEventListener('keydown', ev => {
      if (ev.key !== 'Enter') return;
      ev.preventDefault();
      commit(el, false);
      if (!el.classList.contains('bad')) weiter();
    });
  });
}

/* Kachel Netto mit Auszahlung am 25. (Vorauszahlung) und am 10. (Rest) */
function kachelNetto(M){
  if (M.leer) return kpi('Netto', '–');
  const nb = s => s.replace(/ /g, '\u00a0');   // umbrechen nur zwischen 25. und 10.
  // Restzahlung 0 nicht zeigen (UI13)
  const note = !M.vorNetto ? '' : nb('25.: '+chf(M.vorNetto))
    + (Math.abs(M.restNetto) >= 0.005 ? ` · ${nb('10.: '+chf(M.restNetto))}` : '');
  return kpi('Netto', 'CHF '+chf(M.netto), note);
}
/* Kachel Zeitsaldo mit Zeitkonto als Unterzeile (T4): vergangen/vollstaendig Monatsende, laufend bis heute, kuenftig Plan; Farbe neutral */
function kachelSaldo(jahr, mi, heuteIso){
  const k = saldoKachel(jahr, mi, heuteIso);
  if (k.wert == null) return kpi('Zeitsaldo', '–');
  const konto = k.notiz === 'bis heute' ? kontoBis(jahr, mi, heuteIso) : zeitkonto(jahr, mi);
  return kpi('Zeitsaldo', sgn(k.wert)+' h', k.notiz === 'Plan' ? k.notiz : `Konto ${sgn(konto)} h`);
}

/* Karte Arbeitszeit: alle Zeilen gelten für denselben Zeitraum wie der Saldo darunter.
   Laufender, unvollständiger Monat: bis heute. Künftiger Monat ohne Einträge: nur das Soll (T7). */
function zeitKarte(jahr, mi, M){
  const heuteIso = iso(new Date());
  const k = saldoKachel(jahr, mi, heuteIso);
  if (k.wert == null)
    return row('Sollstunden', std(M.soll)) + row('Ist-Stunden', '–') + row('Zeitsaldo Monat', '–', '', '', true);
  const heute = k.notiz === 'bis heute';
  const Z = heute ? monatsDaten(jahr, mi, heuteIso) : M;
  return row(heute ? 'Soll bis heute' : 'Sollstunden', std(Z.soll))
    + row(heute ? 'Ist bis heute' : 'Ist-Stunden', std(Z.ist))
    + (Z.absenzen ? row('Ferien / Krankheit', std(Z.absenzen)) : '')
    + (Z.feiertagStd ? row('Feiertage', std(Z.feiertagStd), String(Z.ftRed)) : '')
    + (Z.zeitNacht ? row('Zeitgutschrift Nacht', '+'+std(Z.zeitNacht)) : '')
    + row(heute ? 'Zeitsaldo bis heute' : 'Zeitsaldo Monat', sgn(k.wert), '', '', true)
    + row(heute ? 'Zeitkonto bis heute' : 'Zeitkonto',
          sgn(heute ? kontoBis(jahr, mi, heuteIso) : zeitkonto(jahr, mi)), '', '', true);
}

/* Rechnet neu und schreibt nur die berechneten Teile — Eingabefelder bleiben stehen */
function updateMonat(){
  laden(S, E);
  const host = document.getElementById('tab-monat');
  if (!host || !document.getElementById('mkpis')) return;
  const M = monatsDaten(ANSICHT.jahr, ANSICHT.monat);
  document.getElementById('mkpis').innerHTML = kachelNetto(M)
    + kachelSaldo(ANSICHT.jahr, ANSICHT.monat, iso(new Date()));

  // Tageszeilen
  const nb = '\u00a0';
  const gesperrt = M.leer || M.historisch || !CANWRITE;
  const heuteD = new Date(); heuteD.setHours(0,0,0,0);
  const wsum = {};                       // Kalenderwoche -> {h, f: prüfen, o: offen}

  M.tage.forEach(t => {
    const zl = document.getElementById('d-'+t.ds);
    if (!zl) return;
    const z = tagZustand(t, gesperrt, heuteD);
    tagZeichnen(zl, t, z, gesperrt);
    zl.classList.toggle('offen', z.art === 'offen');
    zl.classList.toggle('fehler', z.art === 'fehler');
    // Summe der Woche und, falls der Tag darin liegt, von «Frühere Wochen»
    const ids = [String(kw(t.d))];
    if (zl.closest('details[data-w="frueher"]')) ids.push('frueher');
    ids.forEach(w => {
      wsum[w] = wsum[w] || {h:0, f:0, o:0};
      wsum[w].h += t.total + gutschrift(t);
      if (z.art === 'fehler') wsum[w].f++;
      if (z.art === 'offen') wsum[w].o++;
    });
  });
  Object.keys(wsum).forEach(w => {
    const el = document.getElementById('ws-'+w);
    if (!el) return;
    const x = wsum[w];
    el.innerHTML = (x.f ? `<i class="e">${x.f} prüfen</i>` : '') + (x.o ? `<i class="w">${x.o} offen</i>` : '')
      + (x.h ? `<b>${std(x.h)}${nb}h</b>` : '<b class="muted">–</b>');   // leere Woche (UI12)
  });

  renderNaechste();

  // Lohnberechnung
  if (M.leer){
    document.getElementById('mcalc').innerHTML = row('Kein Arbeitsverhältnis', '–');
    document.getElementById('mtax').textContent =
      'Vor dem Anstellungsbeginn — dieser Monat wird nicht gerechnet.';
    document.getElementById('mtime').innerHTML =
        row('Sollstunden', '–') + row('Ist-Stunden', '–') + row('Zeitsaldo', '–', '', '', true);
    ['abend','nacht','soft','brutto','netto','vor','konto'].forEach(k => {
      const c = document.getElementById('ac-'+k), dd = document.getElementById('ad-'+k);
      if (c) c.textContent = '–'; if (dd){ dd.textContent = ''; dd.className = ''; }
    });
    return;
  }
  if (M.historisch){
    document.getElementById('mcalc').innerHTML =
        row('Bruttolohn', chf(M.brutto), '', '', true)
      + row('Sozialabzüge', '−'+chf(M.soz))
      + row('Quellensteuer', '−'+chf(M.steuer), '', '', false, pct(M.steuersatz))
      + row('Nettolohn', chf(M.netto), '', '', true);
    document.getElementById('mtax').textContent = 'Stundenlohn: Werte aus der Abrechnung.';
    document.getElementById('mtime').innerHTML =
        row('Sollstunden', '–') + row('Ist-Stunden', '–') + row('Zeitsaldo', '–', '', '', true);
    Object.keys({abend:0,nacht:0,soft:0,brutto:0,netto:0,vor:0,konto:0}).forEach(k => {
      const c = document.getElementById('ac-'+k), dd = document.getElementById('ad-'+k);
      if (c) c.textContent = '–'; if (dd){ dd.textContent = ''; dd.className = ''; }
    });
    return;
  }
  document.getElementById('mcalc').innerHTML =
      row('Monatslohn', chf(M.grundlohn), '', '', false, pct(P.pensum))
    + (M.dreizehn ? row('13. Monatslohn', chf(M.dreizehn)) : '')
    + (M.sonder ? row(M.sonder.t, chf(M.sonderBetrag)) : '')
    + (M.ferienEntsch ? row('Abs.Entsch. Ferien/Feiertage', chf(M.ferienEntsch)) : '')
    + (M.abend ? row(`Abend<small class="sub">${std(M.abend)} h × ${chf(satzAbend())}</small>`, chf(M.zAbendBetrag)) : '')
    + (M.nacht ? row(`Nacht<small class="sub">${std(M.nacht)} h × ${chf(satzNacht())}</small>`, chf(M.zNachtBetrag)) : '')
    + (M.soFt ? row(`Sonntag<small class="sub">${std(M.soFt)} h × ${chf(satzSonntag())}</small>`, chf(M.zSonntagBetrag)) : '')
    + row('Bruttolohn', chf(M.brutto), '', '', true)
    + row('Sozialabzüge', '−'+chf(M.soz), '', '', false, pct(sozSatz()))
    + row('Pensionskasse', '−'+chf(M.pk))
    + (M.qst ? row('Quellensteuer', '−'+chf(M.steuer), '', '', false, pct(M.steuersatz)) : '')
    + row('Nettolohn', chf(M.netto), '', '', true)
    + (M.vorNetto ? row('Vorauszahlung', chf(M.vorNetto)) + row('Restzahlung', chf(M.restNetto)) : '');
  document.getElementById('mtax').textContent = '';

  // Arbeitszeit
  document.getElementById('mtime').innerHTML = zeitKarte(ANSICHT.jahr, ANSICHT.monat, M);

  // Abgleich
  const {vals} = abgleich(M, A[`${ANSICHT.jahr}-${pad(ANSICHT.monat+1)}`]);
  Object.keys(vals).forEach(k => {
    const {calc, fmt, diff} = vals[k];
    const c = document.getElementById('ac-'+k), dEl = document.getElementById('ad-'+k);
    if (c) c.textContent = k === 'konto' && calc != null ? sgn(calc) : fmt(calc);
    if (!dEl) return;
    if (diff === null){ dEl.textContent = ''; dEl.className = ''; return; }
    if (Math.abs(diff) < 0.005){
      dEl.textContent = '\u2713';
      dEl.className = 'pos';
    } else {
      dEl.textContent = (diff > 0 ? '+' : '\u2212') + fmt(Math.abs(diff));
      dEl.className = 'neg';
    }
  });
}

/* «Nächste Einsätze»: nur im laufenden Monat (T8), höchstens 3, und nur, wenn die nächste
   Schicht nicht schon in einer offenen Woche sichtbar ist (Brief Schritt 12). */
function renderNaechste(){
  const ziel = document.getElementById('mnextjobs');
  if (!ziel) return;
  laden(S, E);
  const M = monatsDaten(ANSICHT.jahr, ANSICHT.monat);
  const jetzt = new Date();
  if (M.leer || M.historisch || !istHeuteMonat()){ ziel.innerHTML = ''; return; }
  const nowMin = jetzt.getHours()*60 + jetzt.getMinutes();
  const heute = new Date(jetzt); heute.setHours(0,0,0,0);
  let nx = '';
  let cnt = 0;
  for (let off=0; off<21 && cnt<3; off++){
    const d = addDays(heute, off);
    const ds = iso(d), t = tagDaten(ds, feiertage(d.getFullYear())), en = E[ds] || {};
    aktiviere(ANSICHT.jahr);             // tagDaten kann auf das Folgejahr umgeschaltet haben
    // Heutige Schicht nur solange anzeigen, wie sie noch nicht beendet ist
    if (off === 0 && t.typ === 'arbeit' && hhmm(en.b) !== null && hhmm(en.b)*60 <= nowMin) continue;
    // Nur als Arbeit erfasste Tage — Ferien, Krankheit, Frei und Unbezahlt
    // sind keine Einsaetze.
    if (t.typ === 'arbeit' && t.total > 0){
      if (cnt === 0){
        const zeile = document.getElementById('d-'+ds);
        const woche = zeile && zeile.closest('details.wk');
        if (woche && woche.open && !woche.parentElement.closest('details:not([open])')){ ziel.innerHTML = ''; return; }
      }
      // Aufbau wie die Tageszeile: Datum, Zeit, Stunden rechts (UI6)
      nx += `<div class="day"><div class="zeile"><span class="dt"><b>${WD[d.getDay()].slice(0,2)}</b> ${d.getDate()}.${pad(d.getMonth()+1)}.</span>`
        + `<span class="mi">${en.v}–${en.b}${t.feiertag ? `<small>${esc(t.feiertag)}</small>` : ''}</span>`
        + `<span class="out"><b>${std(t.total)}\u00a0h</b></span></div></div>`;
      cnt++;
    }
  }
  ziel.innerHTML = nx
    ? `<div class="card naechste"><h2>Nächste Einsätze</h2><div class="daygrid">${nx}</div></div>`
    : '';
}

/** App-Werte gegen die erfassten Abrechnungswerte; diff = true, wenn ein Wert abweicht. */
function abgleich(M, abr = {}){
  abr = abr || {};
  const roh = {abend:[M.abend,std], nacht:[M.nacht,std],
               soft:[M.soFt,std], brutto:[M.brutto,chf], netto:[M.netto,chf],
               vor:[M.vorNetto,chf],
               konto:[saldoKachel(ANSICHT.jahr, ANSICHT.monat, iso(new Date())).wert == null
                 ? null : zeitkonto(ANSICHT.jahr, ANSICHT.monat), std]};
  const vals = {};
  let diff = false;
  Object.keys(roh).forEach(k => {
    const [calc, fmt] = roh[k];
    const v = abr[k];
    const d = (calc == null || v === undefined || v === null || v === '' || isNaN(v)) ? null : Number(v) - calc;
    if (d !== null && Math.abs(d) >= 0.005) diff = true;
    vals[k] = {calc, fmt, diff: d};
  });
  return {vals, diff};
}

/** Betrag fuer ein Eingabefeld: 2 Stellen, Minus vorne, leer bei fehlendem Wert. */
function zeigeBetrag(v){
  if (v == null || v === '' || isNaN(v)) return '';
  return (v < 0 ? '-' : '') + chf(Math.abs(Number(v)));
}

function renderJahr(){
  const Y = ANSICHT.jahrTab;
  laden(S, E);
  const J = jahresDaten(Y);
  // Zeitkonto wie auf der Abrechnung: Stand Ende des letzten abgeschlossenen Monats
  // ... oder Ende des letzten vollstaendig erfassten Monats, wenn dieser weiter reicht
  const h0 = new Date();
  let kmi = Y < h0.getFullYear() ? 11 : (Y === h0.getFullYear() ? h0.getMonth() - 1 : -1);
  while (kmi < 11 && vollstaendig(Y, kmi + 1)) kmi++;
  const konto = kmi >= 0 ? zeitkonto(Y, kmi) : null;
  aktiviere(Y);
  // Netto bis und mit dem letzten gezaehlten Monat (gleiche Summe wie bisher, Label F1)
  let bis = -1;
  for (let i = 0; i < 12; i++) if (zaehltMonat(Y, i)) bis = i;
  let h = `<div class="kpis">
    ${bis >= 0 ? kpi(bis === 11 ? 'Netto '+Y : 'Netto bis '+MON[bis], 'CHF '+chf(J.netto)) : kpi('Netto', '–')}
    ${konto != null ? kpi('Zeitkonto', sgn(konto)+' h', 'Ende '+MK[kmi]) : ''}
  </div>`;

  // Monate zum Antippen (T5); Zeitsaldo erst fuer abgeschlossene Monate,
  // sonst steht dort das volle Soll ohne Ist
  h += `<div class="card"><h2>Monate ${Y}</h2>
  <table class="yr mon"><thead><tr>
    <th>Monat</th><th>Netto</th><th>Zeitsaldo</th><th><span class="sr">Öffnen</span></th>
  </tr></thead><tbody>`;
  J.monate.forEach((m,i) => {
    if (m.leer) return;
    const da = zaehltMonat(Y, i), zeig = da && !m.historisch && i <= kmi;
    h += `<tr data-m="${i}"${da ? '' : ' class="muted"'}>
      <td><button aria-label="${MON[i]} ${Y} öffnen">${MK[i]}</button></td>
      <td>${da ? chf(m.netto) : '–'}</td><td>${zeig ? sgn(m.saldo) : '–'}</td><td class="pf"></td></tr>`;
  });
  h += `</tbody></table></div>`;

  h += ferienHtml(Y, J);

  h += klapp('jahrabzug', 'Brutto und Abzüge (Hochrechnung)', `<div class="rows">
    ${row('Bruttolohn', chf(J.bruttoVoll), '', '', true)}
    ${row('davon Zuschläge', chf(J.zuschlagVoll))}
    ${row('davon 13. Monatslohn', chf(sonder13(Y) + r5(dreizehnter(Y))))}
    ${row('Sozialabzüge', '−'+chf(J.sozVoll))}
    ${row('Pensionskasse', '−'+chf(J.pkVoll))}
    ${row('Quellensteuer', '−'+chf(J.steuerVoll))}
    ${row('Nettolohn', chf(J.nettoVoll), '', '', true)}
  </div>`);

  const host = document.getElementById('tab-jahr');
  host.innerHTML = h;
  host.querySelector('table.mon tbody').onclick = ev => {
    const tr = ev.target.closest('tr[data-m]');
    if (!tr) return;
    ANSICHT.jahr = Y; ANSICHT.monat = +tr.dataset.m; ANSICHT.tag = null;
    zeigeTab('monat');
  };
  host.querySelector('details.klapp').addEventListener('toggle', ev => {
    if (ev.target.open) OFFENE_KLAPP.add('jahrabzug'); else OFFENE_KLAPP.delete('jahrabzug');
  });
}

/* Ferien als Block in «Jahr»: bezogen, Rest und Balken; Krankheit nur, wenn es Tage gibt (T5). */
function ferienHtml(Y, J){
  const tag = tagStunden();
  const perJahr = S.ferienJahr && S.ferienJahr[String(Y)];
  const anspruchT = (perJahr != null) ? perJahr : P.ferienTage;
  const restT = anspruchT - J.ferienTage;
  const quote = Math.min(100, anspruchT ? J.ferienTage/anspruchT*100 : 0);
  const zahl = n => n.toLocaleString('de-CH').replace('-', '−');
  const tage = n => zahl(n) + (n === 1 ? ' Tag' : ' Tage');
  return `<div class="card ferien"><h2>Ferien ${Y}</h2><div class="body"><div class="rows">
    ${row('Bezogen', `${zahl(J.ferienTage)} von ${zahl(anspruchT)} Tagen`)}
    ${row('Rest', tage(restT), std(restT*tag)+' h', restT<0?'neg':'', true)}
  </div>
    <div class="bar"><i style="width:${quote}%"></i></div>
    ${J.krankTage ? `<div class="rows">${row('Krankheit', tage(J.krankTage))}</div>` : ''}
  </div></div>`;
}

/** Einklappbarer Block; offen-Zustand bleibt beim Neuaufbau erhalten. */
const OFFENE_KLAPP = new Set();
/** Monate, in denen «Abrechnung prüfen» von Hand zugeklappt wurde. */
const ABR_ZU = new Set();
function klapp(id, titel, innerHtml, offen = false){
  const o = offen || OFFENE_KLAPP.has(id);
  return `<details class="klapp" data-k="${id}"${o ? ' open' : ''}><summary>${titel}</summary>`
    + `<div class="body">${innerHtml}</div></details>`;
}

/* Anzeige im App-Format (UI10): Beträge 4'500.00, Prozent und Stunden mit 2 Stellen, Anzahl ganz */
const FELD_BETRAG = new Set(['vollzeitlohn', 'pkSchwelle']);
const FELD_GANZ = new Set(['lohnzahlungen', 'dreizehnterMonat', 'ferienTage']);
function feldWert(key, v, suffix){
  if (v == null || isNaN(v)) return '';
  if (suffix === '%') return (v*100).toFixed(2);
  if (FELD_BETRAG.has(key)) return chf(v);
  if (FELD_GANZ.has(key)) return String(v);
  return Number(v).toFixed(2);
}
function fld(key, label, hint, step, suffix){
  const shown = feldWert(key, P[key], suffix);
  return `<label class="f"><span>${label}${hint?`<small>${hint}</small>`:''}</span>
    <span class="in"><input class="inp" type="text" inputmode="decimal" autocomplete="off" data-p="${key}"
      data-suffix="${suffix||''}" value="${shown}"><span class="u">${suffix||''}</span></span></label>`;
}

function renderParam(){
  const Y = ANSICHT.jahrTab;
  laden(S, E);
  aktiviere(Y);
  const vl = versicherterLohn();
  const minJ = Y <= minJahr();
  let h = `<div class="card liste"><h2 class="kopf">Lohnparameter
    <span class="yearpick"><button id="pyprev" aria-label="Vorjahr"${minJ ? ' disabled' : ''}>&lsaquo;</button>
      <span class="y">${Y}</span>
      <button id="pynext" aria-label="Folgejahr">&rsaquo;</button></span></h2>`;

  h += klapp('lohn', 'Lohn und Pensum', `
    ${fld('vollzeitlohn','Vollzeitlohn (100%)','','0.05')}
    ${fld('pensum','Teilzeitfaktor','','0.01','%')}
    ${fld('wochenstunden','Wochenstunden','','0.5')}
    ${fld('lohnzahlungen','Lohnzahlungen','','1')}
    ${fld('dreizehnterMonat','Monat 13. Lohn','','1')}
    ${fld('pause','Pause pro Schicht','','0.25','h')}
    <div class="rows" style="margin-top:10px">
      ${row('Monatslohn brutto', chf(P.monatslohn))}
      ${row('Tagessoll', std(tagStunden())+' h')}
      ${row('Stundenansatz', chf(stundenansatz()))}
      ${row('13. Monatslohn', chf(r5(dreizehnter(Y))))}
    </div>`);

  h += klapp('zuschlag', 'Zuschläge', `
    ${fld('zAbend','Abend 20–23 Uhr','','0.01','%')}
    ${fld('zNacht','Nacht 23–6 Uhr','','0.01','%')}
    ${fld('zSonntag','Sonn- und Feiertag','','0.01','%')}
    ${fld('zNachtZeit','Zeitgutschrift Nacht','','0.01','%')}
    <div class="rows" style="margin-top:10px">
      ${row('Ansatz Abend', chf(satzAbend()))}
      ${row('Ansatz Nacht', chf(satzNacht()))}
      ${row('Ansatz Sonntag', chf(satzSonntag()))}
    </div>`);

  h += klapp('soz', 'Sozialversicherungen', `
    ${fld('ahv','AHV / IV / EO','','0.01','%')}
    ${fld('alv','ALV','','0.01','%')}
    ${fld('nbu','NBU','','0.01','%')}
    ${fld('ktg','KTG','','0.01','%')}
    <div class="rows" style="margin-top:10px">${row('Total', pct(sozSatz()))}</div>`);

  h += klapp('pk', 'Pensionskasse', `
    ${fld('pkKoord','Koordinationsabzug','','0.01','%')}
    ${fld('pkSatz','Beitragssatz total','','0.01','%')}
    ${fld('pkAnteil','Anteil Arbeitnehmer','','0.01','%')}
    ${fld('pkSpar','Zusatz-Sparbeitrag','','0.01','%')}
    ${fld('pkSchwelle','Eintrittsschwelle','','10')}
    <div class="rows" style="margin-top:10px">
      ${row('Jahreslohn', chf(jahreslohn()))}
      ${row('Versicherter Lohn', chf(vl))}
      ${row('PK-Abzug pro Monat', chf(pkAbzug()), '', '', true)}
    </div>`);

  h += klapp('ferien', 'Ferien', `
    ${fld('ferienTage','Ferientage pro Jahr','','1')}
    <div class="rows" style="margin-top:10px">
      ${row('Anspruch '+Y, ((S.ferienJahr&&S.ferienJahr[String(Y)]!=null)?S.ferienJahr[String(Y)]:P.ferienTage).toLocaleString('de-CH')+' Tage')}
    </div>`);
  h += `</div>`;
  document.getElementById('einst-param').innerHTML = h;

  // Daten als Listenzeilen; Export und Import im Dialog (UI9)
  document.getElementById('einst-daten').innerHTML = `<div class="lzliste">
      <button class="lz" id="exp">Daten exportieren</button>
      <button class="lz" id="imp">Daten importieren</button>
      <input type="file" id="impfile" accept=".json,application/json,text/plain" hidden>
      <button class="lz" id="bkr"${BACKUP && CANWRITE ? '' : ' disabled'}>Sicherung zurückholen</button>
      ${(S.jahre && S.jahre[String(Y)] && Object.keys(S.jahre[String(Y)]).length)
        ? `<button class="lz" id="pres">Parameter ${Y} zurücksetzen</button>` : ''}
      ${BACKUP ? `<div class="lzwert"><span>Letzte Sicherung</span><span class="num">${bkDatum()}</span></div>` : ''}
      <button class="lz gefahr" id="rst">Jahr ${Y} leeren</button>
    </div>`;

  document.getElementById('pyprev').onclick = () => jahrTabSchritt(-1);
  document.getElementById('pynext').onclick = () => jahrTabSchritt(1);
  document.querySelectorAll('#einst-param details.klapp').forEach(d => {
    d.addEventListener('toggle', () => {
      if (d.open) OFFENE_KLAPP.add(d.dataset.k); else OFFENE_KLAPP.delete(d.dataset.k);
    });
  });

  document.querySelectorAll('#einst-param [data-p]').forEach(el => {
    el.addEventListener('change', ev => {
      const k = ev.target.dataset.p;
      const v = leseParameter(k, ev.target.value, ev.target.dataset.suffix === '%');
      if (v === null){
        // Leer oder ungültig: nichts speichern, bisherigen Wert wieder zeigen
        ev.target.value = ev.target.defaultValue;
        ev.target.classList.add('bad');
        setStatus('Ungültiger Wert, nicht gespeichert.');
        return;
      }
      ev.target.classList.remove('bad');
      ev.target.defaultValue = ev.target.value;
      if (parameterSicherungFaellig(BACKUP, Date.now())) sichern(GRUND_PARAMETER);
      // Der Wert wird dem angezeigten Jahr zugeordnet; fruehere Jahre bleiben unberuehrt.
      const neu = {[k]: v};
      laden(S, E); aktiviere(Y);           // P auf den neusten Stand, der Neuaufbau kommt erst später
      // Monatslohn = Vollzeitlohn x Teilzeitfaktor, auf 5 Rappen (wie auf der Abrechnung)
      if (k === 'vollzeitlohn' || k === 'pensum'){
        const vz = k === 'vollzeitlohn' ? v : P.vollzeitlohn;
        const pe = k === 'pensum' ? v : P.pensum;
        neu.monatslohn = r5(vz * pe);
      }
      S.jahre = Object.assign({}, S.jahre);
      S.jahre[String(Y)] = Object.assign({}, S.jahre[String(Y)], neu);
      saveSettings(); neuAufbauen();
    });
    // «Fertig» auf der Tastatur: Feld verlassen, damit die Werte darunter nachziehen
    el.addEventListener('keydown', ev => { if (ev.key === 'Enter') el.blur(); });
  });

  const textfeld = wert => {
    const t = document.createElement('textarea');
    t.className = 'io'; t.value = wert; t.spellcheck = false;
    t.setAttribute('aria-label', 'Daten als Text');
    return t;
  };
  document.getElementById('exp').onclick = () => {
    const io = textfeld(JSON.stringify({S, E, A}, null, 1));
    dialog({titel: 'Daten exportieren', inhalt: io,
      knoepfe: [{label: 'Schliessen', art: 'ghost', wert: null}]});
    io.focus(); io.select();
  };
  let io = null;                         // Textfeld des offenen Import-Dialogs
  document.getElementById('impfile').onchange = ev => {
    const f = ev.target.files && ev.target.files[0];
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => { if (io) io.value = String(rd.result || ''); };
    rd.onerror = () => setStatus('Datei konnte nicht gelesen werden.');
    rd.readAsText(f);
    ev.target.value = '';
  };
  document.getElementById('imp').onclick = async () => {
    io = textfeld('');
    io.placeholder = '{ … }';
    const los = await dialog({titel: 'Daten importieren', inhalt: io, knoepfe: [
      {label: 'Abbrechen', art: 'ghost', wert: null},
      {label: 'Datei wählen', art: 'ghost', fn: () => document.getElementById('impfile').click()},
      {label: 'Importieren', art: 'haupt', wert: true}]});
    const text = io.value; io = null;
    if (los !== true) return;
    let d;
    try { d = JSON.parse(text); }
    catch(e){ setStatus('Import fehlgeschlagen: kein gültiges JSON.'); return; }
    if (!d || typeof d !== 'object' || (!d.S && !d.E && !d.A)){
      setStatus('Import fehlgeschlagen: keine bekannten Daten enthalten.'); return;
    }
    const neu = d.E ? Object.keys(d.E).length : 0;
    const alt = Object.keys(E).length;
    if (!await bestaetigen('Daten importieren',
      `Überschreibt die Daten auf beiden Handys.\n\nBisher: ${alt} Tageseinträge\nNeu: ${neu} Tageseinträge\n\n`
      + `Der bisherige Stand wird vorher gesichert.`, 'Importieren', true)) return;
    const vorher = sichern('vor dem Import');
    const monate = new Set(Object.keys(E).map(ymOf));
    const altA = A;
    if (d.S){ S = Object.assign({}, DEFAULTS, d.S); jahrAnsicht(); }
    if (d.E) E = d.E;
    if (d.A) A = d.A;
    migrate();
    Object.keys(E).forEach(k => monate.add(ymOf(k)));
    saveSettings(); monate.forEach(ym => saveMonth(ym));
    abrechnungsMonate(altA, A).forEach(ym => saveAbr(ym));
    renderAll(); applyReadOnly(); setStatus('Import erfolgreich — Stand vom ' + bkDatum() + ' gesichert.');
  };
  const bkr = document.getElementById('bkr');
  if (bkr) bkr.onclick = zurueckholen;
  const pres = document.getElementById('pres');
  if (pres) pres.onclick = async () => {
    if (!await bestaetigen(`Parameter ${Y} zurücksetzen`,
      `Eigene Werte für ${Y} entfernen. Das Jahr übernimmt wieder die Werte des Vorjahres.`, 'Zurücksetzen', true)) return;
    sichern(`vor dem Zurücksetzen der Parameter ${Y}`);
    S.jahre = Object.assign({}, S.jahre); delete S.jahre[String(Y)];
    saveSettings(); renderAll(); applyReadOnly(); setStatus(`Parameter ${Y} zurückgesetzt.`);
  };
  document.getElementById('rst').onclick = async () => {
    if (!await bestaetigen(`Jahr ${Y} leeren`,
      `Alle Einträge für ${Y} löschen, auch auf dem anderen Handy.\n\nDer Stand wird vorher gesichert.`,
      'Leeren', true)) return;
    sichern(`vor dem Leeren von ${Y}`);
    Object.keys(E).forEach(k => { if (k.startsWith(Y+'-')) delete E[k]; });
    const altA = A;
    A = Object.fromEntries(Object.entries(A).filter(([ym]) => !ym.startsWith(Y+'-')));
    for (let i=1;i<=12;i++) saveMonth(`${Y}-${pad(i)}`);
    abrechnungsMonate(altA, A).forEach(ym => saveAbr(ym));
    renderAll(); applyReadOnly(); setStatus('Jahr geleert — Stand vom ' + bkDatum() + ' gesichert.');
  };
}

function renderAll(){
  if (ANSICHT.jahr < minJahr()){ ANSICHT.jahr = minJahr(); ANSICHT.monat = 0; }
  if (ANSICHT.jahrTab < minJahr()) ANSICHT.jahrTab = minJahr();
  const y = window.scrollY;               // Scrollposition beim Neuaufbau behalten (F2)
  renderMonat(); renderJahr(); renderParam(); kopfSetzen();
  if (y) window.scrollTo(0, y);
}
/* Neuaufbau nach einer Änderung: nur der sichtbare Screen (die anderen baut zeigeTab()),
   und erst, wenn kein Feld mehr aktiv ist. Sonst gehen Fokus und Tastatur verloren. */
let nachholen = false, nachholTimer = null;
function feldAktiv(){
  const a = document.activeElement;
  return !!(a && a.closest && a.closest('#tab-monat, #tab-jahr, #tab-einst') && /INPUT|SELECT|TEXTAREA/.test(a.tagName));
}
function neuAufbauen(){
  nachholen = true;
  clearTimeout(nachholTimer);
  // Kurz warten: beim Wechsel ins nächste Feld oder auf einen Knopf darf nichts ersetzt werden
  nachholTimer = setTimeout(() => {
    if (!nachholen || feldAktiv()) return;
    nachholen = false;
    if (ANSICHT.jahr < minJahr() || ANSICHT.jahrTab < minJahr()){ renderAll(); applyReadOnly(); return; }
    const y = window.scrollY;
    if (ANSICHT.tab === 'monat') renderMonat();
    else if (ANSICHT.tab === 'jahr') renderJahr();
    else renderParam();
    kopfSetzen(); applyReadOnly();
    if (y) window.scrollTo(0, y);
  }, 300);
}
document.addEventListener('focusout', () => { if (nachholen) neuAufbauen(); });

function istHeuteMonat(){
  const h = new Date();
  return ANSICHT.jahr === h.getFullYear() && ANSICHT.monat === h.getMonth();
}
/** Tippen auf «Monat», wenn «Monat» schon offen ist: zum heutigen Monat und Tag (T9). */
function zuHeute(){
  const h = new Date();
  ANSICHT.jahr = Math.max(minJahr(), h.getFullYear()); ANSICHT.monat = h.getMonth(); ANSICHT.tag = null;
  delete ANSICHT.wochen[`${ANSICHT.jahr}-${pad(ANSICHT.monat+1)}`];   // Woche von heute wieder offen
  zeigeTab('monat');
  heuteZeigen();
}
/** Scrollt nur, wenn der heutige Tag sonst unter der Navigationsleiste läge (T1). */
function heuteZeigen(){ sichtbarMachen(document.querySelector('.day.heute')); }
/** Scrollt, bis el ganz über der Navigationsleiste (bzw. der Tastatur) steht (T1, UI3). */
function sichtbarMachen(el){
  if (!el) return;
  let unten = document.querySelector('nav.bnav').getBoundingClientRect().top;
  const vv = window.visualViewport;
  if (vv && vv.height < window.innerHeight - 1) unten = Math.min(unten, vv.offsetTop + vv.height);
  const r = el.getBoundingClientRect();
  const kopf = document.querySelector('header.top').getBoundingClientRect().bottom;
  // nie so weit, dass der Kopf der Zeile unter der Kopfzeile verschwindet
  const zuTief = Math.min(r.bottom + 8 - unten, r.top - kopf - 8);
  if (zuTief > 0) window.scrollBy(0, zuTief);
}
/* App am nächsten Tag wieder geöffnet: «heute» stimmt sonst nicht mehr */
let standTag = iso(new Date());
document.addEventListener('visibilitychange', () => {
  const h = iso(new Date());
  if (document.hidden || h === standTag || feldAktiv()) return;
  standTag = h;
  if (ANSICHT.tab === 'monat') zuHeute(); else neuAufbauen();
});
/** Monat-Screen: ein Monat vor oder zurück, über den Jahreswechsel. */
function monatSchritt(d){
  let m = ANSICHT.monat + d, y = ANSICHT.jahr;
  if (m < 0){ m = 11; y--; } else if (m > 11){ m = 0; y++; }
  if (y < minJahr()) return;
  ANSICHT.monat = m; ANSICHT.jahr = y; ANSICHT.tag = null;
  renderMonat(); kopfSetzen(); applyReadOnly();
}
/** Jahr-Screen und Lohnparameter: eigenes Jahr, der Monat-Screen bleibt stehen. */
function jahrTabSchritt(d){
  const y = ANSICHT.jahrTab + d;
  if (y < minJahr()) return;
  ANSICHT.jahrTab = y;
  renderJahr(); renderParam(); kopfSetzen(); applyReadOnly();
}

/* ---------------------------------------------------------------- Navigation */
const TABS = {monat:'Monat', jahr:'Jahr', einst:'Einstellungen'};
/** Kopfzeile: ‹ Monat Jahr › bzw. ‹ Jahr ›, in den Einstellungen nur der Titel. */
function kopfSetzen(){
  const tab = ANSICHT.tab, mitNav = tab !== 'einst', mo = tab === 'monat';
  const titel = document.getElementById('kopftitel');
  titel.textContent = TABS[tab];
  titel.hidden = mitNav;
  document.getElementById('kopfnav').hidden = !mitNav;
  document.querySelector('header.top').classList.toggle('mitnav', mitNav);
  if (!mitNav) return;
  const prev = document.getElementById('kprev'), next = document.getElementById('knext');
  document.getElementById('klabel').textContent =
    mo ? `${MON[ANSICHT.monat]} ${ANSICHT.jahr}` : String(ANSICHT.jahrTab);
  prev.disabled = mo ? (ANSICHT.monat === 0 && ANSICHT.jahr <= minJahr()) : ANSICHT.jahrTab <= minJahr();
  prev.setAttribute('aria-label', mo ? 'Vormonat' : 'Vorjahr');
  next.setAttribute('aria-label', mo ? 'Folgemonat' : 'Folgejahr');
}
const schritt = d => (ANSICHT.tab === 'monat' ? monatSchritt(d) : jahrTabSchritt(d));

/** Navigationsleiste setzen und Sektion zeigen. */
function zeigeTab(tab){
  if (tab !== 'monat') ANSICHT.tag = null;
  ANSICHT.tab = tab;
  document.querySelectorAll('nav.bnav button').forEach(b => {
    const an = b.dataset.tab === tab;
    b.classList.toggle('on', an);
    b.setAttribute('aria-selected', an ? 'true' : 'false');
  });
  Object.keys(TABS).forEach(t => {
    const el = document.getElementById('tab-'+t), war = !el.hidden;
    el.hidden = (t !== tab);
    // Neu gezeigter Screen blendet kurz ein (UI4)
    if (t === tab && !war){ el.classList.remove('ein'); void el.offsetWidth; el.classList.add('ein'); }
  });
  kopfSetzen();
  // Beim Wechsel neu rechnen — sonst zeigt die Seite den Stand vor der letzten Eingabe.
  if (tab === 'monat') renderMonat();
  if (tab === 'jahr')  renderJahr();
  if (tab === 'einst') renderParam();
  applyReadOnly();
  window.scrollTo({top:0});
}
document.querySelectorAll('nav.bnav button').forEach(b => {
  b.onclick = () => (b.dataset.tab === 'monat' && ANSICHT.tab === 'monat') ? zuHeute() : zeigeTab(b.dataset.tab);
});
/* Klappblöcke blenden nur beim Antippen ein, nicht bei jedem Neuaufbau (UI4) */
document.addEventListener('click', ev => {
  const sm = ev.target.closest && ev.target.closest('details > summary');
  if (sm) sm.parentElement.classList.add('ein');
});
document.getElementById('kprev').onclick = () => schritt(-1);
document.getElementById('knext').onclick = () => schritt(1);

/* Wischen links/rechts wechselt Monat bzw. Jahr (Brief 3.1): mehr als 60 px und mehr
   waagrecht als senkrecht, nicht in Feldern. */
let wisch = null;
document.addEventListener('touchstart', ev => {
  wisch = null;
  if (ev.touches.length !== 1 || ANSICHT.tab === 'einst') return;
  if (ev.target.closest('input, select, textarea, header.top, nav.bnav, .snack, .login')) return;
  const a = document.activeElement;
  if (a && /INPUT|SELECT|TEXTAREA/.test(a.tagName)) return;
  wisch = {x: ev.touches[0].clientX, y: ev.touches[0].clientY};
}, {passive: true});
document.addEventListener('touchcancel', () => { wisch = null; }, {passive: true});
document.addEventListener('touchend', ev => {
  if (!wisch) return;
  const t = ev.changedTouches[0];
  const dx = t.clientX - wisch.x, dy = t.clientY - wisch.y;
  wisch = null;
  if (Math.abs(dx) <= 60 || Math.abs(dx) <= Math.abs(dy)) return;
  schritt(dx < 0 ? 1 : -1);   // nach links wischen = weiter
}, {passive: true});

/* ---------------------------------------------------------------- Speichern */
/* Gemeinsamer Datenbereich: alle Berechtigten sehen dieselben Daten.
   settings/main          Parameter
   monate/YYYY-MM         Zeiterfassung eines Monats
   abrechnung/YYYY-MM     Werte der echten Lohnabrechnung                    */
let DB = null, CANWRITE = true, roGemeldet = false, subs = [];
const timers = {};
const LSKEY = 'lohnapp-v2';

/** Kurzmeldung unten. Optional eine Aktion {label, fn}. */
let snackTimer = null;
function snackbar(text, aktion){
  const el = document.getElementById('snack');
  clearTimeout(snackTimer);
  if (!text){ el.classList.remove('auf'); el.hidden = true; return; }
  el.querySelector('.snacktext').textContent = text;
  const btn = el.querySelector('.snackakt');
  btn.hidden = !aktion;
  btn.textContent = aktion ? aktion.label : '';
  const weg = () => { el.classList.remove('auf'); snackTimer = setTimeout(() => { el.hidden = true; }, 150); };
  btn.onclick = aktion ? () => { clearTimeout(snackTimer); el.hidden = true; el.classList.remove('auf'); aktion.fn(); } : null;
  const neu = el.hidden;
  el.hidden = false;
  if (neu){ void el.offsetWidth; }
  el.classList.add('auf');
  snackTimer = setTimeout(weg, aktion ? 6000 : 4000);
}
function setStatus(t){ snackbar(t); }

/** Dialog von unten (UI-Brief 3.2). knoepfe: [{label, art: 'ghost'|'haupt'|'danger', wert, fn}].
    Ein Knopf mit fn ruft fn auf und lässt den Dialog offen. Liefert den wert des gewählten
    Knopfs, bei Abbrechen, Tippen daneben oder Zurück-Taste null. */
let sheetFertig = null, sheetTimer = null;
function dialog({titel, text = '', inhalt = null, knoepfe}){
  const sheet = document.getElementById('sheet');
  const akt = document.getElementById('sheetakt');
  const platz = document.getElementById('sheetinhalt');
  if (sheetFertig) sheetFertig(null);
  clearTimeout(sheetTimer);
  document.getElementById('sheettitel').textContent = titel;
  const tx = document.getElementById('sheettext');
  tx.textContent = text; tx.hidden = !text;
  platz.replaceChildren(...(inhalt ? [inhalt] : []));
  platz.hidden = !inhalt;
  akt.replaceChildren(...knoepfe.map(k => {
    const b = document.createElement('button');
    b.className = k.art === 'danger' ? 'btn danger' : k.art === 'ghost' ? 'btn ghost' : 'btn';
    b.textContent = k.label;
    return b;
  }));
  const fokusVorher = document.activeElement;
  sheet.hidden = false;
  void sheet.offsetWidth;                // Startzustand zeichnen, sonst fehlt die Einblendung
  sheet.classList.add('auf');
  akt.firstChild.focus();
  return new Promise(resolve => {
    sheetFertig = wert => {
      sheetFertig = null;
      sheet.classList.remove('auf');
      // erst nach der Ausblendung verstecken (Fallback, falls transitionend ausbleibt)
      sheetTimer = setTimeout(() => { sheet.hidden = true; platz.replaceChildren(); }, 220);
      sheet.onclick = sheet.onkeydown = null;
      if (fokusVorher && fokusVorher.isConnected && fokusVorher.focus) fokusVorher.focus();
      resolve(wert);
    };
    [...akt.children].forEach((b, i) => {
      const k = knoepfe[i];
      b.onclick = () => (k.fn ? k.fn() : sheetFertig(k.wert === undefined ? null : k.wert));
    });
    sheet.onclick = ev => { if (ev.target === sheet) sheetFertig(null); };
    sheet.onkeydown = ev => { if (ev.key === 'Escape') sheetFertig(null); };
  });
}
/** Bestätigung im Dialog statt confirm(). Liefert true bei OK, sonst false. */
async function bestaetigen(titel, text, okLabel, gefaehrlich = false){
  return (await dialog({titel, text, knoepfe: [
    {label: 'Abbrechen', art: 'ghost', wert: false},
    {label: okLabel, art: gefaehrlich ? 'danger' : 'haupt', wert: true}]})) === true;
}

/* Zurück-Taste und Zurück-Geste von Android (nur dort, im Browser passiert nichts) */
App.addListener('backButton', () => {
  const ziel = zurueckZiel({fensterOffen: !!sheetFertig,
    login: !document.getElementById('login').hidden, tab: ANSICHT.tab});
  if (ziel === 'fenster') sheetFertig(null);
  else if (ziel === 'monat') zeigeTab('monat');
  else App.minimizeApp();
});

/* Sync-Symbol in der Kopfzeile: nur solange etwas nicht beim Server angekommen ist. */
const SYNCTEXT = 'Nicht synchronisiert – lokal gesichert.';
const SYNC = syncWaechter(v => { document.getElementById('syncpunkt').hidden = !v; });
document.getElementById('syncpunkt').onclick = () => snackbar(SYNCTEXT);

function entriesOfMonth(ym){
  const o = {};
  Object.keys(E).forEach(k => { if (ymOf(k) === ym) o[k] = E[k]; });
  return o;
}

function migrate(){ return migriere(S); }

/* Sicherung vor jedem Vorgang, der bestehende Daten ueberschreibt.
   Liegt zusaetzlich in der gemeinsamen Ablage, damit sie auf beiden Geraeten gilt. */
const BKKEY = 'lohnapp-backup';
let BACKUP = null;
function bkLoad(){
  try { const d = JSON.parse(localStorage.getItem(BKKEY) || 'null');
        if (d && d.ts) BACKUP = d; } catch(e){}
}
function sichern(grund){
  const snap = {ts: new Date().toISOString(), grund,
                S: JSON.parse(JSON.stringify(S)),
                E: JSON.parse(JSON.stringify(E)),
                A: JSON.parse(JSON.stringify(A))};
  BACKUP = snap;
  try { localStorage.setItem(BKKEY, JSON.stringify(snap)); } catch(e){}
  if (DB && CANWRITE) { try { DB.doc('sicherung/auto').set(snap).catch(()=>{}); } catch(e){} }
  return snap;
}
function bkDatum(){
  if (!BACKUP) return '';
  const d = new Date(BACKUP.ts);
  return `${pad(d.getDate())}.${pad(d.getMonth()+1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
/* Stand aus der Sicherung wiederherstellen. Monate, die inzwischen dazugekommen
   sind, werden mitgeschrieben, damit sie in der Ablage nicht stehen bleiben. */
async function zurueckholen(){
  if (!BACKUP || !CANWRITE) return;
  if (!await bestaetigen('Sicherung zurückholen',
    `Stand vom ${bkDatum()} (${BACKUP.grund}) wiederherstellen.\n\n`
    + `Der aktuelle Stand wird vorher gesichert.`, 'Zurückholen')) return;
  const quelle = BACKUP;                 // zuerst festhalten: sichern() setzt BACKUP neu
  const vorher = sichern('vor dem Wiederherstellen');
  const monate = new Set(Object.keys(vorher.E).map(ymOf));
  S = Object.assign({}, DEFAULTS, JSON.parse(JSON.stringify(quelle.S || {}))); jahrAnsicht();
  E = JSON.parse(JSON.stringify(quelle.E || {}));
  A = JSON.parse(JSON.stringify(quelle.A || {}));
  // BACKUP zeigt nach dem Zurueckholen auf den eben gesicherten Stand davor
  BACKUP = vorher;
  try { localStorage.setItem(BKKEY, JSON.stringify(vorher)); } catch(e){}
  migrate();
  Object.keys(E).forEach(k => monate.add(ymOf(k)));
  saveSettings();
  monate.forEach(ym => saveMonth(ym));
  abrechnungsMonate(vorher.A, A).forEach(ym => saveAbr(ym));
  renderAll(); applyReadOnly();
  setStatus('Stand wiederhergestellt.');
}

function localSave(){ try { localStorage.setItem(LSKEY, JSON.stringify({S,E,A})); } catch(e){} }
function localLoad(){
  try {
    const d = JSON.parse(localStorage.getItem(LSKEY) || 'null');
    if (!d) return false;
    if (d.S){ S = Object.assign({}, DEFAULTS, d.S); jahrAnsicht(); }
    if (d.E) E = d.E;
    if (d.A) A = d.A;
    return true;
  } catch(e){ return false; }
}

function schreibFehler(e){
  if (e && e.code === 'permission-denied'){
    CANWRITE = false; SYNC.zuruecksetzen(); applyReadOnly();
  } else {
    snackbar(SYNCTEXT);
  }
}
function push(path, body, done){
  localSave();
  if (!DB || !CANWRITE) { if (done) done(); return; }
  clearTimeout(timers[path]);
  timers[path] = setTimeout(async () => {
    try { await SYNC.verfolge(DB.doc(path).set(body())); if (done) done(); }
    catch(e){ schreibFehler(e); if (done) done(); }
  }, 600);
}
function saveSettings(){ push('settings/main', () => ({S})); }
function saveMonth(ym){
  PENDING.add(ym);
  push('monate/'+ym, () => ({entries: entriesOfMonth(ym)}), () => PENDING.delete(ym));
}
/* Schreibt nur diesen einen Tag. So bleiben Tage, die das andere Handy
   gleichzeitig (auch offline) im selben Monat erfasst, erhalten. */
function saveTag(ds){
  localSave();
  if (!DB || !CANWRITE) return;
  OFFEN.add(ds);
  const key = 'tag/' + ds;
  clearTimeout(timers[key]);
  timers[key] = setTimeout(() => {
    let p;
    try { p = DB.doc('monate/' + ymOf(ds)).setzeTag(ds, tagWert(E, ds)); }
    catch(e){ OFFEN.delete(ds); schreibFehler(e); return; }
    // Ab hier steht die Änderung im lokalen Firestore-Speicher und in jedem Snapshot
    OFFEN.delete(ds);
    SYNC.verfolge(p).catch(schreibFehler);
  }, 600);
}
function saveAbr(ym){ push('abrechnung/'+ym, () => (A[ym] || {})); }

function applyReadOnly(){
  if (CANWRITE) return;
  document.querySelectorAll('.wrap input, .wrap select, .wrap textarea').forEach(el => {
    if (!el.closest('#tab-einst') || el.dataset.p) el.disabled = true;
  });
  if (!roGemeldet){ roGemeldet = true; snackbar('Nur Lesezugriff'); }
}

function pruneAlt(){
  if (!S.datenAb) return false;
  let w = false;
  Object.keys(E).forEach(k => { if (k < S.datenAb){ delete E[k]; w = true; } });
  return w;
}
uiLoad();
bkLoad();
applyTheme();
initDarstellung();
localLoad();
migrate();
pruneAlt();
renderAll();
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
heuteZeigen();


/* ------------------------------------------------ Anmeldung und Synchronisation */
function stopSync(){
  subs.forEach(u => { try { u(); } catch(e){} });
  subs = []; DB = null;
}

function startSync(db){
  DB = db;
  let settingsSeen = false;
  subs.push(db.doc('settings/main').onSnapshot(snap => {
    const d = snap.exists ? snap.data() : null;
    if (d && d.S){
      const vorher = S;
      S = Object.assign({}, DEFAULTS, JSON.parse(JSON.stringify(d.S))); jahrAnsicht();
      if (migrate() && CANWRITE) db.doc('settings/main').set({S}).catch(()=>{});
      localSave();
      // Das Echo der eigenen Änderung ändert nichts und baut darum nichts neu auf
      if (!gleich(vorher, S)) neuAufbauen();
    }
    else if (!settingsSeen && CANWRITE){ db.doc('settings/main').set({S}).catch(()=>{}); }
    settingsSeen = true;
  }, () => setStatus('Parameter konnten nicht geladen werden.')));

  subs.push(db.collection('monate').onSnapshot(snap => {
    let neu = false;
    snap.docChanges().forEach(ch => {
      const ym = ch.doc.id;
      if (PENDING.has(ym)) return;           // eigener ganzer Monat noch unterwegs
      const ents = ch.type === 'removed' ? null : ((ch.doc.data() || {}).entries || {});
      const vorher = entriesOfMonth(ym);
      uebernimmMonat(E, ym, ents, OFFEN);    // Tage mit eigener offener Änderung bleiben
      if (!gleich(vorher, entriesOfMonth(ym))) neu = true;
    });
    localSave();
    if (neu) neuAufbauen();
  }, () => setStatus('Zeiterfassung konnte nicht geladen werden.')));

  subs.push(db.doc('sicherung/auto').onSnapshot(snap => {
    const d = snap.exists ? snap.data() : null;
    if (d && d.ts && (!BACKUP || d.ts > BACKUP.ts)){
      BACKUP = JSON.parse(JSON.stringify(d));
      try { localStorage.setItem(BKKEY, JSON.stringify(BACKUP)); } catch(e){}
      if (ANSICHT.tab === 'einst') neuAufbauen();
    }
  }, () => {}));

  subs.push(db.collection('abrechnung').onSnapshot(snap => {
    const vorher = Object.assign({}, A);
    snap.docChanges().forEach(ch => {
      if (ch.type === 'removed') delete A[ch.doc.id];
      else A[ch.doc.id] = Object.assign({}, ch.doc.data());
    });
    localSave();
    if (!gleich(vorher, A)) neuAufbauen();
  }, () => {}));
}

function loginZeigen(zeigen){
  document.getElementById('login').hidden = !zeigen;
}
function kontoAnzeigen(user){
  const el = document.getElementById('konto');
  if (el) el.textContent = user ? user.email : 'Nicht angemeldet';
}

function initLogin(){
  const form = document.getElementById('loginform');
  const fehler = document.getElementById('loginfehler');
  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    fehler.textContent = '';
    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    try {
      await signIn(form.elements.email.value.trim(), form.elements.pw.value);
      form.elements.pw.value = '';
    } catch(e){
      const offline = e && e.code === 'auth/network-request-failed';
      fehler.textContent = offline
        ? 'Keine Verbindung. Für die erste Anmeldung braucht es Internet.'
        : 'Anmeldung fehlgeschlagen. E-Mail oder Passwort stimmt nicht.';
    }
    btn.disabled = false;
  });
  const out = document.getElementById('logout');
  if (out) out.onclick = async () => {
    if (await bestaetigen('Abmelden', 'Für die nächste Anmeldung brauchst du E-Mail, Passwort und Internet.', 'Abmelden')) signOutUser();
  };
}

initLogin();
const fb = startFirebase();
onUser(user => {
  kontoAnzeigen(user);
  stopSync();
  if (!user){ loginZeigen(true); return; }
  loginZeigen(false);
  const gesperrt = !CANWRITE;
  CANWRITE = true; roGemeldet = false; SYNC.zuruecksetzen();
  if (gesperrt) renderAll();             // Felder nach Nur-Lesen wieder freigeben
  startSync(fb.db);
});
