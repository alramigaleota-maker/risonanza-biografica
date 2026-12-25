
import { optimizeICPN, ORIGINAL, ASPECTS, ORIGINAL_MODEL,T,N } from './icpn-laboratory.js';
import { extractNatalLongitudes } from './transits.js';

export function mountICPNLaboratory(chart, parent) {
  const root = document.createElement('section');
  root.style.cssText = 'margin:24px 0;padding:16px;border:1px solid #aab8ca;border-radius:12px;overflow-wrap:anywhere';
  parent.append(root);
  function el(tag, text, target=root) {
    const n=document.createElement(tag); if(text!==undefined)n.textContent=text; target.append(n); return n;
  }
  el('h2','Laboratorio sperimentale ICPN – versione 2');
  try { extractNatalLongitudes(chart); } catch(e) { el('p',e.message); return; }
  el('p','Confronto di 4.964 configurazioni, validazione incrociata e controlli casuali. Il calcolo può durare diversi minuti. I dati restano nel browser e non vengono salvati. Il modello originale rimane invariato.');
  el('p','Inserisci una data per riga, nel formato GG/MM/AAAA; + oppure -; descrizione facoltativa. Esempio: 01/01/2020; +; Evento positivo.');
  const input=el('textarea'); input.rows=15; input.style.cssText='width:100%;box-sizing:border-box;font:inherit'; input.placeholder='GG/MM/AAAA; +; Descrizione\nGG/MM/AAAA; -; Descrizione';
  input.setAttribute('aria-label','Eventi biografici');
  const run=el('button','Avvia sperimentazione'); const cancel=el('button','Annulla'); cancel.disabled=true;
  const status=el('p',''); status.setAttribute('role','status'); const out=el('div');
  let controller;
  function parse(){return input.value.split(/\r?\n/).filter(s=>s.trim()).map((line,i)=>{
    const m=line.match(/^\s*(\d{2})\/(\d{2})\/(\d{4})\s*;\s*([+-])\s*(?:;\s*(.*))?$/);
    if(!m)throw new Error('Formato non valido alla riga '+(i+1));
    const date=`${m[3]}-${m[2]}-${m[1]}`; const d=new Date(date+'T00:00:00Z');
    if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==date)throw new Error('Data non valida alla riga '+(i+1));
    return {date,sign:m[4]==='+'?1:-1,description:m[5]||''};
  });}
  function table(headers,rows){const wrap=el('div',undefined,out);wrap.style.overflowX='auto';const t=el('table',undefined,wrap);const head=el('tr',undefined,el('thead',undefined,t));headers.forEach(h=>el('th',h,head));const body=el('tbody',undefined,t);for(const row of rows){const tr=el('tr',undefined,body);row.forEach(v=>el('td',String(v),tr));}return t;}
  const pct=v=>v==null?'Non disponibile':(100*v).toFixed(1)+'%';
  const fmt=v=>v.toFixed(2).replace('.',',');
  const dateIT=d=>d.split('-').reverse().join('/');
  cancel.onclick=()=>controller?.abort();
  run.onclick=async()=>{
    out.replaceChildren();status.textContent='';
    try{
      const events=parse();if(events.filter(e=>e.sign===1).length<2||events.filter(e=>e.sign===-1).length<2)throw new Error('Servono almeno due eventi positivi e due negativi.');
      if(new Set(events.map(e=>e.date)).size!==events.length)throw new Error('Sono presenti date duplicate.');
      controller=new AbortController();run.disabled=true;cancel.disabled=false;input.disabled=true;
      const r=await optimizeICPN({chart,events,signal:controller.signal,onProgress:s=>status.textContent=s});
      status.textContent='Completato: '+r.tested+' configurazioni.';
      el('h3','Valori degli aspetti',out);
      table(['Aspetto','Originale','Ottimizzato'],ASPECTS.map((a,i)=>[a+'°',ORIGINAL[i],r.parameters.a[i]]));
      table(['Transito','Peso originale','Peso ottimizzato','Variazione congiunzione'],T.map((a,i)=>[a,ORIGINAL_MODEL.t[i],r.parameters.t[i],r.parameters.c[i]]));
      table(['Punto natale','Peso originale','Peso ottimizzato'],N.map((a,i)=>[a,ORIGINAL_MODEL.n[i],r.parameters.n[i]]));
      el('p','La variazione delle congiunzioni è applicata per pianeta transitante, con limite da −90 a +90.',out);
      table(['Modello','Corrispondenza bilanciata','Margine standardizzato'],[['Originale',pct(r.original.hit),fmt(r.original.margin)],['Ottimizzato su tutti gli eventi',pct(r.training.hit),fmt(r.training.margin)],['Validazione incrociata',pct(r.cross.hit),fmt(r.cross.margin)]]);
      el('p','Controlli casuali: media '+pct(r.controlMean)+'; quota con risultato almeno pari alla validazione reale: '+pct(r.controlAtLeast)+'. 199 campioni estratti da 26 date casuali condivise: confronto esplorativo, non p-value.',out);
      table(['Data','Evento','Valenza','ICPN originale','Mediana originale','ICPN ottimizzato','Mediana ottimizzata','Z in verifica','Esito in verifica'],r.details.map(d=>[dateIT(d.date),d.description,d.sign===1?'+':'−',fmt(d.original.value),fmt(d.original.median),fmt(d.optimized.value),fmt(d.optimized.median),fmt(d.cvZ),d.sign*d.cvZ>=.5?'Sì':'No']));
      el('p','Soglia invariata: 0,5 deviazioni standard dalla mediana centrata di 365 giorni. Le finestre possono sovrapporsi. Tutti gli eventi sono già noti: nessuna verifica indipendente o probabilità previsionale.',out);
    }catch(e){status.textContent='Errore: '+e.message;}finally{run.disabled=false;cancel.disabled=true;input.disabled=false;controller=null;}
  };
}
