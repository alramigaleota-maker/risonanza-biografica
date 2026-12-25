
import { optimizeICPN } from './icpn-laboratory.js';
import { extractNatalLongitudes } from './transits.js';

export function mountICPNLaboratory(chart, parent) {
  const root = document.createElement('section');
  root.style.cssText = 'margin:24px 0;padding:16px;border:1px solid #aab8ca;border-radius:12px;overflow-wrap:anywhere';
  parent.append(root);
  function el(tag, text, target=root) {
    const n=document.createElement(tag); if(text!==undefined)n.textContent=text; target.append(n); return n;
  }
  el('h2','Laboratorio sperimentale ICPN – versione 5');
  try { extractNatalLongitudes(chart); } catch(e) { el('p',e.message); return; }
  el('p','Confronto di 3024 criteri temporali sulla curva originale, validazione incrociata con esclusione delle finestre sovrapposte e controlli casuali. Il calcolo può durare diversi minuti. I dati restano nel browser e non vengono salvati. Il modello originale rimane invariato.');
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
      el('h3','Migliore criterio: '+r.best,out);
      table(['Criterio','Corrispondenza su tutti gli eventi','Margine netto'],r.ranking.map(x=>[x.name,pct(x.hit),fmt(x.margin)]));
      table(['Modello','Corrispondenza bilanciata'],[['Originale',pct(r.original.hit)],['Ottimizzato su tutti gli eventi',pct(r.training.hit)],['Validazione incrociata',pct(r.cross.hit)]]);
      el('p','Controlli casuali: media '+pct(r.controlMean)+'; quota almeno pari alla verifica reale: '+pct(r.controlAtLeast)+'. '+r.controlCount+' campioni da '+r.poolSize+' date condivise. Confronto esplorativo, non p-value.',out);
      table(['Data','Evento','Valenza','ICPN originale','Mediana annuale','Criterio in verifica','Punteggio netto','Data estremo','Scarto giorni','Estremo opposto','Presenza','Esito'],r.details.map(d=>[dateIT(d.date),d.description,d.sign===1?'+':'−',fmt(d.original.value),fmt(d.original.median),d.chosen,fmt(d.cvZ),d.extremeDate?dateIT(d.extremeDate):'—',d.offset===null?'—':(d.offset>0?'+':'')+d.offset,d.oppositeDate?dateIT(d.oppositeDate):'—',d.state,d.cvZ>0?'Sì':'No']));
      el('p','Prime 30 configurazioni in classifica. Finestre 10/15/30/60/90/120 giorni; tolleranze 1/3/7/10/15/20/30; soglie 0,25–1 DS; prominenza locale 0/0,25/0,5 DS (minima escursione sui due lati prima di un estremo più alto o più basso). Punteggio uniforme 1 oppure graduato 1−d/(tolleranza+1). Esito positivo solo se il punteggio coerente supera quello opposto; parità non riconosciuta. Giorno esatto incluso in entrambe le direzioni. Esclusione finestre sovrapposte ±364 giorni. Originale: mediana annuale, soglia 0,5 DS. Analisi retrospettiva, non previsione; nessuna verifica indipendente.',out);
    }catch(e){status.textContent='Errore: '+e.message;}finally{run.disabled=false;cancel.disabled=true;input.disabled=false;controller=null;}
  };
}
