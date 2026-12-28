import * as THREE from 'three';
import {LANES,CLOSED,HALF} from './data.js';
import {S,N,STEP,LEN,at} from './world.js';
export function carMesh(color){
 const g=new THREE.Group(),body=new THREE.Group();g.add(body);
 const add=(w,h,d,x,y,z,m,p=body)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);p.add(b);return b};
 const lam=c=>new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.2}),bas=c=>new THREE.MeshBasicMaterial({color:c});
 add(1.9,.6,4.3,0,.65,0,lam(color));add(1.7,.55,2,0,1.2,.3,lam(0x151b2e));
 for(const x of[-.95,.95])for(const z of[-1.4,1.4])add(.3,.65,.65,x,.33,z,lam(0x08080a),g);
 const tail=bas(0x8a1020),ind=[bas(0x442800),bas(0x442800)];
 for(const x of[-.6,.6]){add(.4,.18,.05,x,.75,-2.17,bas(0xfff4cc));add(.45,.18,.05,x,.75,2.17,tail)}
 [-.95,.95].forEach((x,i)=>{for(const z of[-2.15,2.15])add(.12,.18,.12,x,.75,z,ind[i])});
 g.userData={body,tail,ind};return g;
}
export function lights(m,braking,blink,t){const u=m.userData;u.tail.color.set(braking?0xff2030:0x8a1020);u.ind.forEach((x,i)=>x.color.set(blink===(i?1:-1)&&t%.7<.35?0xffa200:0x442800))}
export const P={x:0,z:0,h:0,vx:0,vz:0,i:0,s:0,lat:0,steer:0,speed:0};
export function reset(){const p=at(20,3.6);Object.assign(P,{x:p.x,z:p.z,h:p.h,vx:0,vz:0,i:Math.round(20/STEP),s:20,lat:3.6,steer:0,speed:0})}
export function drive(dt,k,c){
 P.steer+=(k.steer-P.steer)*Math.min(1,dt*7);
 let f=P.vx*Math.sin(P.h)-P.vz*Math.cos(P.h);
 P.h+=P.steer*c.turn*(k.hand?1.6:1)*Math.max(-1,Math.min(1,f/8))/(1+Math.abs(f)/28)*dt;
 const fx=Math.sin(P.h),fz=-Math.cos(P.h);
 f=P.vx*fx+P.vz*fz;let r=P.vx*-fz+P.vz*fx;
 if(k.gas)f+=c.acc*(1-Math.max(0,f)/c.top)*dt;
 if(k.brake)f=f>.5?f-16*dt:Math.max(-7,f-4*dt);
 f-=f*(k.hand?.5:.03)*dt;r*=Math.exp(-(k.hand?1.3:c.grip)*dt);
 P.vx=fx*f-fz*r;P.vz=fz*f+fx*r;P.x+=P.vx*dt;P.z+=P.vz*dt;P.speed=f;P.slip=Math.abs(r);
 let best=1e9,bi=P.i;for(let j=Math.max(0,P.i-20);j<=Math.min(N,P.i+20);j++){const d=(S[j].x-P.x)**2+(S[j].z-P.z)**2;if(d<best){best=d;bi=j}}
 const q=S[bi];P.i=bi;const along=(P.x-q.x)*q.tx+(P.z-q.z)*q.tz;P.s=bi*STEP+along;P.lat=(P.x-q.x)*-q.tz+(P.z-q.z)*q.tx;
 const max=P.s>LEN-140?20:HALF-.5,min=-(HALF-.5),cl=Math.max(min,Math.min(max,P.lat));
 let ox=-q.tz*(cl-P.lat),oz=q.tx*(cl-P.lat);
 const os=Math.max(2,Math.min(LEN-4,P.s))-P.s;ox+=q.tx*os;oz+=q.tz*os;
 for(const z of CLOSED){const l=LANES[z.lane];if(P.s>z.a&&P.s<z.b&&Math.abs(cl-l)<1.6){const n=l<0?l+1.6:l-1.6;ox+=-q.tz*(n-cl);oz+=q.tx*(n-cl)}}
 if(ox||oz){P.x+=ox;P.z+=oz;P.vx*=1-1.5*dt;P.vz*=1-1.5*dt}
}
const shut=(lane,s)=>CLOSED.find(c=>c.lane===lane&&s>c.a-130&&s<c.b);
export function traffic(scene,n=14){
 const cars=Array.from({length:n},(_,i)=>{const m=carMesh([0x7b879e,0x2e6f62,0x9a4b3c,0xc9c9d4][i%4]);scene.add(m);return{m,s:80+i*75,lane:i%3,lat:LANES[i%3],v:20,v0:22+(i*7)%9,blink:0,a:0}});
 return{cars,update(dt,t){for(const c of cars){
  if(c.s<P.s-150||c.s>P.s+750||c.s>LEN-150){c.s=P.s+(P.s>LEN-600?-140:250+Math.random()*400);c.s=Math.max(0,c.s);c.v=20;c.lane=shut(1,c.s)?2:1+(Math.random()*2|0);c.lat=LANES[c.lane]}
  const lead=(lane)=>{let gap=1e4,v=c.v0;for(const o of[...cars,{s:P.s,lat:P.lat,v:P.speed}]){const d=o.s-c.s;if(o!==c&&d>0&&d<gap&&Math.abs(o.lat-LANES[lane])<2){gap=d;v=o.v}}
   const z=shut(lane,c.s);if(z&&z.a-c.s<gap){gap=Math.max(1,z.a-c.s);v=0}return{gap:Math.max(.5,gap-4.5),v}};
  let L=lead(c.lane);
  if(Math.abs(c.lat-LANES[c.lane])<.2){c.blink=0;if(shut(c.lane,c.s)||L.gap<25)for(const nl of[c.lane+1,c.lane-1]){
    if(nl<0||nl>2||shut(nl,c.s))continue;const free=![...cars,P].some(o=>o!==c&&Math.abs(o.s-c.s)<14&&Math.abs(o.lat-LANES[nl])<2);
    if(free){c.blink=nl>c.lane?1:-1;c.lane=nl;L=lead(nl);break}}}
  const want=2+Math.max(0,c.v*1.4+c.v*(c.v-L.v)/5.5);
  c.a=Math.max(-9,2*(1-(c.v/c.v0)**4-(want/L.gap)**2));c.v=Math.max(0,c.v+c.a*dt);c.s+=c.v*dt;
  c.lat+=Math.max(-1.8*dt,Math.min(1.8*dt,LANES[c.lane]-c.lat));
  const p=at(c.s,c.lat);c.m.position.set(p.x,0,p.z);c.m.rotation.y=-p.h;lights(c.m,c.a<-1.5,c.blink,t);
  if(Math.abs(c.s-P.s)<4.4&&Math.abs(c.lat-P.lat)<1.9){P.vx*=.92;P.vz*=.92;c.v=Math.max(c.v,P.speed+2)}
 }}}
}
