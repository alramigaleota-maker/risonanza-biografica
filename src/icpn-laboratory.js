
// Protocollo di Risonanza Biografica — Giuseppe Galeota
// Laboratorio sperimentale: nessuna modifica al modello originale.
import { calculateICPN } from './icpn.js';
import { extractNatalLongitudes, getTransitLongitudes } from './transits.js';
export const ORIGINAL = Object.freeze([90,-90,90,-90,90,-90,0]);
export const ASPECTS = [30,45,60,90,120,135,180];
const DAY=86400000;
const pause=()=>new Promise(r=>setTimeout(r,0));
// La funzione interpolata è lineare nei sette parametri: precalcolo dei coefficienti.
export function features(natal,transits){
 const r=calculateICPN(natal,transits), c=Array(7).fill(0);
 for(const p of r.pairs){
  const j=ASPECTS.findIndex(a=>a>=p.distance);
  const lo=j===0?0:ASPECTS[j-1], hi=ASPECTS[j];
  const f=(p.distance-lo)/(hi-lo), w=p.weight/r.denominator;
  c[j]+=f*w;if(j>0)c[j-1]+=(1-f)*w;
 }
 return {base:r.value-ORIGINAL.reduce((s,v,i)=>s+v*c[i],0),c};
}
export function evaluate(f,p){return f.base+p.reduce((s,v,i)=>s+v*f.c[i],0);}
export function* candidates(){
 yield [...ORIGINAL];
 const levels=[[30,60,90],[-90,-60,-30],[30,60,90],[-90,-60,-30],[30,60,90],[-90,-60,-30],[-90,-60,-30,0]];
 function* walk(a){if(a.length===7){if(a.some((v,i)=>v!==ORIGINAL[i]))yield a;return;}for(const v of levels[a.length])yield* walk([...a,v]);}
 yield* walk([]);
}
function metrics(rows,p){
 let pos=0,neg=0,np=0,nn=0,margin=0;const details=[];
 for(const r of rows){const v=evaluate(r.f,p);const local=r.reference.map(f=>evaluate(f,p)).sort((a,b)=>a-b);const mid=local[Math.floor(local.length/2)];const mean=local.reduce((a,b)=>a+b,0)/local.length;const sd=Math.sqrt(local.reduce((a,b)=>a+(b-mean)**2,0)/local.length);const z=sd>1e-10?(v-mid)/sd:0;const hit=r.sign*z>=.5; if(r.sign===1){np++;pos+=Number(hit);}else{nn++;neg+=Number(hit);}margin+=r.sign*z;details.push({date:r.date,value:v,median:mid,z,hit});}
 return {score:np&&nn?(pos/np+neg/nn)/2:null,margin:margin/rows.length,positive:pos,negative:neg,np,nn,details};
}
export async function optimizeICPN({chart,events,onProgress=()=>{},signal}){
 const natal=extractNatalLongitudes(chart);const rows=[];const seen=new Set();
 const abort=()=>{if(signal?.aborted)throw new Error('Calcolo annullato');};
 for(const e of events){abort();const t=Date.parse(e.date+'T00:00:00Z');if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==e.date||![1,-1].includes(e.sign)||seen.has(e.date))throw new Error('Evento non valido o data duplicata: '+e.date);seen.add(e.date);
 const reference=[];for(let d=-182;d<=182;d++){abort();const date=new Date(t+d*DAY).toISOString().slice(0,10);reference.push(features(natal,getTransitLongitudes(date)));if(d%50===0)await pause();}
 rows.push({...e,f:reference[182],reference});onProgress('Eventi elaborati: '+rows.length+'/'+events.length);}
 rows.sort((a,b)=>a.date.localeCompare(b.date));
 if(rows.filter(r=>r.sign===1).length<2||rows.filter(r=>r.sign===-1).length<2)throw new Error('Servono almeno due eventi per ciascuna valenza.');
 // Ultimo evento di ciascuna valenza escluso dalla ricerca; finestre sovrapposte escluse dal training.
 const hold=[rows.filter(r=>r.sign===1).at(-1),rows.filter(r=>r.sign===-1).at(-1)];
 const train=rows.filter(r=>hold.every(h=>Math.abs(Date.parse(h.date)-Date.parse(r.date))>364*DAY));
 if(!train.some(r=>r.sign===1)||!train.some(r=>r.sign===-1))throw new Error('Campione di calibrazione insufficiente dopo separazione temporale.');
 let best=null,n=0;for(const p of candidates()){abort();const m=metrics(train,p);const distance=p.reduce((s,v,i)=>s+Math.abs(v-ORIGINAL[i]),0);if(!best||m.score>best.score||(m.score===best.score&&(m.margin>best.margin+1e-10||(Math.abs(m.margin-best.margin)<1e-10&&distance<best.distance))))best={p,...m,distance};if(++n%20===0){onProgress('Configurazioni analizzate: '+n);await pause();}}
 return {tested:n,parameters:best.p,training:metrics(train,best.p),holdout:metrics(hold,best.p),originalTraining:metrics(train,ORIGINAL),originalHoldout:metrics(hold,ORIGINAL),excluded:rows.filter(r=>!train.includes(r)&&!hold.includes(r)).map(r=>r.date)};
}
