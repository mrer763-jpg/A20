import {STUBS,LANDMARKS,NAV} from './data.js';
import {S,LEN,at,abs} from './world.js';
import {P} from './car.js';
const $=q=>document.querySelector(q);
export const keys={};
for(const b of document.querySelectorAll('[data-k]')){const k=b.dataset.k,set=v=>e=>{e.preventDefault();keys[k]=v;if(v)b.setPointerCapture(e.pointerId)};
 b.onpointerdown=set(true);b.onpointerup=b.onpointercancel=b.onlostpointercapture=set(false)}
const KB={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'gas',ArrowDown:'brake',' ':'hand'};
for(const ev of['keydown','keyup'])addEventListener(ev,e=>{if(KB[e.key])keys[KB[e.key]]=ev==='keydown'});
export function drawMap(cv,scale,cx,cz,rot){
 const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);
 g.translate(cv.width/2,cv.height/2);g.rotate(rot);g.scale(scale,scale);g.translate(-cx,-cz);
 const line=(pts,w,c)=>{g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](p.x,p.z));g.lineWidth=w/scale;g.strokeStyle=c;g.stroke()};
 line(S,11,'#39446e');line(S,5,'#2f9bff');g.textAlign='center';
 const txt=(t,p,c)=>{g.save();g.translate(p.x,p.z);g.rotate(-rot);g.fillStyle=c;g.font=`${14/scale}px system-ui`;g.fillText(t,0,0);g.restore()};
 for(const s of STUBS){const p=at(s.s),h=p.h+s.side*.5,e={x:p.x+Math.sin(h)*120,z:p.z-Math.cos(h)*120};line([p,e],4,'#777');txt('🚧',e,'#fc0')}
 for(const l of LANDMARKS)txt(l.n,at(l.s,l.off),'#fff');txt('Tjalklaan',at(0,30),'#9f9');
 g.translate(P.x,P.z);g.rotate(P.h);g.scale(1/scale,1/scale);g.fillStyle='#fff';g.beginPath();g.moveTo(0,-13);g.lineTo(9,10);g.lineTo(-9,10);g.fill();
}
export function navText(){const n=NAV.find(n=>abs(n[0])>P.s-20),left=Math.max(0,LEN-P.s)*5/1000;
 const d=n?Math.max(0,Math.round((abs(n[0])-P.s)*5/50)*50):0;
 return`${n?(d?`Over ${d} m: `:'Nu: ')+n[1]:'Rij het tankstation in'}<br><small>nog ${left.toFixed(1)} km</small>`}
export function menu(o){
 const m=$('#menu'),body=$('#body'),map=$('#map');let tab='set',sc=.15,cx,cz,last;
 const redraw=()=>drawMap(map,sc,cx,cz,0);
 const btn=(t,on,f)=>{const b=document.createElement('button');b.textContent=t;if(on)b.className='on';b.onclick=()=>{f();show()};body.append(b)};
 const br=t=>{const d=document.createElement('div');d.style.width='100%';d.textContent=t;body.append(d)};
 function show(){body.innerHTML='';map.style.display=tab==='kaart'?'block':'none';const c=o.cfg;
  if(tab==='set'){br('Kwaliteit (resolutie)');[['Laag',1],['Normaal',1.5],['Hoog',2]].forEach(([n,v])=>btn(n,c.res===v,()=>{c.res=v;o.apply()}));
   br('Zichtafstand');[400,700,1100].forEach(v=>btn(v+' m',c.far===v,()=>{c.far=v;o.apply()}));
   br('Minimap');btn('Meedraaien',!c.north,()=>c.north=false);btn('Noord boven',c.north,()=>c.north=true)}
  if(tab==='garage'){o.cars.forEach((k,i)=>btn(`${k.n} (${Math.round(k.top*3.6)} km/u)`,o.car===i,()=>o.pick(i)));br('');btn('Herstart op Tjalklaan',false,()=>{o.restart();close()})}
  if(tab==='kaart'){br('Sleep om te schuiven, knoppen om te zoomen');btn('+',false,()=>sc*=1.5);btn('−',false,()=>sc/=1.5);
   requestAnimationFrame(()=>{map.width=map.clientWidth;map.height=map.clientHeight;redraw()})}}
 const close=()=>{m.style.display='none';o.paused=false};
 $('#menuBtn').onclick=()=>{o.paused=true;for(const k in keys)keys[k]=false;cx=P.x;cz=P.z;m.style.display='flex';show()};
 $('#resume').onclick=close;
 for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{tab=b.dataset.tab;show()};
 map.onpointerdown=e=>{last=e;map.setPointerCapture(e.pointerId)};map.onpointerup=()=>last=null;
 map.onpointermove=e=>{if(!last)return;cx-=(e.clientX-last.clientX)/sc;cz-=(e.clientY-last.clientY)/sc;last=e;redraw()};
}
