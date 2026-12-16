import * as T from 'three';
import {V,PI,TAU,sin,cos,abs,max,min,clamp,mix,col,put,group,mesh,box,ball,cyl,blob,ring,knot,mat,solid,environment,lights,lamp,link,segment,arch,studio,softbox,chapter,wire,rand,instances,batch,updateInstances,glow,chalk,sky,texture,cabin,pine,tube} from './kit.mjs';
import {buggy} from './effects.mjs';

// These clocks match the 4 second Web Audio cues in motion.js.
const pitchAt=n=>{const x=sin(83.2*n+24)*9841.31;return x-Math.floor(x)};
function cans(p){
  const o=group(p);
  const band=mesh(o,new T.TorusGeometry(.912,.109,18,64,PI),mat(0x352758,{metalness:.432,roughness:.24}),0,.99,0);
  band.scale.y=1.185;
  for(const d of [-1,1]){
    cyl(o,0x22233f,.471,.287,.82*d,.742,0).rotation.z=PI/2;
    cyl(o,0x7354d7,.422,.224,1.037*d,.742,0).rotation.z=PI/2;
    cyl(o,0xe3d1fe,.317,.042,1.166*d,.742,0).rotation.z=PI/2;
    box(o,0xcbb5ff,.154,.426,.168,.938*d,1.173,0,.044);
  }
  return o;
}
function speaker(p){
  const o=group(p);
  box(o,0xff9c37,.832,1.184,.641,0,0,0,.109);
  for(const [y,r] of [[-.181,.331],[.328,.141]]){
    cyl(o,0x172032,r,.079,0,y,.32).rotation.x=PI/2;
    cyl(o,0x554379,r*.718,.111,0,y,.362,36,r*.443).rotation.x=PI/2;
    ball(o,0x2a1546,r*.4,0,y,.412);
  }
  return o;
}
function spatial(i){
  const w=studio(i===6?0x096961:0x21154c,{dist:9.71,yaw:.061,pitch:i===1?.366:.721,target:[0,1.052,0]},{power:1.82,fill:1.15});
  const p=w.root;softbox(w,0);w.scene.environmentIntensity=.63;w.floor.scale.set(3,1,3);
  const listener=cans(p),source=speaker(p),emitter=lamp(p,0xff8d26,13,0,1.244,-.526);
  const circle=group(p),field=group(p);
  cyl(p,0x6139ac,1.43,.29,0,.147,0,72);
  ring(p,solid(0x83f4ff),1.388,.021,0,.289,0);
  listener.position.y=.256;
  const waves=[0,1,2,3].map(j=>ring(p,solid(j%2?0xff9a38:0xffde80),1,.021,0,1,0,false));
  for(const d of [-1,1])segment(field,0xb8f7ff,[-1.676*d,.332,-1.676],[1.676*d,.332,1.676],.024);
  field.rotation.y=PI/4;field.visible=i===6;
  ring(circle,solid(0xe89b46),1,.015,0,.08,0);circle.visible=i!==1;
  const a=ball(p,solid(0xffda48),.092);
  w.update=(time,u,b)=>{
    const t=time%4,k=.25+.75*u,turn=i===6?k:1,phase=b?t*TAU/4*turn:0;
    const dist=i===1?3.316*k:i===2?1.854+u:2.794;
    const x=dist*sin(phase),z=i===1?-.974:-dist*cos(phase);
    circle.scale.setScalar(dist);
    const from=V(x,i===1?2.275:1.298,z),to=V(0,1.184,0);
    source.position.copy(from);source.lookAt(to);emitter.position.copy(from);a.position.set(from.x,.176,from.z);
    listener.rotation.y=.115*sin(t*1.24);
    for(let j=0;j<4;j++){
      const f=(t*1.581+j*.25)%1;
      const o=waves[j];o.position.lerpVectors(from,to,f);o.lookAt(to);
      o.scale.setScalar(.16+f*.615);
    }
  };return w;
}
function acoustic(i){
  const w=studio(i===3?0x34969e:0x80578f,{yaw:i===3?.327:-.491,pitch:i===3?.413:.348,dist:10.24,target:[0,1.326,.042]});
  const {root:p}=w;
  const radio=speaker(p);radio.position.set(-2.358,1.283,.104);radio.rotation.y=.973;
  const obstacle=box(p,0xbf623e,.721,2.874,3.45,0,1.437,0,.045);
  const room=group(p,1.46,0,-.19);room.visible=i!==3;
  if(i!==3){
    box(room,0x4d2f68,4.183,3.51,.196,0,1.75,-1.654);
    for(const z of [1.56,.035,-1.35])arch(room,0xffc488,1.893,1.514,.246,.236,0,0,z);
    box(room,0x333a74,3.997,.164,3.22,0,.083,0,.027);
  }
  const head=cans(p);head.scale.setScalar(.641);
  const waves=Array.from({length:8},(_,j)=>ring(p,solid(j%2?0x7af7c5:0xffeb76),1,.046,0,1.128,.043,false));
  const impulse=Array.from({length:12},(_,j)=>box(p,solid(0x53ffc4),.109,1,.124,j*.169+.441,0,1.613));
  w.update=(time,u,b)=>{
    const t=time%4,k=.25+.75*u;
    obstacle.visible=i===3&&b;obstacle.scale.x=.359+1.531*u;obstacle.material.color.set(0x753461);
    if(i===3)head.position.set(2.384,.026,0);
    else if(i===4)head.position.set(b?mix(-1.31,1.583,clamp((t-1.71)*3.119)):-1.31,.21,.542);
    else head.position.set(1.638,.19,.153);
    const echo=b&&(i===5||i===4&&t>=2);
    waves.forEach((o,j)=>{
      const f=(t*1.43+j/8)%1;
      o.position.x=mix(-1.914,2.37,f);
      o.rotation.y=PI/2;
      o.scale.setScalar((.141+.669*f)*(b&&i===3&&f>.462?.932-.774*u:1));
      o.visible=i===3||f<.467||echo&&f<.468+k*.557;
    });
    impulse.forEach((o,j)=>{
      o.visible=echo;
      const h=.073+(1.49+.211*sin(j*6.797))*Math.exp(-(j+(t%1)*4.314)/(.268+5*k));
      o.position.y=h*.5+.013;o.scale.y=h;
    });
  };return w;
}
function sequencer(i){
  const w=studio(i===7?0x135592:0x38245a,{dist:9.581,pitch:.498,yaw:.204,target:[0,.767,0]});
  const p=w.root;
  box(p,0x221638,7.618,.346,2.69,0,.173,0,.164);
  const high=[],low=[],dial=cyl(p,0xffd382,.154,.129,-3.427,.377,.897);
  for(let j=0;j<16;j++){
    const x=(j-7.5)*.428;
    high.push(box(p,0x9863f9,.357,1,.866,x,1,-.448,.05));
    low.push(box(p,0xffb329,.357,1,.624,x,.375,.563,.035));
  }
  const reader=wire(p,0x95ffee,.442,2.931,2.1,0,1.794,0);
  w.update=(time,u,b)=>{
    const t=time%4,k=.25+.75*u,next=Math.floor(t*4);
    reader.position.x=(next-7.5)*.428;
    for(let j=0;j<16;j++){
      const h=i===7?b?300+pitchAt(j)*590*k:350:i===8?[330,392,494,392,440,494,660,494][j%8]:j===4||j===12?821:0;
      const height=.043+h/361;
      const o=high[j];o.scale.y=height;o.position.y=.349+height*.5;
      o.material.color.set(next===j?0xff6eac:j%3?0x7758fe:0x3cdce9);
      const fade=i===9?b&&[4,5,12,13].includes(j)?1-.95*u:1:b&&j>=8?k:0;
      const bass=i===9?1.347*fade:fade*(j%2?1.063:.87);
      low[j].visible=i!==7&&bass>0;low[j].position.y=.36+bass*.5;low[j].scale.y=bass;
    }
    dial.rotation.y=t*PI;
  };return w;
}
function steps(){
  const w=studio(0x609986,{yaw:.251,pitch:.648,dist:10.127,target:[0,.14,0]});
  const p=w.root,rng=rand(3162);
  for(let j=0;j<8;j++)box(p,j%2?0xbd6c3e:0xe19445,.964,.225,2.513,j-3.5,.118,0,.045);
  const stones=instances(p,new T.DodecahedronGeometry(.106),mat(0xffffff,{flatShading:true}),665,(o,j)=>{
    o.position.set(.029+3.919*rng(),.238+.073*rng(),2.382*rng()-1.196);
    o.scale.setScalar(.737+.83*rng());return [0x53425b,0x9b7c77,0xa68c88][j%3];
  });
  const shoes=[-1,1].map(d=>{
    const o=group(p,0,.384,d*.394);
    box(o,d>0?0xf42c22:0x174dc3,.918,.389,.437,.02,.192,0,.152);
    box(o,0xfff5da,.998,.139,.499,.024,.067,0,.043);
    box(o,0x24233f,.421,.091,.245,-.118,.367,0,.039);
    return o;
  });
  w.update=(time,u,b)=>{
    const j=(time%4)*2;
    stones.visible=b;stones.scale.y=.755+.432*u;
    shoes.forEach((o,k)=>{
      const phase=(j+2-k)%2,hop=clamp(phase-1);
      o.position.x=Math.floor(j-phase)+2*hop-3.47;
      o.position.y=(b&&o.position.x>0?.316+.132*u:.245)+.547*sin(hop*PI);
      o.rotation.z=sin(hop*TAU)*.28;
    });
  };return w;
}
function traffic(){
  const w=studio(0x7ac8b3,{pitch:.474,yaw:-.132,dist:11.92,target:[0,.742,0]});
  const p=w.root,car=buggy(p,0x3d87ec);
  car.root.scale.setScalar(.733);
  box(p,0x383155,21,.125,3.298,0,.07,-.84);
  for(let j=0;j<15;j++)box(p,0xffffff,.756,.02,.084,(j-7)*1.424,.141,.208);
  const listener=cans(p);listener.position.z=1.831;listener.scale.setScalar(.658);
  const rings=Array.from({length:14},()=>ring(p,solid(0xffde6a),1,.013,0,.15,-.833));
  w.update=(time,u,b)=>{
    const f=time%4,k=.25+.75*u,x=2.781*(f-2);
    car.root.position.set(x,.148,-.88);car.wheels.forEach(o=>o.rotation.z=-f*6.521);
    rings.forEach((o,j)=>{
      const r=(j+f*3.6)%14;
      o.position.x=x-(b?r*k*.164:0);o.scale.setScalar(.302*r+.06);
    });
  };return w;
}
function woods(){
  const w=studio(0x65ae83,{dist:10.3,pitch:.239,yaw:-.37,target:[0,1.441,0]});
  sky(w,0xffdb9f,0x6682ec,0xffe9bf);
  const p=w.root;
  for(let j=0;j<12;j++)pine(p,8*sin(3.871*j),0,-4+1.47*cos(j),1.41+.721*cos(2.16*j),0x217e73);
  const flock=Array.from({length:3},(_,j)=>{
    const bird=group(p);
    ball(bird,j?0xffba17:0xff5814,.31).scale.z=1.34;
    for(const d of [-1,1])ball(bird,0x202036,.054,.149*d,.127,.303);
    cyl(bird,0xf97c18,.127,.267,0,.034,.465,6,0).rotation.x=PI/2;
    const wings=[-1,1].map(d=>{
      const joint=group(bird,.181*d,0,0);
      ball(joint,0x17658d,.212,.323*d,0,0).scale.set(1.845,.31,1);return joint;
    });
    const call=ring(bird,solid(0xffd856),.464,.023,0,0,.371,false);
    return {bird,wings,call};
  });
  w.update=(time,u,b)=>{
    flock.forEach(({bird,wings,call},j)=>{
      bird.visible=b;bird.position.set((j-1)*2.437+sin(time+j),1.849+.517*cos(time*2.137+j*4),.744*sin(j+time));
      wings.forEach((o,k)=>o.rotation.z=(k?1:-1)*.864*cos(time*9.614+j*2));
      call.scale.setScalar(.247+u*(.741+2.331*((time*2)%1)));
    });
    w.yaw=-.181+.157*cos(.708*time);
  };return w;
}

const cues=[
  null,'Play A, then B on headphones. Listen as the speaker circles the ear cups.',null,
  'Play B. The headphones move inside the hall halfway through. The last two chimes ring longer.',null,
  'Turn up the rotation. The speaker travels around the two crossing axes while the sound turns with it.',
  null,null,null,null,'Follow the car as it passes the headphones. Both examples change volume. In B the pitch also drops.',
  'Play A, then B. Listen for chirps over the wind. Each gold ring marks a bird call.'
];
const times=[1.03,1.32,1.16,2.13,2.15,1.37,2.01,2.44,1.07,2.56,2.21,1.29];
const audioRows=times.map((at,j)=>[cues[j],true,79,null,null,null,at]);
export const sound=chapter([spatial,...audioRows.slice(0,2)],[acoustic,...audioRows.slice(2,5)],
  [spatial,audioRows[5]],[sequencer,...audioRows.slice(6,9)],[steps,audioRows[9]],[traffic,audioRows[10]],[woods,audioRows[11]]);
