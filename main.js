import * as THREE from 'three';
import {CARS} from './data.js';
import {buildWorld,LEN} from './world.js';
import {P,carMesh,lights,drive,reset,traffic} from './car.js';
import {keys,drawMap,navText,menu} from './ui.js';
const $=q=>document.querySelector(q);
const renderer=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance'});
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(65,1,.5,700);
const sky=document.createElement('canvas');sky.width=4;sky.height=256;const g=sky.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);
[[0,'#0d1440'],[.35,'#283470'],[.5,'#6a5578'],[.6,'#232c55']].forEach(s=>gr.addColorStop(...s));g.fillStyle=gr;g.fillRect(0,0,4,256);
scene.background=new THREE.CanvasTexture(sky);scene.background.colorSpace=THREE.SRGBColorSpace;scene.fog=new THREE.Fog(0x333b6a,100,700);
scene.add(new THREE.HemisphereLight(0x8fa4ff,0x3a2c40,1.6));const moon=new THREE.DirectionalLight(0xaab8ff,.7);moon.position.set(1,3,2);scene.add(moon);
buildWorld(scene);
const tr=traffic(scene);
let me,done=false,t=0,prev=performance.now(),fps=60;
const o={cars:CARS,car:0,paused:false,cfg:{res:1.5,far:700,north:false},
 apply(){renderer.setPixelRatio(Math.min(devicePixelRatio,o.cfg.res));renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()},
 pick(i){o.car=i;if(me)scene.remove(me);me=carMesh(CARS[i].color);scene.add(me);
  const spot=new THREE.SpotLight(0xfff0d0,500,90,.5,.6,1.5);spot.position.set(0,1,-2);spot.target.position.set(0,0,-25);me.add(spot,spot.target);
  const beam=new THREE.Mesh(new THREE.ConeGeometry(3,18,16,1,true),new THREE.MeshBasicMaterial({color:0xfff0c0,transparent:true,opacity:.05,depthWrite:false,blending:THREE.AdditiveBlending}));
  beam.rotation.x=Math.PI/2;beam.position.set(0,.7,-11);me.add(beam)},
 restart(){reset();done=false;tr.cars.forEach((c,i)=>c.s=80+i*75)}};
o.pick(0);o.apply();o.restart();menu(o);addEventListener('resize',o.apply);
const look=new THREE.Vector3();
renderer.setAnimationLoop(now=>{
 const dt=Math.min(.05,(now-prev)/1000);prev=now;if(o.paused||!dt)return;t+=dt;fps+=(1/dt-fps)*.02;
 const k={steer:(keys.right?1:0)-(keys.left?1:0),gas:keys.gas&&!done,brake:keys.brake||done,hand:keys.hand};
 if(done){P.vx*=.9;P.vz*=.9;k.brake=false}
 drive(dt,k,CARS[o.car]);tr.update(dt,t);
 me.position.set(P.x,0,P.z);me.rotation.y=-P.h;
 me.userData.body.rotation.z=P.steer*Math.min(1,P.speed/30)*.06;
 lights(me,keys.brake,Math.abs(P.steer)>.5?Math.sign(P.steer):0,t);
 const v=Math.abs(P.speed),shake=v*.0006+(P.slip||0)*.008,fx=Math.sin(P.h),fz=-Math.cos(P.h);
 cam.position.lerp(look.set(P.x-fx*9,3.6,P.z-fz*9),1-Math.exp(-12*dt));
 cam.position.y=3.6+(Math.random()-.5)*shake;
 cam.lookAt(P.x+fx*10,1,P.z+fz*10);
 cam.fov=65+Math.min(22,v*.35);
 const far=fps<40?o.cfg.far*.65:o.cfg.far;cam.far+=(far-cam.far)*.05;scene.fog.far=cam.far;cam.updateProjectionMatrix();
 if(P.s>LEN-90&&P.lat>10)done=true;
 $('#nav').innerHTML=done?'Aangekomen. Rit voltooid.<br><small>Herstart via Menu, Garage</small>':navText();
 $('#spd').textContent=Math.round(v*3.6)+' km/u';
 drawMap($('#mini'),.9,P.x,P.z,o.cfg.north?0:-P.h);
 renderer.render(scene,cam);
});
