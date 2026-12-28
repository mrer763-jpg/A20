import * as THREE from 'three';
import {POINTS,SIGNS,STUBS,CLOSED,LANDMARKS,HALF} from './data.js';
const curve=new THREE.CatmullRomCurve3(POINTS.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');
export const LEN=curve.getLength(), N=Math.ceil(LEN/2), STEP=LEN/N;
export const S=curve.getSpacedPoints(N).map((p,i)=>{const t=curve.getTangentAt(i/N);return{x:p.x,z:p.z,tx:t.x,tz:t.z,h:Math.atan2(t.x,-t.z)}});
export const abs=s=>s<0?LEN+s:s;
export const at=(s,lat=0)=>{const p=S[Math.max(0,Math.min(N,Math.round(abs(s)/STEP)))];return{x:p.x-p.tz*lat,z:p.z+p.tx*lat,h:p.h}};
const basic=c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide});
export function label(lines,w,h,bg='#0b4ea8',fg='#fff'){
 const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');
 g.fillStyle=bg;g.fillRect(0,0,256,128);g.fillStyle=fg;g.textAlign='center';g.font='bold 28px system-ui';
 lines.forEach((l,i)=>g.fillText(l,128,64+(i-(lines.length-1)/2)*36+10,246));
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,fog:false}));
}
export function buildWorld(scene){
 const put=(m,s,lat,y)=>{const p=at(s,lat);m.position.set(p.x,y,p.z);m.rotation.y=-p.h;scene.add(m);return m};
 const strip=(a,b,y,mat,from=0,to=N,dash=0)=>{const v=[];for(let i=from;i<to;i++){if(dash&&i%6>=dash)continue;
  const q=(j,l)=>{const p=S[j];return[p.x-p.tz*l,y,p.z+p.tx*l]};v.push(...q(i,a),...q(i,b),...q(i+1,a),...q(i+1,a),...q(i,b),...q(i+1,b))}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();scene.add(new THREE.Mesh(g,mat))};
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000),new THREE.MeshLambertMaterial({color:0x1b2a38}));ground.rotation.x=-Math.PI/2;ground.position.set(400,-.1,-1800);scene.add(ground);
 strip(-HALF,HALF,0,new THREE.MeshLambertMaterial({color:0x353b4d,side:2}));
 strip(HALF,22,.01,new THREE.MeshLambertMaterial({color:0x353b4d,side:2}),N-70);
 const white=basic(0xd8dcef);for(const l of[-5.4,5.4])strip(l-.08,l+.08,.03,white);for(const l of[-1.8,1.8])strip(l-.08,l+.08,.03,white,0,N,2);
 // instanced: vangrails, lantaarns, bomen, paaltjes; per blok van 250 m zodat frustum culling werkt
 const inst=(geo,mat,list)=>{const groups={};list.forEach(e=>(groups[Math.floor(e[0]/250)]||=[]).push(e));const o=new THREE.Object3D();
  for(const g of Object.values(groups)){const m=new THREE.InstancedMesh(geo,mat,g.length);g.forEach(([s,l,y],i)=>{const p=at(s,l);o.position.set(p.x,y,p.z);o.rotation.y=-p.h;o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.computeBoundingSphere();scene.add(m)}};
 const rail=[],pole=[],lamp=[],tree=[],refl=[];
 for(let s=0;s<LEN;s+=4){const end=s>LEN-140;rail.push([s,-7,.7]);if(!end)rail.push([s,7,.7]);
  if(s%40==0){pole.push([s,-8.5,4]);lamp.push([s,-7.6,8])}
  if(s%100==0)refl.push([s,6.8,.9]);
  if(s%12==0&&!end)tree.push([s,(s%24?1:-1)*(18+(s*7)%30),3])}
 inst(new THREE.BoxGeometry(.15,.35,4.05),new THREE.MeshLambertMaterial({color:0x8b93a8,emissive:0x20242f}),rail);
 inst(new THREE.CylinderGeometry(.1,.15,8,5),basic(0x4a5066),pole);
 inst(new THREE.SphereGeometry(.45,6,4),basic(0xffd28a),lamp);
 inst(new THREE.BoxGeometry(.15,1,.1),basic(0x6dffb0),refl);
 inst(new THREE.ConeGeometry(2.2,6,6),new THREE.MeshLambertMaterial({color:0x1d4038}),tree);
 for(const g of SIGNS){const s=abs(g.s);
  put(new THREE.Mesh(new THREE.BoxGeometry(15,.3,.3),basic(0x596078)),s,0,6);
  for(const x of[-7.5,7.5])put(new THREE.Mesh(new THREE.BoxGeometry(.3,6,.3),basic(0x596078)),s,x,3);
  put(label(g.t,7,3),s,0,8);
  (g.m||[]).forEach((v,i)=>put(label([v==='x'?'✖':v],1.8,1.1,'#05060a',v==='x'?'#ff2b2b':'#ffd23f'),s-.3,(i-1)*3.6,5.3))}
 const works=(s,lat)=>put(label(['⚠ Werkzaamheden','Afgesloten'],4,2,'#ffc400','#111'),s,lat,1.6);
 for(const t of STUBS){const p=at(t.s,t.side*7),h=p.h+t.side*.5,dx=Math.sin(h),dz=-Math.cos(h);
  const r=new THREE.Mesh(new THREE.PlaneGeometry(7,70),new THREE.MeshLambertMaterial({color:0x353b4d}));r.rotation.set(-Math.PI/2,0,-h);r.position.set(p.x+dx*35,.005,p.z+dz*35);scene.add(r);
  for(const[d,m]of[[18,label(['⚠ Werkzaamheden',t.label+' dicht'],6,3,'#ffc400','#111')],[19,new THREE.Mesh(new THREE.BoxGeometry(7,.6,.3),basic(0xff5a36))]]){m.position.set(p.x+dx*d,d==18?2.4:.6,p.z+dz*d);m.rotation.y=-h;scene.add(m)}}
 const cone=new THREE.ConeGeometry(.3,.9,6),cm=basic(0xff6a1f);
 for(const c of CLOSED){for(let s=c.a;s<c.b;s+=8)put(new THREE.Mesh(cone,cm),s,(c.lane-1)*3.6+1.2,.45);works(c.a,(c.lane-1)*3.6-.3)}
 works(0,0);works(LEN-2,-3);works(LEN-2,2);
 const box=(s,lat,w,h,d,c,y=h/2)=>put(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),basic(c)),s,lat,y);
 for(const l of LANDMARKS){const s=abs(l.s);
  if(l.n==='Airport'){box(s,l.off,20,9,70,0x39456f);box(s+60,l.off,5,28,5,0x55618c);box(s+60,l.off,9,3,9,0x9be7ff,29);put(label(['Rotterdam The Hague','Airport'],22,8),s,l.off+25,14)}
  else if(l.n==='Delft'){for(let i=0;i<30;i++)box(s-200+i*14,l.off-(i*37)%60,10,8+(i*13)%16,10,0x27315c);
   for(const[d,h]of[[0,70],[60,50]]){box(s+d,l.off,9,h,9,0x3a4576);put(new THREE.Mesh(new THREE.ConeGeometry(6,20,6),basic(0x3a4576)),s+d,l.off,h+10)}}
  else{box(s,l.off,9,.6,16,0xdffcff,5);box(s,l.off+8,6,4,12,0x2f8f6b);for(const x of[-3,3])box(s,l.off+x,.5,5,.5,0xaab4cc);put(label(['Tankstation'],6,2,'#0f7a55'),s-12,l.off,6)}}
}
