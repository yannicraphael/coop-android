import './style.css';
import { startFirebase, signIn, signOutUser, onUser } from './firebase.js';
import { laden, aktiviere, P, pad, iso, kw, hhmm, addDays, feiertage, r5,
  tagStunden, stundenansatz, satzAbend, satzNacht, satzSonntag, jahreslohn, versicherterLohn,
  pkAbzug, sozSatz, sonder13, dreizehnter, tagDaten, monatsDaten, zeitkonto,
  vollstaendig, zaehltMonat, jahresDaten } from './rechnen.js';


/* ------------------------------------------------------------ Darstellung */
const THEMES = {
  standard: {n:'Standard',
    l:{navy:'#1f3a5f',mid:'#35618f',accent:'#4a7fb5',bg:'#f4f6f9',surface:'#ffffff',surface2:'#eef2f7',text:'#17212e',muted:'#6b7a8c',line:'#d7dfe8',input:'#fff8e1',inputline:'#e3cd8e',ok:'#1e8449',warn:'#b9770e',bad:'#b03a2e',cool:'#1f618d',rule:'#1f3a5f',edge:'rgba(0,0,0,.16)'},
    d:{navy:'#0f1b2a',mid:'#2b4f74',accent:'#6fa3d6',bg:'#0d131b',surface:'#161f2b',surface2:'#1d2836',text:'#e6edf5',muted:'#93a3b5',line:'#2a3747',input:'#2a2718',inputline:'#5c5030',ok:'#4cc38a',warn:'#e0a84a',bad:'#e8705f',cool:'#6fa3d6',rule:'#4a7294',edge:'rgba(255,255,255,.16)'}},
  graphit: {n:'Graphit',
    l:{navy:'#333c4c',mid:'#505b72',accent:'#66748e',bg:'#f4f4f6',surface:'#ffffff',surface2:'#f1f2f4',text:'#1d2025',muted:'#70737b',line:'#dddfe4',input:'#fff8e1',inputline:'#e3cd8e',ok:'#1e8449',warn:'#b9770e',bad:'#b03a2e',cool:'#1f618d',rule:'#333c4c',edge:'rgba(0,0,0,.16)'},
    d:{navy:'#171a21',mid:'#414a5d',accent:'#909db6',bg:'#121317',surface:'#1d2025',surface2:'#24272e',text:'#eaecf0',muted:'#9da1a9',line:'#33363e',input:'#2a2718',inputline:'#5c5030',ok:'#4cc38a',warn:'#e0a84a',bad:'#e8705f',cool:'#6fa3d6',rule:'#626c7e',edge:'rgba(255,255,255,.16)'}},
  indigo: {n:'Indigo',
    l:{navy:'#2c1f60',mid:'#46348d',accent:'#5f49b6',bg:'#f3f2f8',surface:'#ffffff',surface2:'#efeef7',text:'#1b162c',muted:'#716a8a',line:'#dbd8e9',input:'#fff8e1',inputline:'#e3cd8e',ok:'#1e8449',warn:'#b9770e',bad:'#b03a2e',cool:'#1f618d',rule:'#2c1f60',edge:'rgba(0,0,0,.16)'},
    d:{navy:'#140f29',mid:'#392b73',accent:'#8875d7',bg:'#100d1c',surface:'#1b162c',surface2:'#211c35',text:'#e8e5f6',muted:'#9993b4',line:'#2f2a47',input:'#2a2718',inputline:'#5c5030',ok:'#4cc38a',warn:'#e0a84a',bad:'#e8705f',cool:'#6fa3d6',rule:'#5a4b95',edge:'rgba(255,255,255,.16)'}},
  salbei: {n:'Salbei',
    l:{navy:'#265947',mid:'#3c8067',accent:'#3f7e67',bg:'#f2f7f5',surface:'#ffffff',surface2:'#eff6f3',text:'#192a23',muted:'#637971',line:'#dae7e2',input:'#fff8e1',inputline:'#e3cd8e',ok:'#1e8449',warn:'#b9770e',bad:'#b03a2e',cool:'#1f618d',rule:'#265947',edge:'rgba(0,0,0,.16)'},
    d:{navy:'#12261f',mid:'#336b57',accent:'#7ccbae',bg:'#0f1a16',surface:'#192a23',surface2:'#1f332b',text:'#e7f4ef',muted:'#96b0a7',line:'#2d433b',input:'#2a2718',inputline:'#5c5030',ok:'#4cc38a',warn:'#e0a84a',bad:'#e8705f',cool:'#6fa3d6',rule:'#538d78',edge:'rgba(255,255,255,.16)'}},
  terra: {n:'Terrakotta',
    l:{navy:'#5e3222',mid:'#8a4e38',accent:'#a76248',bg:'#f8f4f2',surface:'#ffffff',surface2:'#f6f0ee',text:'#2b1c17',muted:'#836f67',line:'#e8ddd9',input:'#fff8e1',inputline:'#e3cd8e',ok:'#1e8449',warn:'#b9770e',bad:'#8d1b35',cool:'#1f618d',rule:'#5e3222',edge:'rgba(0,0,0,.16)'},
    d:{navy:'#281610',mid:'#713f2e',accent:'#d28e75',bg:'#1b110e',surface:'#2b1c17',surface2:'#34231d',text:'#f5eae5',muted:'#b29c94',line:'#46322b',input:'#2a2718',inputline:'#5c5030',ok:'#4cc38a',warn:'#e0a84a',bad:'#ff7a93',cool:'#6fa3d6',rule:'#92604e',edge:'rgba(255,255,255,.16)'}},
  ozean: {n:'Ozean',
    l:{navy:'#1f5560',mid:'#337b8a',accent:'#377d8b',bg:'#f2f7f8',surface:'#ffffff',surface2:'#eef5f7',text:'#16282c',muted:'#5f777c',line:'#d8e6e9',input:'#fff8e1',inputline:'#e3cd8e',ok:'#1e8449',warn:'#b9770e',bad:'#b03a2e',cool:'#1f618d',rule:'#1f5560',edge:'rgba(0,0,0,.16)'},
    d:{navy:'#0f2529',mid:'#2b6773',accent:'#71c5d6',bg:'#0d191c',surface:'#16282c',surface2:'#1c3135',text:'#e5f3f6',muted:'#93aeb4',line:'#2a4247',input:'#2a2718',inputline:'#5c5030',ok:'#4cc38a',warn:'#e0a84a',bad:'#e8705f',cool:'#6fa3d6',rule:'#4b8995',edge:'rgba(255,255,255,.16)'}},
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
  if (m) m.setAttribute('content', p.navy);
}
function renderSheet(){
  const dunkel = istDunkel();
  document.querySelectorAll('#modus button').forEach(b =>
    b.classList.toggle('on', b.dataset.m === UI.modus));
  document.getElementById('themes').innerHTML = Object.keys(THEMES).map(k => {
    const t = THEMES[k], p = dunkel ? t.d : t.l;
    return `<button class="th${k === UI.theme ? ' on' : ''}" data-t="${k}">
      <span class="sw" style="background:${p.bg}">
        <i style="background:${p.navy}"></i><i style="background:${p.accent}"></i>
        <i style="background:${p.surface}"></i></span>
      <span class="thn">${t.n}</span></button>`;
  }).join('');
}
function sheetAuf(){ const el = document.getElementById('sheet');
  renderSheet(); el.hidden = false; }
function sheetZu(){ document.getElementById('sheet').hidden = true; }
function initDarstellung(){
  document.getElementById('themebtn').onclick = sheetAuf;
  document.getElementById('sheetx').onclick = sheetZu;
  document.getElementById('sheet').addEventListener('click', ev => {
    if (ev.target.id === 'sheet') sheetZu();
  });
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && !document.getElementById('sheet').hidden) sheetZu();
  });
  document.getElementById('modus').addEventListener('click', ev => {
    const b = ev.target.closest('button[data-m]'); if (!b) return;
    UI.modus = b.dataset.m; uiSave(); applyTheme(); renderSheet();
  });
  document.getElementById('themes').addEventListener('click', ev => {
    const b = ev.target.closest('button[data-t]'); if (!b) return;
    UI.theme = b.dataset.t; uiSave(); applyTheme(); renderSheet();
  });
  document.getElementById('themereset').onclick = () => {
    UI = {theme:'standard', modus:'auto'};
    try { localStorage.removeItem(UIKEY); } catch(e){}
    applyTheme(); renderSheet();
  };
  const folgen = () => { if (UI.modus === 'auto'){ applyTheme();
    if (!document.getElementById('sheet').hidden) renderSheet(); } };
  if (mqDark.addEventListener) mqDark.addEventListener('change', folgen);
  else if (mqDark.addListener) mqDark.addListener(folgen);
}


/* ---------------------------------------------------------------- Helfer */
const MON = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const WD  = ['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
const chf = n => (n==null||isNaN(n)) ? '–' : n.toLocaleString('de-CH',{minimumFractionDigits:2,maximumFractionDigits:2});
const std = n => (n==null||isNaN(n)) ? '–' : n.toLocaleString('de-CH',{minimumFractionDigits:2,maximumFractionDigits:2});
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
const DEFAULTS = {
  v: 8,                 // Parameterstand; siehe migrate()
  jahr: Math.max(2026, new Date().getFullYear()),
  monatslohn: 3970.55,
  vollzeitlohn: 4400.00,
  pensum: 0.9024,
  wochenstunden: 41,
  lohnzahlungen: 13,
  startMonat: 1,
  grundloehneVor: 0,
  zAbend: 0.20, zNacht: 0.25, zSonntag: 0.50,
  zNachtZeit: 0.10,     // Zeitgutschrift bei dauernder Nachtarbeit, GAV Art. 37.1
  grenzeNaechte: 24, grenzeSonntage: 6,
  ahv: 0.053, alv: 0.011, nbu: 0.0107, ktg: 0.0188,
  pkKoord: 0.29, pkSatz: 0.168, pkAnteil: 1/3, pkSpar: 0, pkSchwelle: 22680,
  qstBis: '2027-06',   // letzter Monat mit Quellensteuer
  ferienTage: 25,
  dreizehnterMonat: 11, // Coop zahlt den 13. Monatslohn mit der Novemberabrechnung aus
  // Abs.Entsch. Ferien laut Abrechnung (Brutto je Monat). Die Berechnung von Coop ist nicht bekannt.
  ferienEntsch: {'2026-10': 56.00},
  zeitkontoAb: '2026-09', // Coop fuehrt das Zeitkonto ab 1.9.2026, Start bei 0 (Monatsjournal September)
  // Abweichender Ferienanspruch einzelner Jahre (Eintrittsjahr, GAV Art. 41.3)
  ferienJahr: {'2026': 8.5},
  pause: 0.5,
  // Jahresweise abweichende Parameter, z.B. {'2027': {monatslohn: 4100.00, ahv: 0.054}}
  // Ein Jahr ohne eigenen Satz uebernimmt den des letzten frueheren Jahres.
  jahre: {},
  minJahr: 2026,
  datenAb: '2026-09-01',
  // Stundenlohn-Periode: Werte direkt aus den Lohnabrechnungen
  historie: {
    '2026-05': {b: 2158.50, n: 1697.20, q: 265.50},
    '2026-06': {b: 5746.65, n: 4530.15, q: 695.35},
    '2026-07': {b: 5187.60, n: 4135.05, q: 582.05},
    '2026-08': {b: 3377.00, n: 2832.90, q: 237.75}
  },
  // Einmalige Positionen, die nicht aus der Zeiterfassung stammen
  sonder: {
    '2026-09': {t: '13. Monatslohn (Stundenlohn-Periode)', b: 1269.30, d13: true}
  }
};

let S = Object.assign({}, DEFAULTS);   // Einstellungen
let E = {};                            // Einträge  "YYYY-MM-DD" -> {v,b,t}
let A = {};                            // Abrechnung "YYYY-MM" -> {std,abend,nacht,soft,brutto,netto}
let curMonth = new Date().getMonth();
// Angezeigtes Jahr: nur auf diesem Geraet, beim Start immer das heutige Jahr.
// Das in den gemeinsamen Parametern gespeicherte S.jahr wird nicht mehr verwendet,
// sonst wuerde ein Jahreswechsel auf einem Handy auch das andere umschalten.
let ansichtJahr = Math.max(DEFAULTS.minJahr, new Date().getFullYear());
function jahrAnsicht(){ S.jahr = ansichtJahr; }
function setJahr(y){
  ansichtJahr = Math.max(S.minJahr || DEFAULTS.minJahr, y);
  jahrAnsicht();
}
const PENDING = new Set(); // Monate mit noch nicht geschriebener Änderung

function jahreMitWerten(){
  return Object.keys(S.jahre || {}).filter(y => Object.keys(S.jahre[y] || {}).length)
    .sort();
}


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
  laden(S, E);
  const M = monatsDaten(S.jahr, curMonth);

  let h = `<div class="monthnav">
    <button id="mprev">&lsaquo;</button>
    <select id="msel">${MON.map((m,i)=>`<option value="${i}"${i===curMonth?' selected':''}>${m} ${S.jahr}</option>`).join('')}</select>
    <button id="mnext">&rsaquo;</button>
  </div>
  <div class="kpis" id="mkpis"></div>
  <div id="mnextjobs"></div>
  <div class="card"><h2 class="dark">Zeiterfassung ${MON[curMonth]}</h2>
    <div class="tstat" id="mstat" hidden></div><div class="daygrid" id="mdays">`;

  const heuteIso = iso(new Date());
  const wochen = [];
  M.tage.forEach(t => {
    const w = kw(t.d);
    if (!wochen.length || wochen[wochen.length-1].w !== w) wochen.push({w, tage: []});
    wochen[wochen.length-1].tage.push(t);
  });
  wochen.forEach(wo => {
    const a = wo.tage[0].d, z = wo.tage[wo.tage.length-1].d;
    const offen = wo.tage.some(t => t.ds === heuteIso);
    h += `<details class="wk" data-w="${wo.w}"${offen ? ' open' : ''}><summary>`
      + `<span class="wn">KW ${wo.w}</span><span class="wd">${a.getDate() === z.getDate() ? '' : a.getDate()+'.–'}${z.getDate()}.${pad(curMonth+1)}.</span>`
      + `<span class="ws" id="ws-${wo.w}"></span></summary>`;
    wo.tage.forEach(t => {
    const ent = E[t.ds] || {};
    h += `<div class="day${t.istSoFt?' we':''}" id="d-${t.ds}">
      <div class="dt"><b>${t.d.getDate()}.${pad(curMonth+1)}.</b><span>${WD[t.d.getDay()].slice(0,2)}</span></div>
      <div class="ctrl">
        <input class="t" type="text" inputmode="numeric" maxlength="5" placeholder="--:--"
               data-f="v" data-d="${t.ds}" value="${ent.v||''}" ${t.typ!=='arbeit'?'disabled':''}>
        <input class="t" type="text" inputmode="numeric" maxlength="5" placeholder="--:--"
               data-f="b" data-d="${t.ds}" value="${ent.b||''}" ${t.typ!=='arbeit'?'disabled':''}>
        <select data-f="t" data-d="${t.ds}">
          <option value="arbeit"${t.typ==='arbeit'?' selected':''}>Arbeit</option>
          <option value="ferien"${t.typ==='ferien'?' selected':''}>Ferien</option>
          <option value="krankheit"${t.typ==='krankheit'?' selected':''}>Krank</option>
          <option value="frei"${t.typ==='frei'?' selected':''}>Frei</option>
          <option value="unbezahlt"${t.typ==='unbezahlt'?' selected':''}>Unbez.</option>
        </select>
      </div>
      <div class="out" id="o-${t.ds}"></div>
      ${t.feiertag?`<div class="tag"><span class="badge ft">${esc(t.feiertag)}</span></div>`:''}
    </div>`;
    });
    h += `</details>`;
  });
  h += `</div></div>
  <div class="card"><h2>Posten aus der Abrechnung</h2><div class="body">
    <label class="f"><span>Abs.Entsch. Ferien / Feiertage</span>
      <span class="in"><input class="inp" type="number" step="0.05" id="fent" placeholder="0.00"><span class="u"></span></span></label>
  </div></div>
  <div class="card"><h2>Lohnberechnung</h2><div class="body"><div class="rows" id="mcalc"></div>
    <div class="note" id="mtax"></div></div></div>
  <div class="card"><h2>Arbeitszeit</h2><div class="body"><div class="rows" id="mtime"></div></div></div>`;

  const F = [['abend','Abendstunden'],['nacht','Nachtstunden'],
             ['soft','Sonntagsstunden'],['brutto','Bruttolohn'],['netto','Nettolohn'],
             ['vor','Vorauszahlung'],['konto','Zeitsaldo']];
  h += `<div class="card"><h2>Abgleich mit der Abrechnung</h2><div class="body"><div class="rows">`;
  F.forEach(([k,l]) => {
    h += `<div class="row"><div class="l">${l}<br><small class="muted">App: <span id="ac-${k}">–</span></small></div>
      <div class="p"></div><div class="s"></div>
      <div class="v">${k === 'konto' ? '<button class="btn ghost" type="button" id="sgn" aria-label="Vorzeichen wechseln" style="min-width:48px;min-height:48px;margin-right:6px;font-size:18px">±</button>' : ''}<input class="inp" type="number" step="0.01" data-abr="${k}" style="width:104px" placeholder="–">
      <div id="ad-${k}" style="margin-top:3px">&nbsp;</div></div></div>`;
  });
  h += `</div></div></div>`;

  const host = document.getElementById('tab-monat');
  host.innerHTML = h;
  if (M.historisch || M.leer){
    host.querySelectorAll('[data-d]').forEach(el => { el.disabled = true; });
  }

  // Monatspfeile laufen ueber den Jahreswechsel (Dezember › Januar des Folgejahrs)
  document.getElementById('mprev').onclick = () => {
    if (curMonth > 0){ curMonth--; renderMonat(); return; }
    if (S.jahr <= (S.minJahr || 1900)) return;
    curMonth = 11; setJahr(S.jahr - 1); renderAll(); applyReadOnly();
  };
  document.getElementById('mnext').onclick = () => {
    if (curMonth < 11){ curMonth++; renderMonat(); return; }
    curMonth = 0; setJahr(S.jahr + 1); renderAll(); applyReadOnly();
  };
  document.getElementById('msel').onchange = e => { curMonth = +e.target.value; renderMonat(); };

  const commit = (el, live) => { try { commitInner(el, live); }
    catch(err){ setStatus('Eingabe konnte nicht verarbeitet werden: ' + err.message); } };
  const commitInner = (el, live) => {
    const ds = el.dataset.d, fld = el.dataset.f;
    if (fld === 'v' || fld === 'b'){
      const z = parseZeit(el.value);
      if (z === null){ el.classList.add('bad'); return; }
      el.classList.remove('bad');
      if (!live) el.value = z;
      const cur = Object.assign({}, E[ds]);
      cur[fld] = z;
      E[ds] = cur;
      if (!E[ds].v && !E[ds].b && (E[ds].t||'arbeit') === 'arbeit') delete E[ds];
      saveMonth(ymOf(ds));
      updateMonat();
    }
  };
  host.querySelectorAll('input.t[data-d]').forEach(el => {
    el.addEventListener('focus', () => el.select());
    el.addEventListener('input', () => {
      const f = autoFormat(el.value);
      if (f !== el.value) el.value = f;
      if (el.value.length === 5) commit(el, true);
    });
    el.addEventListener('change', () => commit(el, false));
    el.addEventListener('blur', () => commit(el, false));
    el.addEventListener('keydown', ev => { if (ev.key === 'Enter') el.blur(); });
  });

  host.querySelectorAll('select[data-d]').forEach(el => {
    el.addEventListener('change', ev => {
      const ds = ev.target.dataset.d, fld = ev.target.dataset.f;
      const cur = Object.assign({}, E[ds]);
      cur[fld] = ev.target.value;
      E[ds] = cur;
      if (fld === 't'){
        const arbeit = ev.target.value === 'arbeit';
        if (!arbeit){ E[ds].v = ''; E[ds].b = ''; }
        host.querySelectorAll(`[data-d="${ds}"][data-f="v"],[data-d="${ds}"][data-f="b"]`)
            .forEach(i => { i.disabled = !arbeit; if (!arbeit) i.value = ''; });
      }
      if (!E[ds].v && !E[ds].b && (E[ds].t||'arbeit') === 'arbeit') delete E[ds];
      saveMonth(ymOf(ds));
      updateMonat();
    });
  });

  document.getElementById('mdays').addEventListener('click', ev => {
    const b = ev.target.closest('button[data-c]');
    if (!b || !CANWRITE) return;
    const ds = b.dataset.c;
    const m = /↧ (\d\d:\d\d)–(\d\d:\d\d)/.exec(b.textContent);
    if (!m) return;
    E[ds] = Object.assign({}, E[ds], {v: m[1], b: m[2]});
    const fv = host.querySelector(`input.t[data-d="${ds}"][data-f="v"]`);
    const fb = host.querySelector(`input.t[data-d="${ds}"][data-f="b"]`);
    if (fv) fv.value = m[1];
    if (fb) fb.value = m[2];
    saveMonth(ymOf(ds));
    updateMonat();
  });

  const sgnBtn = document.getElementById('sgn');
  if (sgnBtn) sgnBtn.onclick = () => {
    const inp = host.querySelector('[data-abr="konto"]');
    const v = inp ? Number(inp.value) : NaN;
    if (!inp || inp.value === '' || isNaN(v)) return;
    inp.value = String(-v);
    inp.dispatchEvent(new Event('change'));
  };

  const fent = document.getElementById('fent');
  if (fent){
    const fk = `${S.jahr}-${pad(curMonth+1)}`;
    fent.value = (S.ferienEntsch && S.ferienEntsch[fk] != null) ? S.ferienEntsch[fk] : '';
    fent.addEventListener('change', ev => {
      S.ferienEntsch = Object.assign({}, S.ferienEntsch);
      const v = ev.target.value;
      if (v === '' || Number(v) === 0) delete S.ferienEntsch[fk];
      else S.ferienEntsch[fk] = Number(v);
      saveSettings(); updateMonat();
    });
  }

  host.querySelectorAll('[data-abr]').forEach(el => {
    const key = `${S.jahr}-${pad(curMonth+1)}`;
    el.value = (A[key] && A[key][el.dataset.abr] != null) ? A[key][el.dataset.abr] : '';
    el.addEventListener('change', ev => {
      A[key] = A[key] || {};
      const v = ev.target.value;
      if (v === '') delete A[key][ev.target.dataset.abr];
      else A[key][ev.target.dataset.abr] = Number(v);
      saveAbr(key);
      updateMonat();
    });
  });

  updateMonat();
}

/* Rechnet neu und schreibt nur die berechneten Teile — Eingabefelder bleiben stehen */
function updateMonat(){
  laden(S, E);
  const host = document.getElementById('tab-monat');
  if (!host || !document.getElementById('mkpis')) return;
  const M = monatsDaten(S.jahr, curMonth);
  const saldoCls = M.saldo > 0.01 ? 'warnc' : (M.saldo < -0.01 ? 'coolc' : '');

  document.getElementById('mkpis').innerHTML =
      kpi('Bruttolohn','CHF '+chf(M.brutto))
    + kpi('Nettolohn','CHF '+chf(M.netto))
    + kpi('Zeitsaldo', sgn(M.saldo)+' h', `Soll ${std(M.soll)} · Ist ${std(M.ist)}`, saldoCls);

  // Tageszeilen
  const nb = '\u00a0';
  const gesperrt = M.leer || M.historisch || !CANWRITE;
  const heuteD = new Date(); heuteD.setHours(0,0,0,0);
  let nErfasst = 0, nOffen = 0, nPruefen = 0;
  let letzte = null;                     // letzte vollstaendige Schicht weiter oben
  const wsum = {};                       // Kalenderwoche -> {h, fehler}

  M.tage.forEach(t => {
    const el = document.getElementById('o-'+t.ds);
    const zl = document.getElementById('d-'+t.ds);
    if (!el) return;
    const ent = E[t.ds] || {};
    let cls = '';

    if (t.typ === 'frei'){
      // Freier Tag: kein Ist. Das Soll eines Werktags bleibt bestehen (wie bei Coop).
      el.innerHTML = `<b class="frei">Frei</b>`;
      nErfasst++;
    } else if (t.typ !== 'arbeit'){
      const werktag = t.d.getDay() >= 1 && t.d.getDay() <= 5 && !t.feiertag;
      el.innerHTML = `<b>${t.typ==='ferien'?'Ferien':t.typ==='krankheit'?'Krankheit':'Unbezahlt'}</b>`
        + (werktag ? `<span>${std(tagStunden())}${nb}h</span>` : '');
      nErfasst++;
    } else if (ent.v && ent.b){
      const hv = hhmm(ent.v), hb = hhmm(ent.b);
      if (hv == null || hb == null || hb <= hv){
        // Stille Null verhindern: unplausible Zeiten werden sichtbar gemacht.
        el.innerHTML = `<b class="neg">Prüfen</b><span class="neg">Endzeit zu früh</span>`;
        cls = 'fehler'; nPruefen++;
      } else {
        const p = [];
        if (t.istSoFt){ p.push(`${std(t.soFtStd)}${nb}So/FT`); }
        else {
          if (t.sp.n)  p.push(`${std(t.sp.n)}${nb}N`);
          if (t.abendStd) p.push(`${std(t.abendStd)}${nb}Ab`);
          if (t.nachtStd) p.push(`${std(t.nachtStd)}${nb}Na`);
        }
        el.innerHTML = `<b>${std(t.total)}${nb}h</b>`
          + `<span class="de">${p.map(x => `<i>${x}</i>`).join('')}</span>`
          + (t.zuschlag>0 ? `<span class="z">+ ${chf(t.zuschlag)}</span>` : '');
        nErfasst++; letzte = {v: ent.v, b: ent.b};
      }
    } else if (ent.v || ent.b){
      el.innerHTML = `<b class="warnc">Unvollständig</b>`
        + `<span class="warnc">${ent.v ? 'Ende fehlt' : 'Beginn fehlt'}</span>`;
      cls = 'fehler'; nPruefen++;
    } else {
      if (t.d <= heuteD && !gesperrt){ cls = 'offen'; nOffen++; }
      el.innerHTML = (letzte && !gesperrt)
        ? `<button class="copy" data-c="${t.ds}" title="Zeiten des letzten erfassten Tages übernehmen">`
          + `↧ ${letzte.v}–${letzte.b}</button>`
        : '';
    }
    if (zl){ zl.classList.toggle('offen', cls === 'offen');
             zl.classList.toggle('fehler', cls === 'fehler'); }
    const w = kw(t.d);
    wsum[w] = wsum[w] || {h:0, f:0, o:0};
    const wdx = t.d.getDay();
    const gut = (t.feiertag && wdx >= 1 && wdx <= 6) ? tagStunden()
      : ((t.typ === 'ferien' || t.typ === 'krankheit') && wdx >= 1 && wdx <= 5) ? tagStunden() : 0;
    wsum[w].h += t.total + gut;
    if (cls === 'fehler') wsum[w].f++;
    if (cls === 'offen') wsum[w].o++;
  });
  Object.keys(wsum).forEach(w => {
    const el = document.getElementById('ws-'+w);
    if (!el) return;
    const x = wsum[w];
    el.innerHTML = (x.f ? `<i class="e">${x.f} prüfen</i>` : '') + (x.o ? `<i class="w">${x.o} offen</i>` : '')
      + `<b>${std(x.h)}${nb}h</b>`;
  });

  // Erfassungsstand
  const st = document.getElementById('mstat');
  if (st){
    if (M.leer || M.historisch){ st.hidden = true; }
    else {
      st.hidden = false;
      st.innerHTML = `<span><b>${nErfasst}</b> von ${M.tage.length} Tagen erfasst</span>`
        + (nOffen ? `<span class="w">${nOffen} offen</span>` : '')
        + (nPruefen ? `<span class="e">${nPruefen} prüfen</span>` : '');
    }
  }

  // Nächste Einsätze
  const jetzt = new Date();
  const nowMin = jetzt.getHours()*60 + jetzt.getMinutes();
  const heute = new Date(jetzt); heute.setHours(0,0,0,0);
  const ftAll = feiertage(S.jahr);
  let nx = '';
  let cnt = 0;
  for (let off=0; off<21 && cnt<6; off++){
    const d = addDays(heute, off);
    if (d.getFullYear() !== S.jahr) continue;
    const ds = iso(d), t = tagDaten(ds, ftAll), en = E[ds] || {};
    // Heutige Schicht nur solange anzeigen, wie sie noch nicht beendet ist
    if (off === 0 && t.typ === 'arbeit' && hhmm(en.b) !== null && hhmm(en.b)*60 <= nowMin) continue;
    // Nur als Arbeit erfasste Tage — Ferien, Krankheit, Frei und Unbezahlt
    // sind keine Einsaetze.
    if (t.typ === 'arbeit' && t.total > 0){
      nx += row(`${WD[d.getDay()].slice(0,2)} ${d.getDate()}.${pad(d.getMonth()+1)}.`
                + (t.feiertag?` <span class="badge ft">${esc(t.feiertag)}</span>`:''),
                `${en.v}–${en.b}`, `${std(t.total)} h`, t.istSoFt?'warnc':'');
      cnt++;
    }
  }
  document.getElementById('mnextjobs').innerHTML = nx
    ? `<div class="card"><h2>Nächste Einsätze</h2><div class="body"><div class="rows">${nx}</div></div></div>`
    : '';

  // Lohnberechnung
  if (M.leer){
    document.getElementById('mcalc').innerHTML = row('Kein Arbeitsverhältnis', '–');
    document.getElementById('mtax').textContent =
      'Vor dem Anstellungsbeginn — dieser Monat wird nicht gerechnet.';
    document.getElementById('mtime').innerHTML =
        row('Sollstunden', '–') + row('Ist-Stunden', '–') + row('Zeitsaldo', '–', '', '', true);
    document.getElementById('mnextjobs').innerHTML = '';
    ['abend','nacht','soft','brutto','netto','vor','konto'].forEach(k => {
      const c = document.getElementById('ac-'+k), dd = document.getElementById('ad-'+k);
      if (c) c.textContent = '–'; if (dd){ dd.innerHTML = '&nbsp;'; dd.className = ''; }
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
    document.getElementById('mnextjobs').innerHTML = '';
    Object.keys({abend:0,nacht:0,soft:0,brutto:0,netto:0,vor:0,konto:0}).forEach(k => {
      const c = document.getElementById('ac-'+k), dd = document.getElementById('ad-'+k);
      if (c) c.textContent = '–'; if (dd){ dd.innerHTML = '&nbsp;'; dd.className = ''; }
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
  document.getElementById('mtime').innerHTML =
      row('Sollstunden', std(M.soll))
    + row('Ist-Stunden', std(M.ist))
    + (M.absenzen ? row('Ferien / Krankheit', std(M.absenzen)) : '')
    + (M.feiertagStd ? row('Feiertage', std(M.feiertagStd), String(M.ftRed)) : '')
    + (M.zeitNacht ? row('Zeitgutschrift Nacht', '+'+std(M.zeitNacht)) : '')
    + row('Zeitsaldo Monat', sgn(M.saldo), '', saldoCls, true)
    + row('Zeitkonto', sgn(zeitkonto(S.jahr, curMonth)), '', '', true);

  // Abgleich
  const abr = A[`${S.jahr}-${pad(curMonth+1)}`] || {};
  const vals = {abend:[M.abend,std], nacht:[M.nacht,std],
                soft:[M.soFt,std], brutto:[M.brutto,chf], netto:[M.netto,chf],
                vor:[M.vorNetto,chf], konto:[zeitkonto(S.jahr, curMonth),std]};
  Object.keys(vals).forEach(k => {
    const [calc, fmt] = vals[k];
    const c = document.getElementById('ac-'+k), dEl = document.getElementById('ad-'+k);
    if (c) c.textContent = fmt(calc);
    if (!dEl) return;
    const v = abr[k];
    if (v === undefined || v === '' || isNaN(v)){ dEl.innerHTML = '&nbsp;'; dEl.className = ''; return; }
    const diff = Number(v) - calc;
    if (Math.abs(diff) < 0.005){
      dEl.textContent = fmt(0);
      dEl.className = 'pos';
    } else {
      dEl.textContent = (diff > 0 ? '+' : '\u2212') + fmt(Math.abs(diff));
      dEl.className = 'neg';
    }
  });
}

function renderJahr(){
  laden(S, E);
  const J = jahresDaten(S.jahr);
  // Zeitkonto wie auf der Abrechnung: Stand Ende des letzten abgeschlossenen Monats
  // ... oder Ende des letzten vollstaendig erfassten Monats, wenn dieser weiter reicht
  const h0 = new Date();
  let kmi = S.jahr < h0.getFullYear() ? 11 : (S.jahr === h0.getFullYear() ? h0.getMonth() - 1 : -1);
  while (kmi < 11 && vollstaendig(S.jahr, kmi + 1)) kmi++;
  const konto = kmi >= 0 ? zeitkonto(S.jahr, kmi) : null;
  aktiviere(S.jahr);
  let h = `<div class="kpis">
    ${kpi('Brutto bis heute','CHF '+chf(J.brutto))}
    ${kpi('Netto bis heute','CHF '+chf(J.netto))}
    ${konto != null ? kpi('Zeitkonto Ende '+MON[kmi], sgn(konto)+' h', '',
       konto>0.01?'warnc':(konto<-0.01?'coolc':'')) : ''}
  </div>`;

  const MK = ['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
  h += `<div class="card"><h2 class="dark">Monate ${S.jahr}</h2><div class="scrollx">
  <table class="yr"><thead><tr>
    <th>Monat</th><th>Brutto</th><th>Netto</th><th>Zeitsaldo</th>
  </tr></thead><tbody>`;
  let saldoSum = 0;
  J.monate.forEach((m,i) => {
    if (m.leer) return;
    if (!zaehltMonat(S.jahr, i)){
      h += `<tr class="muted"><td>${MK[i]}</td><td>–</td><td>–</td><td>–</td></tr>`;
      return;
    }
    // Zeitsaldo erst fuer abgeschlossene Monate, sonst steht dort das volle Soll ohne Ist
    const zeig = !m.historisch && i <= kmi;
    if (zeig) saldoSum += m.saldo;
    h += `<tr><td>${MK[i]}</td><td>${chf(m.brutto)}</td><td>${chf(m.netto)}</td>
      <td class="${!zeig?'':m.saldo>0.01?'warnc':(m.saldo<-0.01?'coolc':'')}">${zeig?sgn(m.saldo):'–'}</td></tr>`;
  });
  h += `</tbody><tfoot><tr><td>Total</td><td>${chf(J.brutto)}</td><td>${chf(J.netto)}</td>
    <td>${sgn(saldoSum)}</td></tr>
  </tfoot></table></div></div>`;

  h += `<div class="card"><h2>Jahreswerte — Hochrechnung</h2><div class="body"><div class="rows">
    ${row('Bruttolohn', chf(J.bruttoVoll), '', '', true)}
    ${row('Zuschläge total', chf(J.zuschlagVoll))}
    ${row('Sozialabzüge', chf(J.sozVoll))}
    ${row('Pensionskasse', chf(J.pkVoll))}
    ${row('Quellensteuer', chf(J.steuerVoll))}
    ${row('Nettolohn', chf(J.nettoVoll), '', '', true)}
    ${(() => {
      const bez = sonder13(S.jahr), off = r5(dreizehnter(S.jahr));
      return row('13. Monatslohn', chf(bez + off));
    })()}
  </div></div></div>`;

  document.getElementById('tab-jahr').innerHTML = h;
}

function renderFerien(){
  laden(S, E);
  const J = jahresDaten(S.jahr);
  const tag = tagStunden();
  const perJahr = S.ferienJahr && S.ferienJahr[String(S.jahr)];
  const anspruchT = (perJahr != null) ? perJahr : P.ferienTage;
  const anspruchH = anspruchT * tag;
  const bezogenH  = J.ferienStd;
  const bezogenT  = J.ferienTage;
  const restT = anspruchT - bezogenT;
  const quote = Math.min(100, anspruchT ? bezogenT/anspruchT*100 : 0);

  let h = `<div class="kpis">
    ${kpi('Anspruch', anspruchT.toLocaleString('de-CH')+' Tage', std(anspruchH)+' h')}
    ${kpi('Bezogen', bezogenT.toLocaleString('de-CH')+' Tage', std(bezogenH)+' h')}
    ${kpi('Rest', restT.toLocaleString('de-CH')+' Tage', std(restT*tag)+' h', restT<0?'neg':'')}
  </div>`;

  h += `<div class="card"><h2 class="dark">Ferien ${S.jahr}</h2><div class="body">
    <div class="bar"><i class="${quote>100?'hi':''}" style="width:${quote}%"></i></div>
    <div class="muted" style="font-size:12.5px">${bezogenT.toLocaleString('de-CH')} von ${anspruchT.toLocaleString('de-CH')} Tagen bezogen</div>
  </div></div>`;

  h += `<div class="card"><h2>Bezug nach Monat</h2><div class="scrollx">
    <table class="yr"><thead><tr><th>Monat</th><th>Ferien</th><th>Stunden</th><th>Krank</th></tr></thead><tbody>`;
  const MK = ['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
  J.monate.forEach((m,i) => {
    if (m.leer || m.historisch) return;
    h += `<tr><td>${MK[i]}</td><td>${m.ferienTage||'–'}</td>
      <td>${m.ferienTage?std(m.ferienStd):'–'}</td><td>${m.krankTage||'–'}</td></tr>`;
  });
  h += `</tbody><tfoot><tr><td>Total</td><td>${bezogenT}</td>
    <td>${std(bezogenH)}</td><td>${J.krankTage}</td></tr></tfoot></table></div></div>`;

  document.getElementById('tab-ferien').innerHTML = h;
}

function fld(key, label, hint, step, suffix){
  const v = P[key];
  const shown = (suffix === '%') ? (v*100).toFixed(2) : v;
  return `<label class="f"><span>${label}${hint?`<small>${hint}</small>`:''}</span>
    <span class="in"><input class="inp" type="number" step="${step||'0.01'}" data-p="${key}"
      data-suffix="${suffix||''}" value="${shown}"><span class="u">${suffix||''}</span></span></label>`;
}

function renderParam(){
  laden(S, E);
  const vl = versicherterLohn();
  const eigene = jahreMitWerten();
  let h = `<div class="card"><h2 class="dark">Parameter ${S.jahr}</h2><div class="body">
    <div class="note" style="margin:0">Änderungen gelten ab ${S.jahr}.</div>
    ${eigene.length ? `<div class="rows" style="margin-top:10px">
      ${row('Eigene Werte', eigene.join(' · '))}</div>` : ''}
  </div></div>`;

  h += `<div class="card"><h2>Lohn und Pensum</h2><div class="body">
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
      ${row('13. Monatslohn', chf(r5(dreizehnter(S.jahr))))}
    </div></div></div>`;

  h += `<div class="card"><h2>Zuschläge</h2><div class="body">
    ${fld('zAbend','Abend 20–23 Uhr','','0.01','%')}
    ${fld('zNacht','Nacht 23–6 Uhr','','0.01','%')}
    ${fld('zSonntag','Sonn- und Feiertag','','0.01','%')}
    ${fld('zNachtZeit','Zeitgutschrift Nacht','','0.01','%')}
    <div class="rows" style="margin-top:10px">
      ${row('Ansatz Abend', chf(satzAbend()))}
      ${row('Ansatz Nacht', chf(satzNacht()))}
      ${row('Ansatz Sonntag', chf(satzSonntag()))}
    </div>
  </div></div>`;

  h += `<div class="card"><h2>Sozialversicherungen</h2><div class="body">
    ${fld('ahv','AHV / IV / EO','','0.01','%')}
    ${fld('alv','ALV','','0.01','%')}
    ${fld('nbu','NBU','','0.01','%')}
    ${fld('ktg','KTG','','0.01','%')}
    <div class="rows" style="margin-top:10px">${row('Total', pct(sozSatz()))}</div>
  </div></div>`;

  h += `<div class="card"><h2>Pensionskasse</h2><div class="body">
    ${fld('pkKoord','Koordinationsabzug','','0.01','%')}
    ${fld('pkSatz','Beitragssatz total','','0.01','%')}
    ${fld('pkAnteil','Anteil Arbeitnehmer','','0.01','%')}
    ${fld('pkSpar','Zusatz-Sparbeitrag','','0.01','%')}
    ${fld('pkSchwelle','Eintrittsschwelle','','10')}
    <div class="rows" style="margin-top:10px">
      ${row('Jahreslohn', chf(jahreslohn()))}
      ${row('Versicherter Lohn', chf(vl))}
      ${row('PK-Abzug pro Monat', chf(pkAbzug()), '', '', true)}
    </div></div></div>`;

  h += `<div class="card"><h2>Ferien</h2><div class="body">
    ${fld('ferienTage','Ferientage pro Jahr','','1')}
    <div class="rows" style="margin-top:10px">
      ${row('Anspruch '+S.jahr, ((S.ferienJahr&&S.ferienJahr[String(S.jahr)]!=null)?S.ferienJahr[String(S.jahr)]:P.ferienTage).toLocaleString('de-CH')+' Tage')}
    </div>
  </div></div>`;

  h += `<div class="card"><h2>Daten</h2><div class="body">
    <div class="actions">
      <button class="btn" id="exp">Daten exportieren</button>
      <button class="btn ghost" id="imp">Daten importieren</button>
      <button class="btn ghost" id="impf">Datei wählen</button>
      <input type="file" id="impfile" accept=".json,application/json,text/plain" hidden>
      <button class="btn ghost" id="rst">Jahr leeren</button>
      ${(S.jahre && S.jahre[String(S.jahr)] && Object.keys(S.jahre[String(S.jahr)]).length)
        ? `<button class="btn ghost" id="pres">Parameter ${S.jahr} zurücksetzen</button>` : ''}
      ${BACKUP ? `<button class="btn ghost" id="bkr">Sicherung zurückholen</button>` : ''}
    </div>
    ${BACKUP ? `<div class="rows" style="margin-top:10px">
      ${row('Letzte Sicherung', bkDatum())}</div>` : ''}
    <textarea id="io" style="width:100%;height:110px;margin-top:10px;display:none;border-radius:8px;
      border:1px solid var(--line);background:var(--surface);color:var(--text);padding:8px;font-size:12px"></textarea>
  </div></div>`;

  document.getElementById('tab-param').innerHTML = h;

  document.querySelectorAll('#tab-param [data-p]').forEach(el => {
    el.addEventListener('change', ev => {
      const k = ev.target.dataset.p;
      let v = Number(ev.target.value);
      if (isNaN(v)) return;
      if (ev.target.dataset.suffix === '%') v = v/100;
      // Der Wert wird dem angezeigten Jahr zugeordnet; fruehere Jahre bleiben unberuehrt.
      const neu = {[k]: v};
      // Monatslohn = Vollzeitlohn x Teilzeitfaktor, auf 5 Rappen (wie auf der Abrechnung)
      if (k === 'vollzeitlohn' || k === 'pensum'){
        const vz = k === 'vollzeitlohn' ? v : P.vollzeitlohn;
        const pe = k === 'pensum' ? v : P.pensum;
        neu.monatslohn = r5(vz * pe);
      }
      S.jahre = Object.assign({}, S.jahre);
      S.jahre[String(S.jahr)] = Object.assign({}, S.jahre[String(S.jahr)], neu);
      saveSettings(); renderAll(); applyReadOnly();
    });
  });

  const io = document.getElementById('io');
  document.getElementById('exp').onclick = () => {
    io.style.display='block';
    io.value = JSON.stringify({S, E, A}, null, 1);
    io.select();
  };
  document.getElementById('impf').onclick = () => document.getElementById('impfile').click();
  document.getElementById('impfile').onchange = ev => {
    const f = ev.target.files && ev.target.files[0];
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      io.style.display = 'block';
      io.value = String(rd.result || '');
      setStatus('Datei geladen. Auf „Daten importieren“ tippen.');
    };
    rd.onerror = () => setStatus('Datei konnte nicht gelesen werden.');
    rd.readAsText(f);
    ev.target.value = '';
  };
  document.getElementById('imp').onclick = () => {
    if (io.style.display === 'none'){ io.style.display='block'; io.value=''; io.focus(); setStatus('JSON einfügen und erneut auf Importieren tippen.'); return; }
    let d;
    try { d = JSON.parse(io.value); }
    catch(e){ setStatus('Import fehlgeschlagen: kein gültiges JSON.'); return; }
    if (!d || typeof d !== 'object' || (!d.S && !d.E && !d.A)){
      setStatus('Import fehlgeschlagen: keine bekannten Daten enthalten.'); return;
    }
    const neu = d.E ? Object.keys(d.E).length : 0;
    const alt = Object.keys(E).length;
    if (!confirm(`Import überschreibt die bestehenden Daten für alle, die die App nutzen.\n\n`
      + `Bisher: ${alt} Tageseinträge\nNeu: ${neu} Tageseinträge\n\n`
      + `Der bisherige Stand wird vorher gesichert und lässt sich zurückholen. Fortfahren?`)) return;
    const vorher = sichern('vor dem Import');
    const monate = new Set(Object.keys(E).map(ymOf));
    if (d.S){ S = Object.assign({}, DEFAULTS, d.S); jahrAnsicht(); }
    if (d.E) E = d.E;
    if (d.A) A = d.A;
    migrate();
    Object.keys(E).forEach(k => monate.add(ymOf(k)));
    saveSettings(); monate.forEach(ym => saveMonth(ym));
    renderAll(); applyReadOnly(); setStatus('Import erfolgreich — Stand vom ' + bkDatum() + ' gesichert.');
  };
  const bkr = document.getElementById('bkr');
  if (bkr) bkr.onclick = zurueckholen;
  const pres = document.getElementById('pres');
  if (pres) pres.onclick = () => {
    if (!confirm(`Eigene Parameter für ${S.jahr} entfernen? Das Jahr übernimmt danach wieder die Werte des Vorjahres.`)) return;
    S.jahre = Object.assign({}, S.jahre); delete S.jahre[String(S.jahr)];
    saveSettings(); renderAll(); applyReadOnly(); setStatus(`Parameter ${S.jahr} zurückgesetzt.`);
  };
  document.getElementById('rst').onclick = () => {
    if (!confirm(`Alle Einträge für ${S.jahr} löschen?\n\n`
      + `Das gilt auch auf dem Gerät der anderen Person. `
      + `Der Stand wird vorher gesichert und lässt sich zurückholen.`)) return;
    sichern(`vor dem Leeren von ${S.jahr}`);
    Object.keys(E).forEach(k => { if (k.startsWith(S.jahr+'-')) delete E[k]; });
    Object.keys(A).forEach(k => { if (k.startsWith(S.jahr+'-')) delete A[k]; });
    for (let i=1;i<=12;i++) saveMonth(`${S.jahr}-${pad(i)}`);
    renderAll(); applyReadOnly(); setStatus('Jahr geleert — Stand vom ' + bkDatum() + ' gesichert.');
  };
}

function renderAll(){
  jahrAnsicht();
  document.getElementById('ylabel').textContent = S.jahr;
  const yp = document.getElementById('yprev');
  if (yp){ const min = S.jahr <= (S.minJahr || 1900); yp.disabled = min; yp.style.opacity = min ? .3 : 1; }
  renderMonat(); renderJahr(); renderFerien(); renderParam();
}

/* ---------------------------------------------------------------- Tabs */
document.querySelectorAll('nav.tabs button').forEach(b => {
  b.onclick = () => {
    document.querySelectorAll('nav.tabs button').forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    ['monat','jahr','ferien','param'].forEach(t => {
      document.getElementById('tab-'+t).hidden = (t !== b.dataset.tab);
    });
    // Beim Wechsel neu rechnen — sonst zeigt die Seite den Stand vor der letzten Eingabe.
    if (b.dataset.tab === 'jahr')   renderJahr();
    if (b.dataset.tab === 'ferien') renderFerien();
    if (b.dataset.tab === 'param')  renderParam();
    applyReadOnly();
    window.scrollTo({top:0});
  };
});
document.getElementById('yprev').onclick = () => {
  if (S.jahr <= (S.minJahr || 1900)) return;
  setJahr(S.jahr - 1); renderAll(); applyReadOnly();
};
document.getElementById('ynext').onclick = () => { setJahr(S.jahr + 1); renderAll(); applyReadOnly(); };

/* ---------------------------------------------------------------- Speichern */
/* Gemeinsamer Datenbereich: alle Berechtigten sehen dieselben Daten.
   settings/main          Parameter
   monate/YYYY-MM         Zeiterfassung eines Monats
   abrechnung/YYYY-MM     Werte der echten Lohnabrechnung                    */
let DB = null, CANWRITE = true, subs = [];
const timers = {};
const LSKEY = 'lohnapp-v2';

function setStatus(t){
  const el = document.getElementById('status');
  el.textContent = t;
  if (t) setTimeout(() => { if (el.textContent === t) el.textContent = ''; }, 4000);
}

function ymOf(ds){ return ds.slice(0,7); }
function entriesOfMonth(ym){
  const o = {};
  Object.keys(E).forEach(k => { if (ymOf(k) === ym) o[k] = E[k]; });
  return o;
}

/* Gespeicherte Parameter auf den Stand der Lohnabrechnung September 2026 heben.
   Ohne das würden die alten Werte (Pensum 90%, Nacht 35%, KTG 1.60%) die
   korrigierten Vorgaben überschreiben. */
function migrate(){
  let geaendert = false;
  if ((S.v || 0) < 6){
  S.vollzeitlohn = 4400.00;
  S.pensum       = 0.9024;
  S.monatslohn   = 3970.55;
  S.zNacht       = 0.25;
  S.ktg          = 0.0188;
  S.sonder = Object.assign({}, DEFAULTS.sonder, S.sonder || {});
  if ((S.v || 0) < 3){
    S.zNachtZeit = 0.10;
    S.ferienJahr = Object.assign({}, DEFAULTS.ferienJahr, S.ferienJahr || {});
  }
  if ((S.v || 0) < 4){
    S.qstBis = '2027-06';
    delete S.steuerFallback;
  }
  if ((S.v || 0) < 5){
    S.sonder = Object.assign({}, S.sonder);
    Object.keys(DEFAULTS.sonder).forEach(k => {
      if (S.sonder[k]) S.sonder[k] = Object.assign({}, S.sonder[k], {d13: DEFAULTS.sonder[k].d13});
    });
  }
  if ((S.v || 0) < 6){
    // Bisherige Werte gelten ab dem ersten gefuehrten Jahr; eigene Jahressaetze gibt es noch keine.
    S.jahre = Object.assign({}, S.jahre);
  }
  S.v = 6;
  geaendert = true;
  }
  if ((S.v || 0) < 7){
    // Lohnabrechnung November 2026: der 13. Monatslohn wird im November ausbezahlt.
    S.dreizehnterMonat = 11;
    S.v = 7;
    geaendert = true;
  }
  if ((S.v || 0) < 8){
    // Monatsjournale Sep-Nov 2026: Zeitkonto ab 1.9. bei 0; Ferientage ergeben sich aus den Eintraegen.
    S.zeitkontoAb = '2026-09';
    delete S.zeitkontoStart;
    delete S.ferienTageCoop;
    S.v = 8;
    geaendert = true;
  }
  return geaendert;
}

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
function zurueckholen(){
  if (!BACKUP || !CANWRITE) return;
  if (!confirm(`Stand vom ${bkDatum()} wiederherstellen (${BACKUP.grund})?\n\n`
    + `Der aktuelle Stand wird vorher gesichert und lässt sich genauso zurückholen.`)) return;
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
  Object.keys(A).forEach(ym => saveAbr(ym));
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

function push(path, body, done){
  localSave();
  if (!DB || !CANWRITE) { if (done) done(); return; }
  clearTimeout(timers[path]);
  timers[path] = setTimeout(async () => {
    try { await DB.doc(path).set(body()); if (done) done(); }
    catch(e){
      if (e && (e.code === 'permission-denied' || e.code === 'invalid_argument')){
        CANWRITE = false; applyReadOnly();
        setStatus('Nur-Lese-Zugriff — Änderungen werden nicht gespeichert.');
      } else {
        setStatus('Nicht synchronisiert — lokal gesichert.');
      }
      if (done) done();
    }
  }, 600);
}
function saveSettings(){ push('settings/main', () => ({S})); }
function saveMonth(ym){
  PENDING.add(ym);
  push('monate/'+ym, () => ({entries: entriesOfMonth(ym)}), () => PENDING.delete(ym));
}
function saveAbr(ym){ push('abrechnung/'+ym, () => (A[ym] || {})); }

function applyReadOnly(){
  if (CANWRITE) return;
  document.querySelectorAll('.wrap input, .wrap select, .wrap textarea').forEach(el => {
    if (!el.closest('#tab-param') || el.dataset.p) el.disabled = true;
  });
  if (!document.getElementById('robanner')){
    const b = document.createElement('div');
    b.id = 'robanner';
    b.className = 'card';
    b.style.cssText = 'margin:0 0 14px';
    b.innerHTML = '<div class="body" style="color:var(--warn);font-size:13.5px">'
      + 'Nur-Lese-Zugriff: Du siehst alle Daten, kannst sie aber nicht ändern. '
      + 'Für Eingaben braucht es mindestens die Stufe Contributor.</div>';
    document.querySelector('nav.tabs').after(b);
  }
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


/* ------------------------------------------------ Anmeldung und Synchronisation */
function stopSync(){
  subs.forEach(u => { try { u(); } catch(e){} });
  subs = []; DB = null;
}

function startSync(db){
  DB = db;
  let settingsSeen = false;
  const refresh = () => {
    const a = document.activeElement;
    if (a && a.closest && a.closest('#tab-monat') && /INPUT|SELECT/.test(a.tagName)) return;
    renderAll(); applyReadOnly();
  };

  subs.push(db.doc('settings/main').onSnapshot(snap => {
    const d = snap.exists ? snap.data() : null;
    if (d && d.S){
      S = Object.assign({}, DEFAULTS, JSON.parse(JSON.stringify(d.S))); jahrAnsicht();
      if (migrate() && CANWRITE) db.doc('settings/main').set({S}).catch(()=>{});
      localSave(); refresh();
    }
    else if (!settingsSeen && CANWRITE){ db.doc('settings/main').set({S}).catch(()=>{}); }
    settingsSeen = true;
  }, () => setStatus('Parameter konnten nicht geladen werden.')));

  subs.push(db.collection('monate').onSnapshot(snap => {
    snap.docChanges().forEach(ch => {
      const ym = ch.doc.id;
      if (PENDING.has(ym)) return;           // eigene Änderung noch unterwegs
      Object.keys(E).forEach(k => { if (ymOf(k) === ym) delete E[k]; });
      if (ch.type !== 'removed'){
        const d = ch.doc.data() || {};
        const ents = d.entries || {};
        Object.keys(ents).forEach(k => { E[k] = Object.assign({}, ents[k]); });
      }
    });
    localSave(); refresh();
  }, () => setStatus('Zeiterfassung konnte nicht geladen werden.')));

  subs.push(db.doc('sicherung/auto').onSnapshot(snap => {
    const d = snap.exists ? snap.data() : null;
    if (d && d.ts && (!BACKUP || d.ts > BACKUP.ts)){
      BACKUP = JSON.parse(JSON.stringify(d));
      try { localStorage.setItem(BKKEY, JSON.stringify(BACKUP)); } catch(e){}
      if (!document.getElementById('tab-param').hidden) renderParam();
    }
  }, () => {}));

  subs.push(db.collection('abrechnung').onSnapshot(snap => {
    snap.docChanges().forEach(ch => {
      if (ch.type === 'removed') delete A[ch.doc.id];
      else A[ch.doc.id] = Object.assign({}, ch.doc.data());
    });
    localSave(); refresh();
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
  if (out) out.onclick = async () => { sheetZu(); await signOutUser(); };
}

initLogin();
const fb = startFirebase();
onUser(user => {
  kontoAnzeigen(user);
  stopSync();
  if (!user){ loginZeigen(true); return; }
  loginZeigen(false);
  CANWRITE = true;
  startSync(fb.db);
});
