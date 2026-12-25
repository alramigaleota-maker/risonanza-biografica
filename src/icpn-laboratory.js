
import {extractNatalLongitudes,getTransitLongitudes} from './transits.js';
const DAY=86400000, pause=()=>new Promise(r=>setTimeout(r,0));
const iso=t=>new Date(t).toISOString().slice(0,10);
const labels=['Negativo','Controllo','Positivo'];
const argmax=a=>a.indexOf(Math.max(...a));
function rng(s){return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
// Fixed, strongly regularized kernel classifier. No astrological weights or aspect anchors.
function vector(natal,transits){const x=[];for(const t of Object.values(transits))for(const n of Object.values(natal)){const d=(t-n)*Math.PI/180;for(let h=1;h<=3;h++)x.push(Math.cos(h*d));}return x;}
function kernel(a,b){let d=0;for(let i=0;i<a.length;i++)d+=(a[i]-b[i])**2;return Math.exp(-d/a.length);}
function predict(train,row,K,calendar=false){const sums=[0,0,0],counts=[0,0,0];for(const a of train){const k=calendar?Math.exp(-2*(1-Math.cos(2*Math.PI*(a.season-row.season)))):K[a.id][row.id];sums[a.y]+=k;counts[a.y]++;}const s=sums.map((v,i)=>(v+2)/(counts[i]+2));return {y:argmax(s),scores:s};}
function metrics(rows,pred){const matrix=Array.from({length:3},()=>[0,0,0]);rows.forEach((r,i)=>matrix[r.y][pred[i].y]++);const recall=matrix.map((a,i)=>a[i]/a.reduce((s,v)=>s+v,0));return {matrix,recall,balanced:recall.reduce((a,b)=>a+b,0)/3,eventRecall:(recall[0]+recall[2])/2};}
function evaluate(rows,K,calendar=false){const p=rows.map(r=>predict(rows.filter(a=>Math.abs(a.t-r.t)>90*DAY),r,K,calendar));return {pred:p,...metrics(rows,p)};}
export async function optimizeICPN({chart,events,onProgress=()=>{},signal}){
 const abort=()=>{if(signal?.aborted)throw Error('Calcolo annullato');};
 const natal=extractNatalLongitudes(chart), times=events.map(e=>Date.parse(e.date+'T00:00:00Z'));
 if(events.length<6||events.length>100||events.filter(e=>e.sign===1).length<3||events.filter(e=>e.sign===-1).length<3||new Set(times).size!==times.length||times.some((t,i)=>!Number.isFinite(t)||iso(t)!==events[i].date))throw Error('Servono 6–100 eventi, almeno tre per valenza, date valide e uniche.');
 const lo=Math.min(...times),hi=Math.max(...times),r=rng(6132026),pool=new Set();
 const eligible=[];for(let t=lo;t<=hi;t+=DAY)if(times.every(e=>Math.abs(e-t)>30*DAY))eligible.push(t);
 if(eligible.length<events.length*3)throw Error('Intervallo insufficiente per i controlli.');
 while(pool.size<Math.min(260,eligible.length))pool.add(eligible[Math.floor(r()*eligible.length)]);
 const all=[...times,...pool],rows=[];
 for(const t of all){abort();const date=iso(t),d=new Date(t),season=(Date.UTC(2000,d.getUTCMonth(),d.getUTCDate())-Date.UTC(2000,0,1))/(366*DAY);rows.push({id:rows.length,t,date,season,x:vector(natal,getTransitLongitudes(date))});if(rows.length%20===0){onProgress('Posizioni astronomiche: '+rows.length+'/'+all.length);await pause();}}
 const K=rows.map(a=>Float64Array.from(rows,b=>kernel(a.x,b.x)));
 const sample=(n)=>{const a=rows.slice(events.length);for(let i=0;i<n;i++){const j=i+Math.floor(r()*(a.length-i));[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,n);};
 const real=rows.slice(0,events.length).map((a,i)=>({...a,y:events[i].sign===1?2:0}));
 const controls=sample(Math.min(events.length*2,pool.size)).map(a=>({...a,y:1}));const data=[...real,...controls];
 const valid=data.every(a=>[0,1,2].every(y=>data.some(b=>b.y===y&&Math.abs(a.t-b.t)>90*DAY)));if(!valid)throw Error('Eventi troppo concentrati per la verifica temporale.');
 const cross=evaluate(data,K),calendar=evaluate(data,K,true),train=metrics(data,data.map(a=>predict(data,a,K)));
 const random=[];for(let j=0;j<199;j++){abort();const shuffled=data.map(a=>a.y);for(let i=shuffled.length-1;i>0;i--){const k=Math.floor(r()*(i+1));[shuffled[i],shuffled[k]]=[shuffled[k],shuffled[i]];}const fake=data.map((a,i)=>({...a,y:shuffled[i]}));random.push(evaluate(fake,K).balanced);if(j%10===0){onProgress('Permutazioni esplorative: '+(j+1)+'/199');await pause();}}
 return {cross,calendar,train,controlMean:random.reduce((a,b)=>a+b,0)/random.length,controlAtLeast:random.filter(x=>x>=cross.balanced-1e-12).length/random.length,controlCount:controls.length,poolSize:pool.size,details:events.map((e,i)=>({...e,predicted:labels[cross.pred[i].y],scores:cross.pred[i].scores,correct:cross.pred[i].y===real[i].y}))};
}
