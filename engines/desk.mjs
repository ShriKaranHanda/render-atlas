// The AO comparisons use a single depth buffer with both fine grooves and broad contacts.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {writeFileSync,mkdirSync} from 'node:fs';
const mats=[0xc8ae91,0xe7dbca,0xf1e9d8,0x384751,0x206a67,0xe16d35,0x9f5238,0xe2ad59,0x493428,0x5d8d56,0x356849,0x899899,0xd5c8af,0x273039,0x97b465,0x99734f]
.map(hex=>[...new T.Color(hex).toArray(),0,.55]);
const objects=[],blocks=[];
function put(geometry,m,x,y,z,ry=0,rz=0){
  const g=geometry.index?geometry.toNonIndexed():geometry;
  g.rotateZ(rz).rotateY(ry).translate(x,y,z);
  objects.push([m,g.attributes.position.count]);
  for(const k of ['position','normal'])blocks.push(Buffer.from(g.attributes[k].array.buffer))
}
function box(m,x,y,z,w,h,d,r=0,ry=0,rz=0){
  put(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z,ry,rz);
}
function cyl(m,x,y,z,r,h){put(new T.CylinderGeometry(r,r,h,64),m,x,y,z)}
function pot(m,x,y,z,p){put(new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),96),m,x,y,z)}
box(0,0,-.12,0,12,.24,6);
box(1,0,2,-1.33,12,5,.2);
box(12,0,.037,-1.21,12,.074,.06,.008);
// Books and paper covers.
let base=0;
for(const [x,z,w,d,h,angle,m] of [[-1.1,-.025,1.04,.74,.171,-.06,3],[-1.09,-.03,.946,.71,.134,.045,5],[-1.12,-.025,.853,.652,.115,-.14,4]]){
  box(2,x,base+h/2,z,w-.035,h-.024,d-.03,.008,angle);
  for(const dy of [.007,h-.007])box(m,x,base+dy,z,w,.014,d,.005,angle);
  box(m,x-.48*w*Math.cos(angle),base+h/2,z+.48*w*Math.sin(angle),.046,h,d,.009,angle);
  base+=h
}
for(let j=0;j<5;j++){
  const h=[.69,.84,.73,.91,.865][j],x=-1.63+j*.163;
  box([6,12,7,4,11][j],x,h/2,-.91,.158,h,.53,.009);
  for(const f of [.15,.21,.85])box(j===3?12:2,x,h*f,-.642,.14,.008,.007)
}
// A ceramic mug with a real opening, loop handle and coffee.
pot(2,-.247,0,.12,[[.001,0],[.154,0],[.183,.018],[.202,.047],[.213,.085],[.224,.398],[.222,.413],[.211,.419],[.201,.413],[.199,.403],[.19,.082],[.165,.043],[.001,.041]]);
put(new T.TorusGeometry(.122,.033,20,72),2,-.022,.211,.12);
cyl(8,-.247,.343,.12,.2,.009);
cyl(15,-.247,.335,.12,.201,.01);
// A ribbed terracotta cachepot.
pot(6,-.195,0,-.788,[[.004,0],[.189,0],[.219,.023],[.245,.382],[.24,.414],[.215,.412],[.189,.04],[.002,.03]]);
for(let j=0;j<52;j++){
  const a=Math.PI*j/26;
  put(new T.CylinderGeometry(.015,.015,.37,8),6,-.195+.231*Math.cos(a),.206,-.788-.231*Math.sin(a),a,-.068);
}
cyl(8,-.195,.39,-.788,.214,.01);
for(let j=0;j<24;j++){
  const g=new T.SphereGeometry(1,14,16),p=g.attributes.position,a=j*2.4;
  for(let k=0;k<p.count;k++){
    const t=(p.getY(k)+1)*.5,h=.36+.25*Math.sin(55*j)**2;
    p.setXYZ(k,p.getX(k)*.088,(.8*t-.37*t*t)*h*(j>14?2:1),p.getZ(k)*.042+t*t*(j>14?.215:.45)+.06)
  }
  g.computeVertexNormals();put(g,[10,9,14,10,9][j%5],-.195,.38,-.788,a)
}
// Radio with two controls, speaker slots and four small feet.
for(const x of [.5,1.34])for(const z of [-.82,-.394])box(8,x,.04,z,.118,.08,.125,.018);
box(6,.92,.415,-.6,1.157,.692,.63,.069);
box(12,.92,.417,-.296,1.11,.643,.09,.043);
box(3,.777,.407,-.241,.705,.475,.045,.022);
for(let j=0;j<17;j++)box(2,.449+j*.041,.408,-.21,.023,.502,.05,.011);
for(const y of [.275,.549]){
  for(const [r,m,z,d] of [[.126,8,-.24,.046],[.111,7,-.182,.115],[.09,1,-.119,.012]])
    put(new T.CylinderGeometry(r,r,d,56).rotateX(Math.PI/2),m,1.295,y,z);
  box(8,1.295,y+.057,-.109,.012,.045,.009,.003)
}
for(let j=0;j<4;j++)box(j===0?5:2,.674+j*.103,.78,-.531,.08,.065,.168,.012);
// Keyboard. Gaps reveal the limits of a depth-only representation.
box(11,.324,.038,.801,1.688,.076,.55,.032);
box(3,.324,.079,.801,1.624,.014,.507,.007);
for(let j=0;j<5;j++)for(let k=0;k<16;k++){
  if(j===4&&k>4&&k<10)continue;
  const space=j===4&&k===4;
  const col=j===0&&k===0?5:k===15&&j===2?4:k===0||k===15||j===4&&!space?11:2;
  box(col,-.426+(space?6.5:k)*.1,.113,.601+j*.1,space?.592:.09,.06,.089,.012);
}
// Turned pencil.
for(const [dx,r,len,m] of [[0,.024,.766,7],[.405,.024,.044,12],[-.405,.021,.05,15]])
  put(new T.CylinderGeometry(r,r,len,8),m,-1.138+dx*Math.cos(.19),.024,.535+dx*Math.sin(.19),-.19,Math.PI/2);
put(new T.ConeGeometry(.021,.065,8),8,-1.590,.024,.448,-.19,Math.PI/2);
const eye=[.68,1.67,3.95],aim=[0,.265,-.01],sun=[-1,1.14,.47];
mkdirSync('.work',{recursive:true});
writeFileSync('.work/desk.bin',Buffer.concat(blocks));
writeFileSync('.work/desk.txt',[eye,aim,24,sun,[1,.9,.74],[.5,.54,.59],mats.length,...mats,objects.length,...objects].flat().join(' '));
writeFileSync('.work/desk.json',JSON.stringify({eye,aim,fov:24,sun,power:[1,.9,.74],sky:[.5,.54,.59],mats,objects:objects.map(([m,n])=>({m,n}))}));
