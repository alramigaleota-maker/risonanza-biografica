
import { optimizeICPN } from './icpn-laboratory.js';
import { extractNatalLongitudes } from './transits.js';

export function mountICPNLaboratory(chart, parent) {
  const root = document.createElement('section');
  root.style.cssText = 'margin:24px 0;padding:16px;border:1px solid #aab8ca;border-radius:12px;overflow-wrap:anywhere';
  parent.append(root);
  function el(tag, text, target=root) {
    const n=document.createElement(tag); if(text!==undefined)n.textContent=text; target.append(n); return n;
  }
  el('h2','Laboratorio sperimentale ICPN – versione 6');
  try { extractNatalLongitudes(chart); } catch(e) { el('p',e.message); return; }
  el('p','Modello a tre classi, senza pesi astrologici. Verifica temporale e confronto stagionale. I controlli sono giorni senza eventi registrati, non giorni certamente privi di eventi.');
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
      status.textContent='Completato.';
      table(['Modello','Richiamo bilanciato (3 classi)'],[['Calibrazione',pct(r.train.balanced)],['Verifica temporale astronomica',pct(r.cross.balanced)],['Verifica solo calendario',pct(r.calendar.balanced)],['Media permutazioni',pct(r.controlMean)]]);
      el('p','Permutazioni almeno pari al risultato: '+pct(r.controlAtLeast)+'. Confronto esplorativo, non p-value. Controlli: '+r.controlCount+' da '+r.poolSize+' date candidate.',out);
      table(['Classe reale / prevista','Negativo','Controllo','Positivo','Richiamo'],r.cross.matrix.map((a,i)=>[['Negativo','Controllo','Positivo'][i],...a,pct(r.cross.recall[i])]));
      table(['Data','Evento','Valenza','Classe prevista','Score negativo','Score controllo','Score positivo','Esito'],r.details.map(d=>[dateIT(d.date),d.description,d.sign===1?'+':'−',d.predicted,...d.scores.map(fmt),d.correct?'Sì':'No']));
      el('p','72 coppie, tre armoniche coseno per coppia, kernel gaussiano a larghezza fissa, regolarizzazione con due pseudo-osservazioni per classe. Nessuna ottimizzazione dei parametri. Esclusione ±90 giorni dalla data verificata; il training può includere eventi successivi. Controlli esclusi entro ±30 giorni dagli eventi registrati. Score non probabilistici. Nessuna validazione prospettica o indipendente.',out);
    }catch(e){status.textContent='Errore: '+e.message;}finally{run.disabled=false;cancel.disabled=true;input.disabled=false;controller=null;}
  };
}
