// Protocollo di Risonanza Biografica — Giuseppe Galeota
// ICPN: modello astrologico, non probabilità scientificamente validate.
export const ICPN_VERSION = '1.0.0';
export const TRANSIT_WEIGHTS = Object.freeze({Mars:.4,Jupiter:.6,Saturn:.8,Uranus:1,Neptune:1,Pluto:1});
export const NATAL_WEIGHTS = Object.freeze({Sun:1,Moon:1,ASC:1,MC:1,Venus:.85,Mars:.85,Mercury:.75,Jupiter:.75,Saturn:.75,Uranus:.6,Neptune:.6,Pluto:.6});
export const ICPN_DENOMINATOR = 46.8;
const anchors = [[30,180],[45,0],[60,180],[90,0],[120,180],[135,0],[180,90]];
const own = (obj,key) => Object.prototype.hasOwnProperty.call(obj,key);
function finite(v,label){if(typeof v !== 'number' || !Number.isFinite(v)) throw new TypeError('Longitudine non valida: '+label);return v;}
export function angularDistance(a,b){const d=((finite(a,'a')-finite(b,'b'))%360+360)%360;return Math.min(d,360-d);}
export function conjunctionValue(transit,natal){
 if(!own(TRANSIT_WEIGHTS,transit)||!own(NATAL_WEIGHTS,natal)) throw new Error('Coppia ICPN non valida');
 if(transit==='Mars'||transit==='Saturn') return 0;
 if(transit==='Jupiter') return 180;
 if(transit==='Uranus'){if(natal==='Mars'||natal==='Saturn')return 0;if(natal==='Jupiter')return 180;}
 return 90;
}
export function aspectValue(distance,transit,natal){
 if(!Number.isFinite(distance)||distance<0||distance>180)throw new RangeError('Distanza fuori intervallo');
 let x0=0,y0=conjunctionValue(transit,natal);
 for(const [x1,y1] of anchors){if(distance<=x1)return y0+(distance-x0)/(x1-x0)*(y1-y0);x0=x1;y0=y1;}
 return 90;
}
// Input: due oggetti con chiavi inglesi come nelle tabelle dei pesi,
// valori numerici in gradi tropicali. Nessun fallback per bersagli mancanti.
export function calculateICPN(natal,transits){
 const pairs=[];let numerator=0,denominator=0;
 for(const [t,tw] of Object.entries(TRANSIT_WEIGHTS)){
  const tl=finite(transits?.[t],t+' transito');
  for(const [n,nw] of Object.entries(NATAL_WEIGHTS)){
   const d=angularDistance(tl,finite(natal?.[n],n+' natale'));
   const value=aspectValue(d,t,n),weight=tw*nw;
   numerator+=value*weight;denominator+=weight;
   pairs.push({transit:t,natal:n,distance:d,value,weight});
  }
 }
 if(pairs.length!==72||Math.abs(denominator-ICPN_DENOMINATOR)>1e-9)throw new Error('Pesi ICPN incoerenti');
 return {value:Math.max(0,Math.min(180,numerator/denominator)),numerator,denominator:ICPN_DENOMINATOR,pairs};
}
function parseDay(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw new Error('Data richiesta: AAAA-MM-GG');const d=new Date(s+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==s)throw new Error('Data non valida: '+s);return +d;}
// getTransits(date) deve fornire le sei longitudini per il giorno richiesto.
// La scelta dell'ora astronomica è delegata al futuro adattatore del motore.
export async function calculateICPNSeries({natal,startDate,endDate,getTransits,onProgress,signal}){
 const start=parseDay(startDate),end=parseDay(endDate),day=86400000;
 if(end<start)throw new Error('Intervallo invertito');
 if(typeof getTransits!=='function')throw new TypeError('Motore transiti mancante');
 const total=(end-start)/day+1,series=[];
 for(let i=0;i<total;i++){
  if(signal?.aborted)throw new Error('Calcolo annullato');
  const date=new Date(start+i*day).toISOString().slice(0,10);
  const {value}=calculateICPN(natal,await getTransits(date));
  series.push({date,value});
  if((i+1)%100===0||i+1===total){onProgress?.({completed:i+1,total});await new Promise(r=>setTimeout(r,0));}
 }
 return series;
}
export function testICPN(){
 let count=0;const check=(condition,label)=>{if(!condition)throw new Error('Test ICPN fallito: '+label);count++;};
 check(angularDistance(359,1)===2,'passaggio zero');check(angularDistance(0,180)===180,'opposizione');
 for(const t of Object.keys(TRANSIT_WEIGHTS))for(const n of Object.keys(NATAL_WEIGHTS)){
  const expected=t==='Mars'||t==='Saturn'?0:t==='Jupiter'?180:t==='Uranus'&&['Mars','Saturn'].includes(n)?0:t==='Uranus'&&n==='Jupiter'?180:90;
  check(aspectValue(0,t,n)===expected,'congiunzione '+t+n);
  for(const [d,v] of anchors)check(aspectValue(d,t,n)===v,'ancora '+d);
 }
 check(aspectValue(37.5,'Mars','Sun')===90,'interpolazione');
 check(aspectValue(15,'Mars','Sun')===90,'prima interpolazione');
 const natal=Object.fromEntries(Object.keys(NATAL_WEIGHTS).map(k=>[k,0]));
 const transits=Object.fromEntries(Object.keys(TRANSIT_WEIGHTS).map(k=>[k,30]));
 check(Math.abs(calculateICPN(natal,transits).value-180)<1e-9,'massimo');
 for(const k in transits)transits[k]=90;
 check(calculateICPN(natal,transits).value===0,'minimo');
 delete natal.ASC;let rejected=false;try{calculateICPN(natal,transits);}catch{rejected=true;}check(rejected,'ASC mancante');
 return {passed:count};
}
