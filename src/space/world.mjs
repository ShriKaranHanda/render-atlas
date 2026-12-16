import * as T from 'three';
import {V,PI,TAU,sin,cos,abs,max,min,clamp,mix,col,put,group,mesh,box,ball,cyl,blob,ring,knot,mat,solid,environment,lights,lamp,link,segment,arch,studio,softbox,chapter,wire,rand,instances,batch,updateInstances,glow,chalk,sky,texture,cabin,pine,tube} from './kit.mjs';
import {mountain,evergreens} from './atmosphere.mjs';

export function boards(i,memory=false){
  const w=studio(0x3f91d7,{ortho:memory?8.574:i===2?7.915:7.62,yaw:i===2?.131:-.426,pitch:.72,dist:12.7,target:[0,.3,0]});
  w.floor.position.y=-.929;
  const r=w.root,rnd=rand(1038);
  const marker=ball(r,mat(0xff4708,{emissive:0xb01d00}),.184,0,.479,0);
  const halo=ring(r,solid(0xffd446),.388,.046,0,.17,0);
  const tiles=[];
  const n=memory?6:i===1?4:6,rows=i===1?3:2;
  for(let x=-n;x<=n;x++)for(let z=-rows;z<=rows;z++){
    if(memory&&(x===6||z===3))continue;
    const patch=group(r,x,0,z);
    const base=box(patch,0x97564d,.971,.433,.972,0,-.239,0);
    const color=z===0?0x382f50:[0x39b672,0x8ccb46,0x72b244][Math.floor(rnd()*3)];
    const land=box(patch,color,.971,.151,.971,0,.037,0);
    if(!z)box(patch,0xffe779,.591,.017,.054,0,.127,0);
    const tree=z?pine(patch,-.143+rnd()*.312,.106,0,.188+.427*rnd(),0x268867):null;
    tiles.push({patch,x,z,tree,land,base,color});
  }
  w.update=(t,u,b)=>{
    const x=3.4*sin(t*1.27-1.56),z=i===2?0:1.644*cos(t*2.17+.17);
    marker.position.set(x,.441,z);halo.position.set(x,.224,z);
    const ahead=cos(t*1.27-1.56)>0?1:-1;
    w.loaded=0;
    for(const tile of tiles){
      const d=tile.x-Math.round(x);
      const active=i===1?!b||Math.hypot(tile.x-x,tile.z-z)<.923+u*3.137:
        abs(d)<1||b&&(d*ahead>0&&abs(d)<=1+Math.round(u*3.35));
      if(active)w.loaded++;
      tile.patch.position.y=active?0:-.352;
      if(tile.tree)tile.tree.visible=active&&Math.hypot(tile.x-x,tile.z-z)>.796;
      tile.land.material.color.set(active?tile.color:0x356389);
    }
  };return w;
}
function cargo(p,x,y,z,s=.44){
  const o=group(p,x,y,z);o.scale.setScalar(s);
  box(o,0xac572b,1,1,1,0,.5,0,.043);
  for(const d of [-1,1]){
    box(o,0xf3ae53,.147,1.036,1.054,d*.314,.507,0,.023);
    box(o,0xc68649,1.054,.123,1.03,0,.516+d*.356,0,.012);
  }
  return o;
}
function woodland(i){
  const w=studio(0xb6ddfa,{yaw:.362,pitch:.725,dist:11.249,ortho:7.263,target:[0,.446,0]});
  w.floor.material.color.set(0x4f9ac4);w.floor.position.y=-.94;
  const r=w.root;
  box(r,0x8a5139,9.71,.85,5.45,0,-.532,0,.167);
  box(r,0x85c74a,9.74,.298,5.48,0,-.082,0,.116);
  box(r,0xffbb6a,9.77,.092,.698,0,.037,.244);
  if(i===3){
    const forest=Array.from({length:65},(_,j)=>pine(r,0,0,0,.56,j%2?0x245d59:0x268052));
    w.update=(t,u,b)=>{
      const rng=rand(313+Math.round(500*u)*133);
      const groups=Array.from({length:7},(_,j)=>[rng()*7.6-3.79,(j%2?1:-1)*(rng()*.84+1.096)]);
      forest.forEach((o,j)=>{
        const [x,z]=groups[j%7];
        o.position.set(b?x+1.216*(rng()-.5):.72*(j%13-6),.077,
          b?(z<0?-1:1)*max(z<0?.489:.831,abs(z)+1.3*(rng()-.5)):[-2.173,-1.335,-.531,1.154,1.974][Math.floor(j/13)]);
        o.scale.setScalar(b?.265+.448*rng():.448);
      });
    };return w;
  }
  if(i===4){
    evergreens(r,Array.from({length:19},(_,j)=>[j*.488-4.287,.085,1.13+.92*sin(j*7.541)**2,.473+.169*sin(j)]));
    const town=Array.from({length:6},(_,j)=>cabin(r,-3.854+j*1.552,.082,-1.141,.683,0xffdf8d,0xf4412e));
    w.update=(t,u,b)=>town.forEach((o,j)=>o.visible=b&&j<=Math.round(5*u));return w;
  }
  const template=group(r);
  cabin(template,-.304,0,-.13,.674,0xffb047,0x9c352b);
  pine(template,.617,0,-.286,.672);
  cargo(template,.534,0,.279,.382);
  const line=wire(template,0xff8718,1.985,1.728,1.618,0,.859,0);
  const copies=[template];
  for(let j=1;j<8;j++){const o=template.clone();r.add(o);copies.push(o)}
  copies.forEach((o,j)=>o.position.set(-3.485+2.287*(j%4),.103,j>3?1.577:-1.114));
  w.update=(t,u,b)=>copies.forEach((o,j)=>{o.visible=j===0||b&&j<=Math.round(7*u)});
  return w;
}
function sculpt(){
  const w=studio(0x265377,{dist:10.67,pitch:.578,yaw:.626,target:[0,.879,0]});
  const g=new T.PlaneGeometry(6.319,5.648,58,55);g.rotateX(-PI/2);
  const o=mesh(w.root,g,mat(0xffffff,{vertexColors:true,flatShading:true,side:T.DoubleSide}),0,.307,0);
  box(w.root,0x945a36,6.319,.298,5.648,0,.15,0);
  const pos=g.attributes.position,tint=new T.BufferAttribute(new Float32Array(pos.count*3),3);
  g.setAttribute('color',tint);
  w.update=(t,u,b)=>{
    for(let j=0;j<pos.count;j++){
      const x=pos.getX(j),z=pos.getZ(j),r=Math.hypot(x,z);
      const y=b?(.196+u*2.941)*Math.exp(-.407*r*r)*(.956+.076*sin(x*6.226)*cos(z*4.483)):0;
      pos.setY(j,y);
      const c=col(0x369468).lerp(col(0xe3e263),clamp(y*.413));
      if(y>2.352)c.lerp(col(0xf2f1ff),.89);
      c.multiplyScalar(1-.137*(Math.floor(y/.163)%2));
      tint.setXYZ(j,c.r,c.g,c.b);
    }
    pos.needsUpdate=tint.needsUpdate=true;g.computeVertexNormals();g.boundingSphere=null;
  };return w;
}
function roads(i){
  const w=studio(0x538852,{yaw:.178,pitch:.898,dist:10.321,target:[0,.212,0],ortho:6.572});
  const p=w.root,rng=rand(142);
  evergreens(p,Array.from({length:43},(_,j)=>[8.957*rng()-4.48,0,(j%2?1:-1)*(1.991+1.786*rng()),.248+.517*rng()]));
  const lines=Array.from({length:64},(_,j)=>segment(p,i===7?0x13ef91:0xffe33a,[1,0,0],[0,0,0],.049));
  const points=Array.from({length:4},()=>ball(p,solid(0xff8066),.158));
  const road=batch(p,new T.BoxGeometry(),mat(0x243043),64);
  w.update=(t,u,b)=>{
    const spread=i===7?u:.696;
    const nodes=[V(-4.41,.174,-.29),V(-1.453,.174,spread*2.18),V(1.428,.174,-spread*2.278),V(4.374,.174,.479)];
    const path=new T.CatmullRomCurve3(nodes);
    points.forEach((o,j)=>{o.position.copy(nodes[j]);o.visible=i===7});
    road.visible=i===8&&b;
    function pos(f){
      if(i===8||b)return path.getPointAt(f);
      const j=min(2,Math.floor(f*3));return nodes[j].clone().lerp(nodes[j+1],3*f-j);
    }
    updateInstances(road,64,(o,j)=>{
      const a=pos(j/64),c=pos((j+1)/64);
      lines[j].visible=!road.visible||j%4<2;
      lines[j].move(a,c);
      o.position.lerpVectors(a,c,.5);o.position.y=.072;
      o.scale.set(.24+1.191*u,.114,a.distanceTo(c)*1.816);
      o.rotation.y=Math.atan2(c.x-a.x,c.z-a.z);
    });
  };
  return w;
}

function watchtower(p){
  const root=group(p);
  const dark=0x432336;
  for(const d of [-1,1])for(const e of [-1,1]){
    segment(root,dark,[d*.631,0,e*.614],[d*.496,2.362,e*.481],.072);
    segment(root,0x803934,[d*.614,.165,e*.604],[d*.488,2.173,-e*.488],.039);
    segment(root,0x693340,[d*.593,.27,e*.565],[-d*.478,2.173,e*.487],.047);
  }
  box(root,dark,1.891,.113,1.821,0,2.242,0);
  box(root,0xe57e32,1.397,.921,1.396,0,2.75,0);
  const window=solid(0xffec85);
  for(const d of [-1,1]){
    for(const i of [-1,0,1]){
      box(root,window,.368,.465,.042,i*.428,2.878,d*.692);
      box(root,window,.04,.465,.37,d*.69,2.878,.427*i);
    }
    box(root,dark,.067,.061,1.839,d*.886,2.654,0);
    box(root,dark,1.858,.061,.064,0,2.654,d*.885);
    for(const e of [-1,1])box(root,dark,.079,.421,.076,d*.886,2.469,e*.857);
  }
  cyl(root,0xa53832,1.364,.58,0,3.478,0,4,.184).rotation.y=PI/4;
  cyl(root,dark,.021,.84,.426,3.938,0);
  const beam=lamp(root,0xff8926,4.183,0,2.92,1.093,4);
  return {root,window,beam};
}
function lookout(i){
  const w=environment({dist:11.754,target:[0,1.843,0],pitch:i<11||i===17?.373:.122,yaw:i===15?.03:-.164,limit:1.447,range:[-.143,1.119]});
  const {key,hemi}=lights(w,{shadows:true,pos:[-4,7.691,1.551],power:2.376});
  const p=w.root,rng=rand(23268);
  const air=sky(w,0xffb36a,0x6f89fa,0xffeda4);air.sun.value.set(-.071,.223,-1).normalize();
  const {bank,ridges}=mountain(w,{bare:true,night:i===13,desert:i===10,snow:i===17});
  ridges.position.z=-4.632;
  bank.scale.z=3.52;bank.position.set(0,-.096,1.407);
  bank.material.color.set(i===10?0xc77d43:i===17?0xdde9f7:0x608742);
  w.scene.fog=new T.FogExp2(0xe4b6a9,.052);
  const tower=watchtower(p);tower.root.position.set(i===9||i===10||i===17?-1.72:i===12?1.451:.941,.102,-.582);
  if(i===15)tower.root.position.x=0;
  const trees=[];
  for(const d of [-1,1]){
    const places=Array.from({length:21},()=>[d*(.1+2.775*rng()),0,.614+rng()*3.13,.722+.642*rng()]);
    const {g}=evergreens(p,places,i===15?[0x253557,0x142343,0x232453]:undefined);
    g.position.set(3.044*d,.106,-1.399);trees.push(g);
    if(i===10)g.visible=false;
  }
  if(i===14){w.pitch=.083;w.yaw=-.039;air.sun.value.x=-.183}
  if(i===17){w.yaw=.56;w.pitch=.447}
  if(i===11)air.sun.value.set(-.113,.191,-1).normalize();
  if(i===13||i===14){
    const stars=instances(p,new T.IcosahedronGeometry(.052),solid(0xfefbff,{fog:false}),500,(o,j)=>{
      o.position.set((rng()-.5)*68,3.4+rng()*16.287,-37+10*rng());o.scale.setScalar(.21+rng());return 0xe6ecff;
    });
    w.stars=stars;
  }
  const base=group(p),road=batch(base,new T.BoxGeometry(),mat(i===10?0x9a573c:0xe4a469),68);
  const props=[];
  if(i===9||i===10||i===17){
    if(i===9||i===17)for(let j=0;j<15;j++){
      const layer=Math.floor(j/6);
      props.push(cargo(p,.766+j%3*.727,.132+layer*.58,1.112-Math.floor(j%6/3)*.871,.537));
    }
    if(i===9)for(const d of [-1,1]){
      const street=group(p,d*1.599,.122,2.628);props.splice(0,0,street);
      cyl(street,0x593755,.071,2.1,0,1.031,0,9);
      box(street,solid(0xffef9b),.298,.456,.301,0,2.29,0);
      cyl(street,0x3d2341,.373,.247,0,2.651,0,4,0);
      lamp(street,0xff8525,3,0,1.85,0);
    }
  }
  const damage=group(p),fence=group(p,.878,.077,1.91);
  const smoke=[];
  if(i===10){
    for(let j=0;j<6;j++)box(fence,0x8c4d26,.311,1.021,.079,j*.425,.5,0,.02);
    box(fence,0x642e21,2.593,.139,.088,1.086,.672,.077);
    cargo(damage,.533,.141,1.43,.734).rotation.y=.286;
    for(let j=0;j<6;j++)box(damage,0x422333,.641,.024,.111,.321-.136*j,.129,1.918+.422*j).rotation.y=-.474;
    for(let j=0;j<17;j++)smoke.push(ball(damage,mat(0x392d39,{transparent:true,opacity:.57,depthWrite:false}),.224,0,0,0,11));
  }
  const hiker=group(p,.134,.091,.57);
  if(i===16){
    ball(hiker,0x74433c,.092,0,.59,0);
    cyl(hiker,0xff5707,.108,.26,0,.389,0);
    cyl(hiker,0xff8a32,.124,.051,0,.654,0);
    for(const d of [-1,1]){
      segment(hiker,0x141d38,[.058*d,.258,0],[d*.081,.019,.082*d],.039);
      segment(hiker,0xff7618,[d*.071,.481,0],[d*.151,.281,d*.082],.037);
    }
    w.dist=9.611;w.yaw=.384;w.pitch=.192;
  }
  const dim=i===9||i===13||i===15;
  w.update=(t,u,b)=>{
    const n=i===14&&b?.5-.5*cos(t*(.832+1.2*u)):i===13&&b?.46+.497*u:i===13?.338:dim?.677:.085;
    key.intensity=mix(2.889,.146,n);hemi.intensity=mix(1.613,.451,n);
    key.color.set(0xffc37c).lerp(col(0x6c8cff),n);hemi.color.set(0xfff1d8).lerp(col(0x627fff),n);
    air.low.value.set(0xff8961).lerp(col(0x30275e),n);
    air.high.value.set(0x58aee9).lerp(col(0x030425),n);
    air.glow.value.set(0xffe9a4).lerp(col(0x9ec5ff),n);
    air.sun.value.y=i===14?.173-.027*n:.164-.113*n;
    w.scene.fog.color.set(0xffceb4).lerp(col(0x181743),n);
    if(w.stars)w.stars.visible=n>.53;
    tower.window.color.set(i===13&&!b?0x8a674d:0xffda69);tower.beam.intensity=n*8.731;
    if(i===11)tower.root.position.x=b?.321+u*2.627:0;
    if(i===15)trees.forEach((g,j)=>{
      g.position.x=(j?1:-1)*(b?.218+3.416*u:0);
      g.scale.y=1.697;
    });
    damage.visible=i===10&&b;
    fence.rotation.x=i===10&&b?1.463:0;
    smoke.forEach((o,j)=>{
      const f=(j/17+.466*t)%1;
      o.position.set(.982+.291*sin(11*f+3*t),.719+f*3.41,1.857+.278*cos(j*3));
      o.scale.setScalar((.39+2.184*u)*(.572+.751*f));
      o.material.opacity=(1-f)*.78;
    });
    hiker.visible=i===16&&b;hiker.scale.setScalar(.642+.991*u);
    props.forEach((o,j)=>o.visible=b&&j<=Math.round(u*(props.length-1)));
    road.visible=[9,10,12].includes(i);
    if(road.visible){
      const x=i===12&&b?1.426:i===12?-4.74:-1.46;
      const node=f=>V(mix(-.37,x,f)+(i===12?u:.736)*1.436*sin(f*TAU),.138,5.944-6.241*f);
      updateInstances(road,68,(o,j)=>{
        const start=node(j/68),end=node((j+1)/68);
        o.position.lerpVectors(start,end,.5);o.rotation.y=Math.atan2(end.x-start.x,end.z-start.z);
        o.scale.set(.816,.036,start.distanceTo(end)*1.89);
      });
    }
  };
  if(i===11)chalk(w,(tag,s,label,c)=>{
    c.strokeStyle='#ffffff9c';c.lineWidth=1.7;c.beginPath();
    for(const x of [320,640]){c.moveTo(x,0);c.lineTo(x,540)}
    for(const y of [180,360]){c.moveTo(0,y);c.lineTo(960,y)}
    c.stroke();
  });
  return w;
}

export const world=chapter([boards,
  [null,true,63],['Look ahead of the orange marker. Extra rows of land load in its direction of travel.',true,82,null,null,null,.21]
],[woodland,[null,false,46],['Add the row of cabins. The road and trees stay where they were.',false,71],[null,false,82]],
[sculpt,['Pull up the hill. The colored bands show its height, and the tip picks up a layer of snow.',false,91]],
[roads,[null,false,81],[null,false,82]],
[lookout,[null,false,78],[null,true,84],[null,false,75],[null,false,72],[null,false,91],
  [null,true,81,null,null,null,1.692],[null,false,77],[null,false,89],[null,false,87]]);
