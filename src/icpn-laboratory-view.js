
import { optimizeICPN } from './icpn-laboratory.js';
import { extractNatalLongitudes } from './transits.js';

export function mountICPNLaboratory(chart, parent) {
  const root = document.createElement('section');
  root.style.cssText = 'margin:24px 0;padding:16px;border:1px solid #aab8ca;border-radius:12px;overflow-wrap:anywhere';
  parent.append(root);
  function el(tag, text, target=root) {
    const n=document.createElement(tag); if(text!==undefined)n.textContent=text; target.append(n); return n;
  }
  el('h2','Laboratorio sperimentale ICPN – versione 8');
  try { extractNatalLongitudes(chart); } catch(e) { el('p',e.message); return; }
  el('p','Ricorrenze specifiche: sette famiglie di configurazioni, pesi fissi, confronto tra categorie e controlli casuali.');
  el('p','Formato: GG/MM/AAAA; Lutti oppure Libri oppure Fidanzamenti; descrizione facoltativa.');
  const labels=['Lutti','Libri','Fidanzamenti','Non classificato'];
  const input=el('textarea');input.rows=15;input.style.cssText='width:100%;box-sizing:border-box;font:inherit';
  const run=el('button','Avvia sperimentazione'),cancel=el('button','Annulla');cancel.disabled=true;
  const status=el('p',''),out=el('div');let controller;
  function table(headers,rows){const wrap=el('div',undefined,out);wrap.style.overflowX='auto';const t=el('table',undefined,wrap);const h=el('tr',undefined,el('thead',undefined,t));headers.forEach(x=>el('th',x,h));const b=el('tbody',undefined,t);for(const row of rows){const tr=el('tr',undefined,b);row.forEach(x=>el('td',String(x),tr));}}
  const pct=x=>x==null?'N/D':(100*x).toFixed(1)+'%';
  cancel.onclick=()=>controller?.abort();
  run.onclick=async()=>{out.replaceChildren();try{const events=input.value.split(/\r?\n/).filter(x=>x.trim()).map((line,i)=>{const m=line.match(/^\s*(\d{2})\/(\d{2})\/(\d{4})\s*;\s*(Lutti|Libri|Fidanzamenti)\s*(?:;\s*(.*))?$/i);if(!m)throw Error('Formato non valido alla riga '+(i+1));return {date:`${m[3]}-${m[2]}-${m[1]}`,category:labels.findIndex(x=>x.toLowerCase()===m[4].toLowerCase()),description:m[5]||''};});controller=new AbortController();run.disabled=true;cancel.disabled=false;input.disabled=true;const r=await optimizeICPN({chart,events,signal:controller.signal,onProgress:s=>status.textContent=s});status.textContent='Completato.';
  table(['Misura','Risultato'],[['Similarità entro categoria (media bilanciata)',pct(r.real.within)],['Similarità tra categorie',pct(r.real.between)],['Differenza (punti percentuali)',r.real.delta==null?'N/D':(100*r.real.delta).toFixed(2)],['Coppie omogenee ammesse',r.real.pairs],['Richiamo bilanciato in verifica',pct(r.cv.balanced)]]);
  table(['Confronto','Campioni validi','Media','Quota almeno pari al reale'],[['Permutazioni: differenza',r.permutations.count,pct(r.permutations.mean),pct(r.permutations.atLeast)],['Date casuali: differenza',r.controls.count,pct(r.controls.mean),pct(r.controls.atLeast)],['Permutazioni: classificazione',r.cvRandom.count,pct(r.cvRandom.mean),pct(r.cvRandom.atLeast)]]);
  table(['Famiglia','Entro categoria','Tra categorie','Lutti','Libri','Fidanzamenti'],r.components.map(c=>[c.name,pct(c.within),pct(c.between),...c.by.map(pct)]));
  table(['Reale / previsto',...labels],r.cv.matrix.map((a,i)=>[labels[i],...a]));
  table(['Data','Evento','Categoria','Classificazione'],r.details.map(e=>[e.date.split('-').reverse().join('/'),e.description,labels[e.category],labels[e.prediction]]));
  el('p','Similarità Jaccard pesata, media uguale delle sette famiglie. Assenza condivisa non conta come ricorrenza. Esclusione di coppie e vicini entro 30 giorni. 199 confronti da 260 date condivise. Nessuna ottimizzazione; analisi retrospettiva, non probabilità né validazione indipendente. Le sequenze temporali non sono incluse.',out);
  }catch(e){status.textContent='Errore: '+e.message;}finally{run.disabled=false;cancel.disabled=true;input.disabled=false;controller=null;}};
}
