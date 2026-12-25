// Protocollo di Risonanza Biografica — Giuseppe Galeota
// Grafico riutilizzabile per serie giornaliere {date,value}.
const DAY=86400000;
const stamp=s=>Date.parse(s+'T00:00:00Z');
const iso=t=>new Date(t).toISOString().slice(0,10);
const it=s=>s.split('-').reverse().join('/');
const num=v=>v.toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
export function findExtrema(series){
 const out=[];
 for(let i=1;i<series.length-1;){
  let j=i;while(j+1<series.length&&series[j+1].value===series[i].value)j++;
  if(j<series.length-1){const a=series[i-1].value,b=series[i].value,c=series[j+1].value;
   if(b>a&&b>c||b<a&&b<c)out.push({...series[Math.floor((i+j)/2)],type:b>a?'peak':'valley',start:series[i].date,end:series[j].date});}
  i=j+1;
 }return out;
}
// Soglie sperimentali indipendenti dalla finestra grafica.
export function analyzeSignificance(series){
 const values=series.map(p=>p.value);
 const thresholds=values.map((_,i)=>{
  const a=Math.max(0,i-182),b=Math.min(values.length-1,i+182);
  const sample=values.slice(a,b+1).sort((x,y)=>x-y),n=sample.length;
  const median=(sample[Math.floor((n-1)/2)]+sample[Math.floor(n/2)])/2;
  const mean=sample.reduce((s,v)=>s+v,0)/n;
  const sd=Math.sqrt(sample.reduce((s,v)=>s+(v-mean)**2,0)/n);
  return {median,sd,upper:median+.5*sd,lower:median-.5*sd,a,b};
 });
 const indices=new Map(series.map((p,i)=>[p.date,i]));
 const extrema=findExtrema(series).flatMap(p=>{
  const i=indices.get(p.date),t=thresholds[i],sign=p.type==='peak'?1:-1;
  const height=sign*p.value;
  if(t.sd<1e-9|| (sign===1?p.value<=t.upper:p.value>=t.lower))return [];
  let left=height,right=height;
  for(let j=i-1;j>=t.a;j--){const v=sign*values[j];if(v>height)break;left=Math.min(left,v);}
  for(let j=i+1;j<=t.b;j++){const v=sign*values[j];if(v>height)break;right=Math.min(right,v);}
  const prominence=height-Math.max(left,right);
  return prominence>=.5*t.sd?[{...p,prominence}]:[];
 });
 return {thresholds,extrema};
}
export function renderForecastChart(series,container,{title='Indice ciclico natale (ICPN)',events=[]}={}){
 if(!Array.isArray(series)||!series.length||series.some((p,i)=>!/^\d{4}-\d{2}-\d{2}$/.test(p.date)||!Number.isFinite(stamp(p.date))||iso(stamp(p.date))!==p.date||!Number.isFinite(p.value)||p.value<0||p.value>180||(i&&stamp(p.date)-stamp(series[i-1].date)!==DAY)))throw new Error('Serie giornaliera non valida');
 const root=document.createElement('section');root.style.cssText='margin:24px 0;color:#173c70;background:white;padding:12px;border:1px solid #ddd;border-radius:10px';container.append(root);
 const el=(tag,text,parent=root)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e;};
 el('h2',title);el('p','Curva blu: andamento dell’indice. 🟡 Picco: maggiore favore astrologico relativo per eventi positivi. 🔴 Valle: maggiore sfavore astrologico relativo per eventi negativi. Sono evidenziati solo gli estremi che superano le soglie relative e la prominenza minima. Sfondo giallo: periodo relativamente favorevole; rosso: relativamente sfavorevole. Linea tratteggiata: mediana mobile. Non sono probabilità misurate.');
 const controls=el('div','');controls.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center';
 const select=el('select','',controls);for(const [v,t] of [[1,'1 mese'],[3,'3 mesi'],[6,'6 mesi'],[12,'1 anno'],[36,'3 anni'],[60,'5 anni'],[120,'10 anni'],[0,'Intera serie']]){const o=el('option',t,select);o.value=v;}
 const start=el('input','',controls);start.type='text';start.placeholder='GG/MM/AAAA';start.maxLength=10;start.setAttribute('aria-label','Data iniziale: giorno mese anno');start.style.width='130px';const scale=el('select','',controls);for(const [v,t] of [['auto','Dettaglio oscillazioni'],['full','Scala completa 0–180']]){const o=el('option',t,scale);o.value=v;}
 const prev=el('button','◀',controls),next=el('button','▶',controls);prev.type=next.type='button';prev.setAttribute('aria-label','Periodo precedente');next.setAttribute('aria-label','Periodo successivo');
 const range=el('input','');range.type='range';range.min=0;range.max=series.length-1;range.style.width='100%';range.setAttribute('aria-label','Scorri nel tempo');
 const scroll=el('div','');scroll.style.overflowX='auto';const canvas=el('canvas','',scroll);canvas.setAttribute('aria-label','Grafico temporale indice astrologico');canvas.setAttribute('role','img');
 const stats=el('p','');stats.style.cssText='padding:10px;background:#eef4fb;border-radius:8px;font-weight:600';const detail=el('p','Seleziona un punto del grafico per leggere data e valore.');detail.setAttribute('aria-live','polite');
 const {thresholds,extrema}=analyzeSignificance(series);const first=stamp(series[0].date),last=stamp(series.at(-1).date);let offset=0,endIndex=0,visible=[];
 function addMonths(t,n){const d=new Date(t),day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n);const max=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,max));return +d;}
 function draw(){
  const months=Number(select.value);offset=Math.max(0,Math.min(series.length-1,offset));if(!months)offset=0;
  const a=first+offset*DAY,b=months?Math.min(last,addMonths(a,months)-DAY):last;endIndex=Math.max(offset,Math.round((b-first)/DAY));visible=series.slice(offset,endIndex+1);start.value=it(iso(a));range.value=offset;range.disabled=start.disabled=!months;prev.disabled=!months||offset===0;next.disabled=!months||endIndex===series.length-1;
  const w=Math.max(640,scroll.clientWidth||640,months&&months<=12?months*150:0),h=400,L=58,R=18,T=18,B=55,span=Math.max(1,endIndex-offset),pw=w-L-R,ph=h-T-B;
  const ratio=Math.min(2,window.devicePixelRatio||1);canvas.width=w*ratio;canvas.height=h*ratio;canvas.style.width=w+'px';canvas.style.height=h+'px';const c=canvas.getContext('2d');c.scale(ratio,ratio);c.fillStyle='#fff';c.fillRect(0,0,w,h);c.font='11px sans-serif';
  let min=Infinity,max=-Infinity;for(const p of visible){min=Math.min(min,p.value);max=Math.max(max,p.value);}const delta=max-min;const pad=Math.max(delta*.15,.1);const lo=scale.value==='full'?0:Math.max(0,min-pad),hi=scale.value==='full'?180:Math.min(180,max+pad);const x=i=>L+(i-offset)/span*pw,y=v=>T+(hi-v)/(hi-lo)*ph;const count=extrema.filter(p=>p.date>=visible[0].date&&p.date<=visible.at(-1).date);stats.textContent='Dal '+it(visible[0].date)+' al '+it(visible.at(-1).date)+' | Min: '+num(min)+' | Max: '+num(max)+' | Picchi: '+count.filter(p=>p.type==='peak').length+' | Valli: '+count.filter(p=>p.type==='valley').length+(delta<1e-9?' | ATTENZIONE: valori costanti nel periodo; verificare i transiti.':'')+(scale.value==='auto'?' | Scala verticale ingrandita':'');
  function line(x1,y1,x2,y2,color){c.strokeStyle=color;c.lineWidth=1;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
  // Fasce temporali determinate dalle soglie, non dallo zoom.
  for(let i=offset;i<=endIndex;i++){
   const t=thresholds[i],v=series[i].value;
   if(t.sd<1e-9)continue;
   c.fillStyle=v>t.upper?'rgba(234,179,8,.14)':v<t.lower?'rgba(220,38,38,.09)':'transparent';
   const left=Math.max(L,x(i)-pw/span/2),right=Math.min(w-R,x(i)+pw/span/2);
   c.fillRect(left,T,right-left,ph);
  }
  for(let k=0;k<=6;k++){const v=lo+(hi-lo)*k/6;line(L,y(v),w-R,y(v),'#ddd');c.fillStyle='#333';c.textAlign='right';c.fillText(num(v),L-6,y(v)+4);}
  const monthStep=months&&months<=12?1:Math.max(1,Math.ceil((endIndex-offset)/365));let d=new Date(a);d.setUTCDate(1);
  while(+d<=b){const m=+d,idx=(m-first)/DAY;if(idx>=offset){line(x(idx),T,x(idx),h-B,'#aaa');c.fillStyle='#333';c.textAlign='left';c.fillText(String(d.getUTCMonth()+1).padStart(2,'0')+'/'+d.getUTCFullYear(),x(idx)+2,h-15);}
   if(months&&months<=3){const len=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();for(const n of [0,5,10,15,20,25,30]){if(n>=len)continue;const i=(m-first)/DAY+n;if(i<offset||i>endIndex)continue;line(x(i),T,x(i),h-B,'#e5e5e5');c.fillStyle='#555';c.textAlign='center';if(n!==0)c.fillText(n,x(i),h-B+15);}}
   d.setUTCMonth(d.getUTCMonth()+monthStep);
  }
  const gradient=c.createLinearGradient(0,T,0,h-B);gradient.addColorStop(0,'rgba(35,101,189,.25)');gradient.addColorStop(1,'rgba(35,101,189,.025)');c.beginPath();c.moveTo(x(offset),h-B);visible.forEach((p,i)=>c.lineTo(x(offset+i),y(p.value)));c.lineTo(x(endIndex),h-B);c.closePath();c.fillStyle=gradient;c.fill();c.strokeStyle='#2365bd';c.lineWidth=2.5;c.beginPath();visible.forEach((p,i)=>{const px=x(offset+i),py=y(p.value);if(i)c.lineTo(px,py);else c.moveTo(px,py);});c.stroke();
  c.save();c.beginPath();c.rect(L,T,pw,ph);c.clip();
  for(const [key,color,dash] of [['median','#64748b',[5,4]],['upper','#b89a36',[2,4]],['lower','#b85c5c',[2,4]]]){
   c.strokeStyle=color;c.lineWidth=1.2;c.setLineDash(dash);c.beginPath();
   for(let i=offset;i<=endIndex;i++){const py=y(thresholds[i][key]);if(i===offset)c.moveTo(x(i),py);else c.lineTo(x(i),py);}c.stroke();
  }c.restore();
  for(const p of extrema){const i=(stamp(p.date)-first)/DAY;if(i<offset||i>endIndex)continue;c.fillStyle=p.type==='peak'?'#eab308':'#dc2626';c.beginPath();c.arc(x(i),y(p.value),months&&months<=12?5:2.5,0,Math.PI*2);c.fill();c.strokeStyle='#ffffff';c.lineWidth=1;c.stroke();}
  for(const e of events){const i=(stamp(e.date)-first)/DAY;if(!Number.isInteger(i)||i<offset||i>endIndex)continue;line(x(i),T,x(i),h-B,'#7851a9');}
  canvas.onclick=ev=>{const rect=canvas.getBoundingClientRect();const px=(ev.clientX-rect.left)*w/rect.width;const i=Math.max(offset,Math.min(endIndex,Math.round(offset+(px-L)/pw*span)));const p=series[i];const marks=events.filter(e=>e.date===p.date).map(e=>e.description||e.category||'Evento biografico');const phase=i>0?p.value>series[i-1].value?' — fase ascendente':p.value<series[i-1].value?' — fase discendente':' — stabile':'';const mark=extrema.find(e=>e.date===p.date);detail.textContent=it(p.date)+' — indice '+num(p.value)+(mark?(mark.type==='peak'?' — Picco favorevole relativo':' — Valle sfavorevole relativa'):'')+phase+' — Soglia superiore '+num(thresholds[i].upper)+' — Soglia inferiore '+num(thresholds[i].lower)+(mark?' — Prominenza '+num(mark.prominence):'')+(marks.length?' — '+marks.join('; '):'');};
 }
 select.value='3';offset=Math.max(0,Math.min(series.length-1,Math.round((stamp(iso(Date.now()))-first)/DAY)));select.onchange=draw;scale.onchange=draw;start.onchange=()=>{const v=start.value.split('/').reverse().join('-');if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(stamp(v))||iso(stamp(v))!==v||stamp(v)<first||stamp(v)>last){start.setCustomValidity('Inserisci una data valida nel formato GG/MM/AAAA, compresa nel periodo calcolato.');start.reportValidity();return;}start.setCustomValidity('');offset=Math.round((stamp(v)-first)/DAY);draw();};range.oninput=()=>{offset=Number(range.value);draw();};prev.onclick=()=>{offset=Math.max(0,offset-(endIndex-offset+1));draw();};next.onclick=()=>{offset=Math.min(series.length-1,endIndex+1);draw();};draw();
 el('p','Filtro sperimentale: mediana e deviazione standard su 365 giorni centrati (finestra ridotta ai bordi della serie). Soglie ±0,5 deviazioni standard; prominenza minima 0,5 deviazioni standard, misurata nella stessa finestra.');
 el('p','Le linee viola indicano gli eventi biografici. Gli indici non rappresentano probabilità scientificamente validate.');return {element:root,extrema,redraw:draw};
}
