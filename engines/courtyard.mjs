// One geometry generator for all three backends. Y points up. Dimensions in metres.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {writeFileSync,mkdirSync} from 'node:fs';
mkdirSync('.work',{recursive:true});
const mats=[
  [0xead5bd,0,.72], [0xb74626,0,.63], [0xeeeeea,0,.42], [0xe9edf2,1,.075],
  [0x225c60,0,.36], [0xff9e44,1,.23], [0xcbb59d,0,.54], [0x262423,0,.65]
].map(([hex,metal,rough])=>[...new T.Color(hex).toArray(),metal,rough]);
const objects=[], blocks=[];
function put(shape,m,x,y,z,ry=0,rz=0) {
  const g=shape.index?shape.toNonIndexed():shape;
  g.rotateZ(rz).rotateY(ry).translate(x,y,z);
  const p=g.attributes.position.array,n=g.attributes.normal.array;
  objects.push({m,n:p.length/3});
  blocks.push(Buffer.from(p.buffer), Buffer.from(n.buffer));
}
function box(m,x,y,z,w,h,d,r=0,ry=0) {
  put(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z,ry);
}
function ball(m,x,y,z,r){put(new T.SphereGeometry(r,80,48),m,x,y,z)}
function plinth(m,x,z,h,r,flutes=0){
  const lip=.018;
  put(new T.LatheGeometry([[0,0],[r-lip,0],[r,.016],[r,h-.018],[r-.004,h-.006],[r-.016,h],[0,h]].map(([a,b])=>new T.Vector2(a,b)),96),m,x,0,z);
  for(let k=0;k<flutes;k++){
    const a=2*Math.PI*k/flutes;
    put(new T.CylinderGeometry(.031,.031,h-.034,10,1,true),m,x+Math.cos(a)*r,h/2,z+Math.sin(a)*r);
  }
}
function arch(m,x,z,w,spring,depth,h,rim){
  const a=new T.Shape(),r=w/2;
  a.moveTo(-r,0); a.lineTo(-r,spring);
  a.absarc(0,spring,r,Math.PI,0,true);a.lineTo(r,0);
  a.lineTo(r+rim,0);a.lineTo(r+rim,h);a.lineTo(-r-rim,h);a.lineTo(-r-rim,0);a.closePath();
  put(new T.ExtrudeGeometry(a,{depth,curveSegments:40,bevelThickness:.012,bevelSize:.012,bevelSegments:3}),m,x,0,z);
}
// Stucco arcade. A long open clerestory throws slanting light through the west side.
box(6,0,-.12,0,19,.24,22);
box(0,0,4.62,.3,8,.24,9);
box(1,-3.65,2.25,-1.95,.3,4.5,2.6);
box(1,-3.65,2.25,5,.3,4.5,2);
box(1,-3.65,.24,2.25,.3,.48,3.0);
box(1,-3.65,4.4,1.55,.3,.44,4.4);
box(1,-3.65,2.3,2.77,.24,3.65,.13);
box(1,-3.65,3.26,1.55,.24,.12,4.4);
box(0,3.65,2.25,.3,.3,4.5,9);
arch(0,1.48,-2.63,2.28,1.92,.54,4.55,2);
box(1,-2.53,2.3,-2.23,3.35,4.6,.58,.02);
box(1,-2.7,2.3,-1.6,.8,4.6,.8,.03);
box(0,0,2.6,-6.2,12,5.2,.3);
box(4,3.3,2.5,-4.1,.3,5,3.4);
for(let j=0;j<11;j++)box(6,1.6,j*.09,-2.7-j*.31,3.1,.18*(j+1),.33,.008);
// The same still life gives every renderer a diffuse and a reflective test.
plinth(0,-1.23,-.46,1.1,.69,62);
plinth(4,.35,.19,.55,.75);
plinth(6,1.64,-.44,.27,.49);
ball(3,.35,1.18,.19,.63);
ball(1,1.64,.65,-.44,.38);
ball(5,-.92,.246,1.05,.246);
const knot=new T.TorusKnotGeometry(.49,.157,256,32,2,3);
knot.rotateX(.36).rotateY(.18).rotateZ(.38);knot.computeBoundingBox();
put(knot,2,-1.19,1.1-knot.boundingBox.min.y,-.42);
const scene={mats,objects,eye:[.08,1.78,7.3],aim:[0,1.28,0],fov:28,
 sun:[-1,.84,.72],power:[6.7,5.47,4.23],sky:[.55,.68,.92]};
writeFileSync('.work/room.json',JSON.stringify(scene));
writeFileSync('.work/room.bin',Buffer.concat(blocks));
console.log(objects.reduce((n,o)=>n+o.n/3,0),'triangles');
writeFileSync('.work/room.txt',[scene.eye,scene.aim,scene.fov,scene.sun,scene.power,scene.sky,mats.length,...mats,objects.length,...objects.map(o=>[o.m,o.n])].flat().join(' '));
