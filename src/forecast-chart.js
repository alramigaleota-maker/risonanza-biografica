// Protocollo di Risonanza Biografica — Giuseppe Galeota
// Grafico riutilizzabile per serie giornaliere {date,value}.
const DAY=86400000;
const stamp=s=>Date.parse(s+'T00:00:00Z');
const iso=t=>new Date(t).toISOString().slice(0,10);
export function findExtrema(series){
 const out=[];
 for(let i=1;i<series.length-1;){
  let j=i;while(j+1<series.length&&series[j+1].value===series[i].value)j++;
  if(j<series.length-1){const a=series[i-1].value,b=series[i].value,c=series[j+1].value;
   if(b>a&&b>c||b<a&&b<c)out.push({...series[Math.floor((i+j)/2)],type:b>a?'peak':'valley',start:series[i].date,end:series[j].date});}
  i=j+1;
 }return out;
}
export function renderForecastChart(series,container,{title='Indice ciclico natale (ICPN)',events=[]}={}){
 if(!Array.isArray(series)||!series.length||series.some((p,i)=>!/^\d{4}-\d{2}-\d{2}$/.test(p.date)||!Number.isFinite(stamp(p.date))||iso(stamp(p.date))!==p.date||!Number.isFinite(p.value)||p.value<0||p.value>180||(i&&stamp(p.date)-stamp(series[i-1].date)!==DAY)))throw new Error('Serie giornaliera non valida');
 const root=document.createElement('section');root.style.cssText='margin:24px 0;color:#173c70;background:white;padding:12px;border:1px solid #ddd;border-radius:10px';container.append(root);
 const el=(tag,text,parent=root)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e;};
 el('h2',title);el('p','Curva blu: indice astrologico. Giallo: massimo locale. Rosso: minimo locale.');
 const controls=el('div','');controls.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center';
 const select=el('select','',controls);for(const [v,t] of [[1,'1 mese'],[3,'3 mesi'],[6,'6 mesi'],[12,'1 anno'],[36,'3 anni'],[60,'5 anni'],[120,'10 anni'],[0,'Intera serie']]){const o=el('option',t,select);o.value=v;}
 const start=el('input','',controls);start.type='date';start.min=series[0].date;start.max=series.at(-1).date;
 const prev=el('button','◀',controls),next=el('button','▶',controls);prev.type=next.type='button';prev.setAttribute('aria-label','Periodo precedente');next.setAttribute('aria-label','Periodo successivo');
 const range=el('input','');range.type='range';range.min=0;range.max=series.length-1;range.style.width='100%';range.setAttribute('aria-label','Scorri nel tempo');
 const scroll=el('div','');scroll.style.overflowX='auto';const canvas=el('canvas','',scroll);canvas.setAttribute('aria-label','Grafico temporale indice astrologico');canvas.setAttribute('role','img');
 const detail=el('p','Seleziona un punto del grafico per leggere data e valore.');detail.setAttribute('aria-live','polite');
 const extrema=findExtrema(series);const first=stamp(series[0].date),last=stamp(series.at(-1).date);let offset=0,endIndex=0,visible=[];
 function addMonths(t,n){const d=new Date(t),day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n);const max=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,max));return +d;}
 function draw(){
  const months=Number(select.value);offset=Math.max(0,Math.min(series.length-1,offset));if(!months)offset=0;
  const a=first+offset*DAY,b=months?Math.min(last,addMonths(a,months)-DAY):last;endIndex=Math.max(offset,Math.round((b-first)/DAY));visible=series.slice(offset,endIndex+1);start.value=iso(a);range.value=offset;range.disabled=start.disabled=!months;prev.disabled=!months||offset===0;next.disabled=!months||endIndex===series.length-1;
  const w=Math.max(640,scroll.clientWidth||640,months&&months<=12?months*150:0),h=340,L=48,R=18,T=18,B=55,span=Math.max(1,endIndex-offset),pw=w-L-R,ph=h-T-B;
  const ratio=Math.min(2,window.devicePixelRatio||1);canvas.width=w*ratio;canvas.height=h*ratio;canvas.style.width=w+'px';canvas.style.height=h+'px';const c=canvas.getContext('2d');c.scale(ratio,ratio);c.fillStyle='#fff';c.fillRect(0,0,w,h);c.font='11px sans-serif';
  const x=i=>L+(i-offset)/span*pw,y=v=>T+(180-v)/180*ph;
  function line(x1,y1,x2,y2,color){c.strokeStyle=color;c.lineWidth=1;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
  for(let v=0;v<=180;v+=30){line(L,y(v),w-R,y(v),'#ddd');c.fillStyle='#333';c.textAlign='right';c.fillText(v,L-6,y(v)+4);}
  const monthStep=months&&months<=12?1:Math.max(1,Math.ceil((endIndex-offset)/365));let d=new Date(a);d.setUTCDate(1);
  while(+d<=b){const m=+d,idx=(m-first)/DAY;if(idx>=offset){line(x(idx),T,x(idx),h-B,'#aaa');c.fillStyle='#333';c.textAlign='left';c.fillText(d.toISOString().slice(0,7),x(idx)+2,h-15);}
   if(months&&months<=3){const len=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();for(const n of [0,5,10,15,20,25,30]){if(n>=len)continue;const i=(m-first)/DAY+n;if(i<offset||i>endIndex)continue;line(x(i),T,x(i),h-B,'#e5e5e5');c.fillStyle='#555';c.textAlign='center';c.fillText(n,x(i),h-B+15);}}
   d.setUTCMonth(d.getUTCMonth()+monthStep);
  }
  c.strokeStyle='#2365bd';c.lineWidth=1.6;c.beginPath();visible.forEach((p,i)=>{const px=x(offset+i),py=y(p.value);if(i)c.lineTo(px,py);else c.moveTo(px,py);});c.stroke();
  for(const p of extrema){const i=(stamp(p.date)-first)/DAY;if(i<offset||i>endIndex)continue;c.fillStyle=p.type==='peak'?'#eab308':'#dc2626';c.beginPath();c.arc(x(i),y(p.value),months&&months<=12?3.5:2,0,Math.PI*2);c.fill();}
  for(const e of events){const i=(stamp(e.date)-first)/DAY;if(!Number.isInteger(i)||i<offset||i>endIndex)continue;line(x(i),T,x(i),h-B,'#7851a9');}
  canvas.onclick=ev=>{const rect=canvas.getBoundingClientRect();const px=(ev.clientX-rect.left)*w/rect.width;const i=Math.max(offset,Math.min(endIndex,Math.round(offset+(px-L)/pw*span)));const p=series[i];const marks=events.filter(e=>e.date===p.date).map(e=>e.description||e.category||'Evento biografico');const phase=i>0?p.value>series[i-1].value?' — fase ascendente':p.value<series[i-1].value?' — fase discendente':' — stabile':'';detail.textContent=p.date+' — indice '+p.value.toFixed(2)+phase+(marks.length?' — '+marks.join('; '):'');};
 }
 select.value='3';offset=Math.max(0,Math.min(series.length-1,Math.round((stamp(iso(Date.now()))-first)/DAY)));select.onchange=draw;start.onchange=()=>{if(start.value){offset=Math.round((stamp(start.value)-first)/DAY);draw();}};range.oninput=()=>{offset=Number(range.value);draw();};prev.onclick=()=>{offset=Math.max(0,offset-(endIndex-offset+1));draw();};next.onclick=()=>{offset=Math.min(series.length-1,endIndex+1);draw();};draw();
 el('p','Le linee viola indicano gli eventi biografici. Gli indici non rappresentano probabilità scientificamente validate.');return {element:root,extrema,redraw:draw};
}
