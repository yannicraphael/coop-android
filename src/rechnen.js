/* Rechenkern von Pesito: Feiertage, Soll, Zuschlaege, Abzuege, Monat, Jahr.
   Keine Abhaengigkeit von Oberflaeche oder Firebase, darum mit Vitest pruefbar.
   Vor jeder Berechnung laden(S, E) aufrufen (S = Parameter, E = Eintraege). */

let S = {};   // Parameter (settings/main)
let E = {};   // Eintraege "YYYY-MM-DD" -> {v,b,t}

/** Daten setzen, mit denen gerechnet wird. Setzt P auf das Jahr S.jahr. */
export function laden(s, e){
  S = s || {};
  E = e || {};
  return aktiviere(S.jahr);
}


/* ---------------------------------------------------------------- Tarif */
// Quellensteuer Kanton Bern, eine Tabelle pro Jahr (Prozent). Stufe 0 = 0–1650,
// danach 50er-Schritte bis 10'000 (Spalte wie bisher, aus den Tabellen der Steuerverwaltung
// Bern, Ausgabe 2026 und 2027). Ein Jahr ohne eigene Tabelle nimmt die letzte fruehere.
export const TARIFE = {
  2026: [0,0,0.23,0.44,0.68,0.87,1.05,1.22,1.44,1.68,1.97,2.19,2.4,2.61,2.81,3.05,3.35,3.66,3.88,
    4.1,4.31,4.51,4.75,4.94,5.12,5.29,5.46,5.62,5.82,5.97,6.11,6.25,6.48,6.63,6.79,7.04,7.19,
    7.33,7.47,7.7,7.83,7.96,8.08,8.29,8.41,8.52,8.68,8.83,8.93,9.07,9.17,9.31,9.45,9.54,9.63,
    9.79,9.88,9.96,10.04,10.15,10.23,10.31,10.38,10.47,10.59,10.67,10.75,10.83,10.92,11.01,
    11.13,11.22,11.31,11.39,11.47,11.55,11.63,11.74,11.81,11.89,11.96,12.03,12.1,12.16,12.23,
    12.3,12.36,12.43,12.49,12.55,12.61,12.67,12.73,12.79,12.84,12.9,12.95,13.01,13.07,13.12,
    13.17,13.23,13.28,13.33,13.38,13.43,13.48,13.53,13.58,13.62,13.64,13.69,13.74,13.78,
    13.82,13.87,13.92,13.98,14.04,14.09,14.15,14.2,14.25,14.31,14.36,14.41,14.46,14.51,14.56,
    14.61,14.66,14.7,14.75,14.81,14.87,14.93,14.99,15.05,15.11,15.17,15.22,15.28,15.33,15.39,
    15.44,15.5,15.55,15.61,15.66,15.72,15.77,15.82,15.88,15.93,15.98,16.03,16.08,16.13,16.18,
    16.23,16.27,16.32,16.37,16.41,16.46,16.51,16.55,16.59],
  2027: [0,0,0,0,0.21,0.41,0.6,0.78,0.95,1.12,1.36,1.59,1.82,2.03,2.23,2.43,2.67,2.99,3.23,3.45,
    3.67,3.88,4.14,4.33,4.52,4.7,4.87,5.04,5.25,5.41,5.56,5.7,5.94,6.07,6.2,6.44,6.6,6.75,
    6.9,7.13,7.27,7.4,7.53,7.74,7.87,7.98,8.14,8.3,8.41,8.55,8.66,8.8,8.94,9.03,9.13,9.29,
    9.38,9.47,9.55,9.71,9.79,9.87,9.95,10.09,10.17,10.26,10.41,10.49,10.58,10.67,10.83,10.91,
    11,11.12,11.24,11.32,11.39,11.5,11.61,11.68,11.76,11.83,11.96,12.03,12.09,12.16,12.25,
    12.32,12.38,12.44,12.5,12.56,12.62,12.67,12.73,12.79,12.84,12.9,12.95,13.01,13.06,13.11,
    13.16,13.22,13.27,13.32,13.36,13.41,13.46,13.51,13.53,13.57,13.62,13.66,13.71,13.75,13.8,
    13.86,13.92,13.97,14.03,14.08,14.13,14.19,14.24,14.29,14.34,14.39,14.44,14.49,14.53,
    14.58,14.63,14.68,14.74,14.8,14.86,14.92,14.98,15.03,15.09,15.14,15.2,15.25,15.31,15.36,
    15.41,15.47,15.52,15.57,15.63,15.68,15.73,15.78,15.84,15.89,15.94,15.99,16.03,16.08,
    16.13,16.18,16.22,16.27,16.32,16.36,16.41,16.45],
};
const TARIF_JAHRE = Object.keys(TARIFE).map(Number).sort((a, b) => a - b);

/** Tabelle fuer ein Jahr: eigene, sonst die letzte fruehere (vor der ersten: die erste). */
export function tarifFuer(jahr){
  let j = TARIF_JAHRE[0];
  for (const t of TARIF_JAHRE) if (t <= jahr) j = t;
  return TARIFE[j];
}

export function steuersatz(brutto, jahr){
  if (brutto <= 1650) return 0;
  const T = tarifFuer(jahr);
  const i = Math.min(T.length - 1, Math.ceil((brutto - 1650) / 50));
  return T[i] / 100;
}
// Quellensteuerpflicht endet mit dem Monat S.qstBis (leer = ohne Ende).
export function qstPflichtig(jahr, mi){
  if (!S.qstBis) return true;
  return `${jahr}-${pad(mi+1)}` <= S.qstBis;
}

/* ---------------------------------------------------------------- Feiertage */
export function ostern(y){
  const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,
        f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),
        h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,
        l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),
        mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;
  return new Date(y, mo-1, da);
}
export function addDays(d,n){const x=new Date(d);x.setDate(x.getDate()+n);return x;}
export function feiertage(y){
  const E = ostern(y);
  let bettag = null, cnt = 0;
  for (let d=1; d<=30; d++){
    const x = new Date(y,8,d);
    if (x.getDay() === 0 && ++cnt === 3) {bettag = x; break;}
  }
  const list = [
    ['Neujahr', new Date(y,0,1)],
    ['Berchtoldstag', new Date(y,0,2)],
    ['Karfreitag', addDays(E,-2)],
    ['Ostersonntag', E],
    ['Ostermontag', addDays(E,1)],
    ['Auffahrt', addDays(E,39)],
    ['Pfingstmontag', addDays(E,50)],
    ['Bundesfeier', new Date(y,7,1)],
    ['Bettag', bettag],
    ['Weihnachten', new Date(y,11,25)],
    ['Stephanstag', new Date(y,11,26)],
  ];
  const map = {};
  list.forEach(([n,d]) => { map[iso(d)] = n; });
  return map;
}

/* ---------------------------------------------------------------- Helfer */
export const pad = n => String(n).padStart(2,'0');
export const iso = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
// ISO-Kalenderwoche
export function kw(d){
  const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const wd = x.getUTCDay() || 7;
  x.setUTCDate(x.getUTCDate() + 4 - wd);
  const y0 = new Date(Date.UTC(x.getUTCFullYear(), 0, 1));
  return Math.ceil(((x - y0) / 86400000 + 1) / 7);
}
export function hhmm(t){ if(!t) return null; const [h,m]=t.split(':').map(Number); return h + m/60; }

/* ------------------------------------------------------- Jahresparameter */
/* Alle Parameter, die sich von Jahr zu Jahr aendern koennen. Sie werden pro
   Jahr in S.jahre[JJJJ] abgelegt; ein Jahr ohne eigenen Eintrag erbt vom
   letzten frueheren Jahr, das einen hat (Basis: die Stammwerte in S).
   Damit veraendert eine Anpassung fuer 2027 die Jahre 2026 und davor nicht. */
export const JAHRESKEYS = ['monatslohn','vollzeitlohn','pensum','wochenstunden','lohnzahlungen',
  'startMonat','grundloehneVor','pause','zAbend','zNacht','zSonntag','zNachtZeit',
  'grenzeNaechte','grenzeSonntage','ahv','alv','nbu','ktg',
  'pkKoord','pkSatz','pkAnteil','pkSpar','pkSchwelle','ferienTage','dreizehnterMonat'];

export function paramsFuer(jahr){
  const o = {};
  JAHRESKEYS.forEach(k => o[k] = S[k]);
  Object.keys(S.jahre || {}).map(Number).filter(y => !isNaN(y) && y <= jahr).sort((a,b) => a-b)
    .forEach(y => { const r = S.jahre[String(y)] || {};
      JAHRESKEYS.forEach(k => { if (r[k] != null) o[k] = r[k]; }); });
  return o;
}
// P = wirksame Parameter des Jahres, das gerade gerechnet oder angezeigt wird.
export let P = {};
export function aktiviere(jahr){ P = paramsFuer(jahr); return P; }

/* ---------------------------------------------------------------- Rechenkern */
export const r2 = x => Math.round(x * 100) / 100;      // Ansaetze auf den Rappen
export const r5 = x => Math.round(x * 20) / 20;        // Betraege auf 5 Rappen
export function sollstundenWoche(){ return P.wochenstunden * P.pensum; }
// Tagessoll wie im Coop-Monatsjournal: Wochensoll / 5, auf zwei Stellen (7.40 h)
export function tagStunden(){ return r2(P.wochenstunden / 5 * P.pensum); }
// Coop rechnet den Zuschlags-Stundenansatz auf dem Vollzeitlohn:
// Vollzeitlohn / (Wochenstunden x 365.25/7/12)
export function stundenansatz(){ return r2(P.vollzeitlohn / (P.wochenstunden * 365.25 / 7 / 12)); }
export function satzAbend(){   return r2(stundenansatz() * P.zAbend); }
export function satzNacht(){   return r2(stundenansatz() * P.zNacht); }
export function satzSonntag(){ return r2(stundenansatz() * P.zSonntag); }
export function jahreslohn(){ return P.monatslohn * P.lohnzahlungen; }
export function versicherterLohn(){ return Math.max(jahreslohn() * (1 - P.pkKoord), jahreslohn() * 2/3); }
export function pkAbzug(){
  if (jahreslohn() <= P.pkSchwelle) return 0;
  const vl = versicherterLohn();
  return r5((vl * P.pkSatz * P.pkAnteil + vl * P.pkSpar) / 12);
}
export function sozSatz(){ return P.ahv + P.alv + P.nbu + P.ktg; }
// Anzahl Monate, die im betreffenden Jahr im Monatslohn abgerechnet werden
export function monatslohnMonate(jahr){
  aktiviere(jahr);
  let c = 0;
  for (let mi = 0; mi < 12; mi++){
    const key = `${jahr}-${pad(mi+1)}`;
    const letzter = `${key}-${pad(new Date(jahr, mi+1, 0).getDate())}`;
    if (S.historie && S.historie[key]) continue;
    if (S.datenAb && letzter < S.datenAb) continue;
    if ((mi + 1) < P.startMonat) continue;
    c++;
  }
  return c;
}
// Bereits ausbezahlte 13.-Monatslohn-Anteile des Jahres (z.B. Stundenlohn-Periode)
export function sonder13(jahr){
  let t = 0;
  for (let mi = 0; mi < 12; mi++){
    const so = S.sonder && S.sonder[`${jahr}-${pad(mi+1)}`];
    if (so && so.d13) t += so.b;
  }
  return t;
}
// GAV Art. 45: 1/12 der im Kalenderjahr ausbezahlten Grundloehne
export function dreizehnter(jahr){
  const n = monatslohnMonate(jahr);          // setzt P auf das Jahr
  return (P.grundloehneVor + n * P.monatslohn) / 12;
}

// Stundensplittung: Normal / Abend 20–23 / Nacht 23–6, pauschal 30 Min Pause
export function splitStunden(von, bis){
  const v = hhmm(von), b = hhmm(bis);
  if (v == null || b == null || b <= v) return {n:0, a:0, nt:0};
  const aok = b > 21.5 ? 1 : 0;
  const aRaw = aok * Math.max(0, Math.min(b,23) - Math.max(v,20));
  const nRaw = Math.max(0, Math.min(b,20) - Math.max(v,6))
             + (1-aok) * Math.max(0, Math.min(b,23) - Math.max(v,20));
  const ntRaw = Math.max(0, Math.min(b,6) - v) + Math.max(0, b - Math.max(v,23));
  const p = P.pause;
  const pN = Math.min(nRaw, p), pA = Math.min(aRaw, p - pN), pNt = Math.min(ntRaw, p - pN - pA);
  return {n: nRaw - pN, a: aRaw - pA, nt: ntRaw - pNt};
}

export function tagDaten(dateStr, ftMap){
  aktiviere(Number(dateStr.slice(0,4)));
  const d = new Date(dateStr + 'T00:00:00');
  const ent = E[dateStr] || {};
  const typ = ent.t || 'arbeit';
  const sp = (typ === 'arbeit') ? splitStunden(ent.v, ent.b) : {n:0,a:0,nt:0};
  const istSoFt = d.getDay() === 0 || !!ftMap[dateStr];
  const zSo = istSoFt ? P.zSonntag : 0;
  const total = sp.n + sp.a + sp.nt;
  // Art. 39.1: treffen mehrere Geldzuschlaege zusammen, gilt nur der hoechste.
  // An Sonn- und Feiertagen zaehlen deshalb ALLE Stunden zum Sonntagssatz und
  // erscheinen nicht zusaetzlich in den Abend- oder Nachtstunden.
  const abendStd = istSoFt ? 0 : sp.a;
  const nachtStd = istSoFt ? 0 : sp.nt;
  const soFtStd  = istSoFt ? total : 0;
  const zuschlag = abendStd * satzAbend() + nachtStd * satzNacht() + soFtStd * satzSonntag();
  return {d, typ, sp, total, zSo, istSoFt, abendStd, nachtStd, soFtStd, zuschlag,
          feiertag: ftMap[dateStr] || null};
}

// bisIso (z.B. '2026-12-09'): nur die Tage bis und mit diesem Datum zaehlen. null = ganzer Monat.
export function monatsDaten(jahr, mi, bisIso = null){
  aktiviere(jahr);
  const ftMap = feiertage(jahr);
  const n = new Date(jahr, mi+1, 0).getDate();
  const tage = [];
  let ist=0, abend=0, nacht=0, soFt=0, zuschlag=0, naechte=0, soFtTage=0;
  let abendF=0, nachtF=0, soFtF=0;   // Stunden bis und mit dem 15. (Basis der Vorauszahlung)
  let ferienKT=0, krankKT=0, unbezahltKT=0, ferienFT=0;
  let wtage=0, ftMF=0, ftSa=0, ferienWT=0, krankWT=0, unbezahltWT=0;   // Coop: Soll nur Mo-Fr
  let zeitNacht=0;

  for (let i=1; i<=n; i++){
    const ds = `${jahr}-${pad(mi+1)}-${pad(i)}`;
    const t = tagDaten(ds, ftMap);
    tage.push(Object.assign({ds}, t));
    if (bisIso && ds > bisIso) continue;
    ist += t.total; abend += t.abendStd; nacht += t.nachtStd; soFt += t.soFtStd;
    if (i <= 15){ abendF += t.abendStd; nachtF += t.nachtStd; soFtF += t.soFtStd; }
    if (t.nachtStd > 0) naechte++;
    // Nacht-Zeitgutschrift (GAV Art. 37.1) wie im Coop-Monatsjournal: pro Schicht auf ganze Minuten gerundet
    zeitNacht += Math.round(t.nachtStd * 60 * (P.zNachtZeit || 0)) / 60;
    if (t.istSoFt && t.total > 0) soFtTage++;
    // Ein Feiertag von Mo-Sa zaehlt nicht als Ferientag (GAV Art. 41.2 lit. a)
    // und reduziert die Sollzeit ohnehin schon.
    const ftRedTag = !!t.feiertag && t.d.getDay() !== 0;
    if (t.typ === 'ferien'){ ferienKT++; if (ftRedTag) ferienFT++; }
    if (t.typ === 'krankheit' && !ftRedTag) krankKT++;
    if (t.typ === 'unbezahlt' && !ftRedTag) unbezahltKT++;
    // Coop-Monatsjournal: Soll 7.40 h je Werktag Mo-Fr (5 x 7.40 = 37.00 pro Woche), Sa/So ohne Soll.
    // Ferien/Krankheit/Unbezahlt wirken nur an Werktagen (Sa/So: kein Soll, keine Gutschrift).
    const wd = t.d.getDay();
    if (wd === 6 && t.feiertag) ftSa++;
    if (wd >= 1 && wd <= 5){
      wtage++;
      if (t.feiertag) ftMF++;
      else {
        if (t.typ === 'ferien') ferienWT++;
        if (t.typ === 'krankheit') krankWT++;
        if (t.typ === 'unbezahlt') unbezahltWT++;
      }
    }
  }

  // Wie in der Coop-Planung: Soll = Werktage Mo-Fr x Tagessoll. Ein Feiertag Mo-Sa wird mit
  // einem Tagessoll gutgeschrieben ("Feiertag ganzer Tag", GAV Art. 40.1 inkl. Samstag).
  const ftRed = ftMF + ftSa;
  const tag = tagStunden();          // Tagessoll (Wochensoll / 5)
  const soll = (wtage - unbezahltWT) * tag;
  const feiertagStd = ftRed * tag;
  const ferienStd = ferienWT * tag;
  const krankStd  = krankWT * tag;
  const ferienTage = ferienWT;
  const krankTage  = krankWT;
  const absenzen = ferienStd + krankStd;
  const saldo = ist + absenzen + feiertagStd + zeitNacht - soll;

  // Zuschlaege wie in der Lohnabrechnung: je Kategorie Stundensumme x gerundeter
  // Ansatz, Betrag auf 5 Rappen gerundet.
  // Coop rundet die ausgewiesenen Stunden auf zwei Stellen und rechnet damit.
  const zAbendBetrag   = r5(r2(abend) * satzAbend());
  const zNachtBetrag   = r5(r2(nacht) * satzNacht());
  const zSonntagBetrag = r5(r2(soFt)  * satzSonntag());
  zuschlag = zAbendBetrag + zNachtBetrag + zSonntagBetrag;

  aktiviere(jahr);                       // tagDaten hat P ggf. umgesetzt
  const aktiv = (mi + 1) >= P.startMonat;
  const grundlohn = aktiv ? P.monatslohn : 0;
  const dreizehn = ((mi + 1) === P.dreizehnterMonat) ? r5(dreizehnter(jahr)) : 0;
  const so = (S.sonder && S.sonder[`${jahr}-${pad(mi+1)}`]) || null;
  const sonderBetrag = so ? so.b : 0;
  const ferienEntsch = (S.ferienEntsch && S.ferienEntsch[`${jahr}-${pad(mi+1)}`]) || 0;
  const brutto = r5(grundlohn + dreizehn + sonderBetrag + ferienEntsch + zuschlag);
  const pk = aktiv ? pkAbzug() : 0;
  const qst = qstPflichtig(jahr, mi);
  const abzuege = b => {
    const ss = qst ? steuersatz(b, jahr) : 0;
    const soz = r5(b*P.ahv) + r5(b*P.alv) + r5(b*P.nbu) + r5(b*P.ktg);
    const steuer = qst ? r5(b * ss) : 0;
    return {ss, soz, steuer, netto: b - soz - pk - steuer};
  };
  const {ss, soz, steuer, netto} = abzuege(brutto);
  // Vorauszahlung (ca. 25.): wie die Abrechnung, aber ohne Zuschlaege der Schichten ab dem 16.
  // und ohne Abs.Entsch. Ferien. Aus den Abrechnungen Oktober und November 2026 abgeleitet,
  // beide stimmen auf den Rappen.
  const zuschlagF = r5(r2(abendF) * satzAbend()) + r5(r2(nachtF) * satzNacht()) + r5(r2(soFtF) * satzSonntag());
  const vorBrutto = r5(grundlohn + dreizehn + sonderBetrag + zuschlagF);
  const vorNetto = aktiv ? abzuege(vorBrutto).netto : 0;
  const restNetto = aktiv ? netto - vorNetto : 0;

  const leerMonat = {jahr, mi, tage, historisch:false, leer:true,
    ist:0, abend:0, nacht:0, soFt:0, soFtTage:0, naechte:0, zuschlag:0,
    ferienKT:0, krankKT:0, unbezahltKT:0, ferienFT:0, ferienStd:0, krankStd:0,
    ferienTage:0, krankTage:0, soll:0, absenzen:0, saldo:0, ftRed:0, sonderBetrag:0, zeitNacht:0,
    zAbendBetrag:0, zNachtBetrag:0, zSonntagBetrag:0,
    grundlohn:0, dreizehn:0, brutto:0, pk:0, soz:0, steuer:0, netto:0,
    ferienEntsch:0, vorNetto:0, restNetto:0,
    steuersatz:0, qst:false, aktiv:false};

  const hist = S.historie && S.historie[`${jahr}-${pad(mi+1)}`];
  if (!hist && S.datenAb && `${jahr}-${pad(mi+1)}-${pad(n)}` < S.datenAb) return leerMonat;
  if (hist){
    return {jahr, mi, tage, historisch: true,
            ist:0, abend:0, nacht:0, soFt:0, soFtTage:0, naechte:0, zuschlag:0,
            ferienKT:0, krankKT:0, unbezahltKT:0, ferienFT:0, ferienStd:0, krankStd:0,
            ferienTage:0, krankTage:0, soll:0, absenzen:0, saldo:0, ftRed:0, sonderBetrag:0, zeitNacht:0,
            zAbendBetrag:0, zNachtBetrag:0, zSonntagBetrag:0,
            grundlohn:0, dreizehn:0, brutto:hist.b, pk:0,
            soz: Math.max(0, hist.b - hist.q - hist.n), steuer: hist.q, netto: hist.n,
            ferienEntsch:0, vorNetto:0, restNetto:0,
            steuersatz: hist.b ? hist.q/hist.b : 0, qst:true, aktiv:false};
  }
  return {jahr, mi, tage, historisch: false, ist, abend, nacht, soFt, soFtTage, naechte, zuschlag,
          zAbendBetrag, zNachtBetrag, zSonntagBetrag, sonder: so, sonderBetrag, zeitNacht,
          ferienKT, krankKT, unbezahltKT, ferienFT, ferienStd, krankStd,
          ferienTage, krankTage, soll, absenzen, saldo, ftRed, feiertagStd,
          grundlohn, dreizehn, brutto, pk, soz, steuer, netto,
          ferienEntsch, vorNetto, restNetto,
          steuersatz: ss, qst, aktiv};
}

// Zeitsaldo vom 1. bis und mit bisIso; Soll nur fuer diese Tage.
export function saldoBis(jahr, mi, bisIso){ return monatsDaten(jahr, mi, bisIso).saldo; }

// Kachel Zeitsaldo (Brief 3.1): welcher Saldo mit welcher Unterzeile.
// heuteIso z.B. '2026-12-16'. wert null = «–».
export function saldoKachel(jahr, mi, heuteIso){
  const M = monatsDaten(jahr, mi);
  if (M.leer || M.historisch) return {wert: null, notiz: ''};
  const ym = `${jahr}-${pad(mi+1)}`, hym = heuteIso.slice(0, 7);
  if (ym < hym) return {wert: M.saldo, notiz: 'Monatsende'};
  if (ym > hym) return hatEintraege(jahr, mi) ? {wert: M.saldo, notiz: 'Plan'} : {wert: null, notiz: ''};
  if (vollstaendig(jahr, mi)) return {wert: M.saldo, notiz: 'Monatsende'};
  return {wert: saldoBis(jahr, mi, heuteIso), notiz: 'bis heute'};
}

// Zeitkonto wie auf der Coop-Abrechnung: Monatssalden ab S.zeitkontoAb, kumuliert bis und mit (jahr, mi)
export function zeitkonto(jahr, mi){
  const ab = S.zeitkontoAb || '2026-09';
  const ay = Number(ab.slice(0,4)), am = Number(ab.slice(5,7)) - 1;
  let sum = 0;
  for (let y = ay; y <= jahr; y++){
    for (let m = (y === ay ? am : 0); m <= (y === jahr ? mi : 11); m++) sum += monatsDaten(y, m).saldo;
  }
  aktiviere(jahr);
  return sum;
}

/** Zeitkonto bis und mit heute im laufenden Monat: Konto Ende Vormonat + Saldo bis heute (Design-Brief 3.2). */
export function kontoBis(jahr, mi, bisIso){
  const konto = zeitkonto(jahr, mi);
  return konto - monatsDaten(jahr, mi).saldo + saldoBis(jahr, mi, bisIso);
}

export function istZukunft(jahr, mi){
  const h = new Date();
  return jahr > h.getFullYear() || (jahr === h.getFullYear() && mi > h.getMonth());
}
export function hatEintraege(jahr, mi){
  const pre = `${jahr}-${pad(mi+1)}-`;
  // Ein als frei markierter Tag ist keine Erfassung — er darf einen kuenftigen
  // Monat nicht in die laufende Jahresrechnung ziehen.
  return Object.keys(E).some(k => k.startsWith(pre) && (E[k] || {}).t !== 'frei');
}
// Monat vollstaendig erfasst: jeder Tag hat eine Schicht mit Beginn und Ende oder einen Typ (Frei, Ferien ...)
export function vollstaendig(jahr, mi){
  const n = new Date(jahr, mi+1, 0).getDate();
  for (let i = 1; i <= n; i++){
    const e = E[`${jahr}-${pad(mi+1)}-${pad(i)}`];
    if (!e) return false;
    if ((e.t || 'arbeit') === 'arbeit' && !(e.v && e.b)) return false;
  }
  return true;
}
// Ein Monat zaehlt, sobald er erreicht ist — oder sobald die erste Schicht erfasst wurde.
export function zaehltMonat(jahr, mi){ return !istZukunft(jahr, mi) || hatEintraege(jahr, mi); }

export function jahresDaten(jahr){
  aktiviere(jahr);
  const m = [];
  for (let i=0; i<12; i++) m.push(monatsDaten(jahr, i));
  aktiviere(jahr);
  const sum = k => m.reduce((a,x) => a + x[k], 0);
  // Zeitbezogene Summen nur bis und mit dem laufenden Monat — künftige Monate
  // hätten sonst ihre volle Sollzeit ohne jede Ist-Stunde im Saldo.
  const bis = m.filter((x,i) => zaehltMonat(jahr, i));
  const sumBis = k => bis.reduce((a,x) => a + x[k], 0);
  return {monate: m,
          // laufend: nur bis und mit dem letzten gezaehlten Monat
          brutto: sumBis('brutto'), netto: sumBis('netto'), steuer: sumBis('steuer'),
          soz: sumBis('soz'), pk: sumBis('pk'), zuschlag: sumBis('zuschlag'),
          ist: sumBis('ist'), soll: sumBis('soll'), saldo: sumBis('saldo'),
          naechte: sumBis('naechte'), soFtTage: sumBis('soFtTage'),
          bisMonat: bis.length,
          // Prognose: ganzes Jahr
          bruttoVoll: sum('brutto'), nettoVoll: sum('netto'), steuerVoll: sum('steuer'),
          sozVoll: sum('soz'), pkVoll: sum('pk'), zuschlagVoll: sum('zuschlag'),
          istVoll: sum('ist'), sollVoll: sum('soll'), saldoVoll: sum('saldo'),
          ferienKT: sum('ferienKT'), ferienStd: sum('ferienStd'), ferienFT: sum('ferienFT'),
          ferienTage: sum('ferienTage'), krankTage: sum('krankTage'), krankKT: sum('krankKT')};
}
