import * as T from 'three';
import {V,PI,TAU,sin,cos,abs,max,min,clamp,mix,col,put,group,mesh,box,ball,cyl,blob,ring,knot,mat,solid,environment,lights,lamp,link,segment,arch,studio,softbox,chapter,wire,rand,instances,batch,updateInstances,glow,chalk,sky,texture,cabin,pine,tube} from './kit.mjs';
import {cloth} from './weather.mjs';

const ink=0x182344,porcelain=0xf3f0ed,lemon=0xffca21;
const smooth=x=>clamp(x)*clamp(x)*(3-2*clamp(x));

// A two-link chain. The midpoint stays on the elbow circle and bends toward
// a pole vector. The same solver fits a foot to the floor or a hand to a grip.
function chain(p,length,shell,pole,leg=false){
  const joint=ball(p,ink,.129),tip=group(p);
  const upper=segment(p,porcelain,[0,0,0],[1,0,0],leg?.134:.11);
  const lower=segment(p,shell,[0,0,0],[1,0,0],leg?.153:.12);
  if(leg){
    box(tip,shell,.39,.327,.647,0,.027,.082,.125);
    box(tip,ink,.403,.093,.632,0,-.106,.083,.039);
  }else{
    ball(tip,ink,.178);ball(tip,porcelain,.098,.029,.064,.123);
  }
  const start=ball(p,ink,.137);
  const guides=group(p),gold=solid(lemon,{depthTest:false,depthWrite:false});
  const bones=[0,1].map(()=>segment(guides,gold,[0,0,0],[1,0,0],.032));
  const dots=[0,1,2].map(()=>ball(guides,gold,.069,0,0,0,12));
  guides.children.forEach(o=>{o.renderOrder=4;o.castShadow=false});
  return (a,b,show=false)=>{
    const dir=b.clone().sub(a),d=Math.min(length*2-.001,dir.length());
    dir.normalize();const end=dir.clone().multiplyScalar(d).add(a);
    const bend=pole.clone().addScaledVector(dir,-dir.dot(pole)).normalize();
    const elbow=a.clone().lerp(end,.5).addScaledVector(bend,Math.sqrt(length*length-d*d*.25));
    start.position.copy(a);tip.position.copy(end);joint.position.copy(elbow);
    upper.move(a,elbow);lower.move(elbow,end);
    guides.visible=show;
    if(show){
      bones[0].move(a,elbow);bones[1].move(elbow,end);
      [a,elbow,end].forEach((v,i)=>dots[i].position.copy(v));
    }
    return end;
  };
}
export function bot(parent,color=0x176cf2,tall=1){
  const p=group(parent),suit=mat(color,{roughness:.29}),chest=group(p);
  box(chest,suit,.907,.86,.61,0,.428,0,.211);
  box(chest,porcelain,.524,.31,.122,0,.467,.285,.054);
  for(const d of [-1,0,1])box(chest,d?ink:0xff7437,.059,.179,.059,d*.108,.463,.335,.028);
  box(chest,ink,.662,.518,.336,0,.41,-.359,.083);
  const helmet=group(chest,0,1.354,0);
  box(helmet,porcelain,1.34,1.026,.973,0,0,0,.32);
  box(helmet,mat(0x0a1736,{roughness:.17,metalness:.42}),1.109,.638,.329,0,.006,.359,.154);
  const feet=[],hands=[],eyes=[];
  for(const d of [-1,1]){
    feet.push(chain(p,.572*tall,suit,V(0,0,1),true));
    hands.push(chain(p,.553,suit,V(d*.71,-1,-.88)));
    cyl(helmet,suit,.227,.149,d*.668,0,.036,32).rotation.z=PI/2;
    const eye=ball(helmet,solid(0x69fff8),.079,.229*d,.04,.526);
    eyes.push(eye);
  }
  const antenna=[0,1,2,3,4].map(()=>segment(helmet,ink,[0,0,0],[1,0,0],.024));
  const light=ball(helmet,solid(0xff6855),.103);
  p.pose=({phase=0,stride=0,hips=0,bones=false,step=[0,0],lean=0,grip=null,sway=0,lag=0,fold=0}={})=>{
    const h=.156+(1.015-.085*stride*abs(cos(phase)))*tall+hips-.41*fold;
    chest.position.set(sway,h,0);chest.rotation.z=-lean;
    helmet.rotation.set(-.065+.049*sin(phase),-.13*sin(phase),lean*.35);
    eyes.forEach(o=>o.scale.set(1,.31+1.38*(1-Math.pow(max(0,cos(phase*.86+.33)),68)),.462));
    for(const [index,d] of [-1,1].entries()){
      const side=cos(phase)*d*stride;
      feet[index](V(.256*d+sway*.57,h,0),V(d*(.284+.203*fold),.153+step[index]+.353*max(0,sin(phase)*d)*stride,.475*side*tall+.71*fold),bones);
      const at=V(.5*d,.659,0).applyEuler(chest.rotation).add(chest.position);
      const target=d===1&&grip?grip:at.clone().add(V(d*(.226+.43*fold),-.913+.323*abs(side)+.97*fold,-.74*side+.116+.48*fold));
      hands[index](at,target,bones);
    }
    let old=V(.291,.442,0);
    for(let j=0;j<5;j++){
      const f=(j+1)/5,a=V(.291+lag*f*f,.442+.485*f-.23*lag*lag*f,.026);
      antenna[j].move(old,a);old=a;
    }
    light.position.copy(old);
    return p;
  };
  return p.pose({});
}

function action(i){
  const bg=[0x93c2ed,0x8490db,0x86c8bb,0xf2ae77,0x9984c6][i%5];
  const w=studio(bg,{dist:8.44,pitch:.213,yaw:.43,target:[0,1.617,0]});
  const r=w.root,bot1=bot(r,[0x982751,0x1869cd,0xcb4022,0x5435b5,0x0c7265][i%5]);
  const marker=ring(r,solid(lemon),.342,.049,0,0,0,false);
  const goal=ring(r,solid(lemon),.585,.041,0,.024,0);
  const root=ring(r,solid(0x44ff9b),.438,.044,0,.031,0);
  const steps=[-1,1].map(d=>box(r,d<0?0xdf7f26:0x25296b,.646,1,1.45,.376*d,0,0,.038));
  const prop=i===24?bot(r,0xd05732,1.58):null;
  const options=i===6||i===8?[0,1,2].map(j=>bot(r,[0x343689,0x108478,0xf16e31][j])):null;
  const chooser=ring(r,solid(lemon),.547,.058,0,.043,0);
  const bars=options?.map(()=>box(r,lemon,.186,1,.184,0,0,0,.045));
  if(i===6||i===8){
    w.yaw=.09;w.dist=10.06;
    options.forEach((o,j)=>{o.position.set(.051+1.64*j,.022,-.21);o.scale.setScalar(.56)});
  }
  if([2,3,4,13].includes(i)){w.yaw=.165;w.target.x=.357}
  if(i===1||i===5||i===12||i===24)w.yaw=.705;
  if(i===5||i===12){w.yaw=-.55;w.pitch=.28}
  if(i===10||i===11){w.yaw=.07;w.dist=10.28;w.pitch=.31}
  if(i===14||i===15){w.yaw=.66;w.pitch=.36;w.target.set(.34,1.33,0)}
  if(i===23){w.dist=6.74;w.target.set(.16,2.25,0)}
  if(prop){w.dist=9.659;w.yaw=.43;w.target.y=1.86;prop.position.x=1.393}
  const strideWeight=(j,u)=>max(0,1-abs(j-2*u));
  const poseTime=t=>t%3;
  w.update=(t,u,b)=>{
    const a=poseTime(t),phase=t*5.761+.273;
    const opts={phase,stride:.224+.788*u};
    marker.visible=[2,3,4].includes(i)&&(b||i!==2);
    goal.visible=root.visible=i===10||i===11;
    steps.forEach((s,j)=>s.visible=i===12||i===5&&j===1);
    chooser.visible=!!options&&i===6&&b;
    bot1.position.set(0,0,0);bot1.rotation.set(0,0,0);
    if(i===1)opts.bones=b;
    if(i===2||i===3||i===4){
      if(i!==2)opts.stride=0;
      const grip=V(i===4?1.345+.735*u:i===2?.747+.786*u:1.346,
        i===3?1.261+1.228*u+.084*sin(phase):1.805+.118*cos(phase),.145);
      marker.position.copy(grip);marker.position.z=.277;
      if(b||i===4)opts.grip=grip;
      if(i===4&&b){opts.lean=.143+.423*u;opts.sway=.294*u}
    }
    if(i===5||i===12){
      opts.stride=0;
      const levels=i===5?[0,.047+.706*u]:[.44+.418*u*sin(3.1*t),.44-.418*u*sin(3.1*t)];
      steps.forEach((s,j)=>s.position.y=levels[j]-.5);
      if(b){opts.step=levels;opts.hips=i===12?.37-.43*u*abs(sin(3.1*t)):.072*u}
    }
    if(options){
      bot1.position.x=-2.45;
      opts.stride=i===8&&b?u:Math.round(2*u)/2;
      opts.phase=phase*(1+opts.stride*.34);
      options.forEach((o,j)=>{
        o.pose({phase:phase*(1+j*.17),stride:j*.5});
        const height=.027+strideWeight(j,u)*1.39;
        bars[j].visible=i===8&&b;
        bars[j].scale.y=height;bars[j].position.set(o.position.x+.66,height*.5,.21);
      });
      chooser.position.x=options[Math.round(2*u)].position.x;
    }
    if(i===7)opts.stride*=b?smooth(a/1.246):+(a>.354);
    if(i===9){
      const run=a>1&&a<2;
      const jump=a>2?(a-2)*PI:0;
      opts.stride=b&&run?.842:0;
      bot1.position.y=b?sin(jump)*(.36+.85*u):0;
      if(b&&jump)opts.grip=V(.83,2.639,.05);
      w.dist=10.41;w.target.y=1.936;
    }
    if(i===10||i===11){
      const target=i===10?2.639:1.044+2.094*u;
      goal.position.x=target;
      const f=i===11?smooth(a/2.48):clamp(a/2.48);
      const x=mix(-2.56,b?target:i===10?-2.56:1.913,f);
      bot1.position.x=root.position.x=x;bot1.rotation.y=1.126;
      if(a>2.5)opts.stride=0;
    }
    if(i===13&&b)opts.grip=V(1.08+.244*sin(phase*1.823),1.91+.831*u,.124);
    if(i===14||i===15){
      opts.stride=0;
      const fall=smooth((a-.37)/.73),recovery=i===15&&b?smooth((a-1.28)/.832):0;
      const h=fall*(1-recovery);
      bot1.rotation.z=-h*(1.095+.341*u);bot1.position.x=-.73*h;
      bot1.position.y=.44*h;opts.fold=(i===15||b)?h*(.29+.71*u):0;
      if(i===15&&b)opts.sway=.33*sin(phase)*u*(.27+h);
    }
    if(i===23){
      const amount=.153+.49*u;
      opts.stride=0;opts.sway=amount*sin(phase*.81);
      opts.lean=.32*opts.sway;
      opts.lag=b?-.89*amount*cos(phase*.81-.27):0;
    }
    if(prop){bot1.position.x=-1.287;prop.pose({phase,stride:b?opts.stride:0})}
    bot1.pose(opts);
  };
  if(i===9)chalk(w,(tag,{on,time})=>tag(!on||time%3<1?'Idle':time%3<2?'Run':'Jump',71,53,'#a3ffc5'));
  return w;
}

// Locks and strands share a set of guide curves. The visible strands are
// tapered, jointed cylinders, so the silhouette also works in profile.
function hair(p,i){
  const locks=11,steps=15,strands=14;
  const m=batch(p,new T.CylinderGeometry(.94,1.03,1,6),mat(0xffffff,{roughness:.418}),locks*steps*strands);
  const up=V(0,1,0),u0=V(),u1=V();
  function curl(v,t,index,angle,bend,spread){
    const f=t*1.864,radius=.22+1.273*sin(f);
    const a=angle+sin(t*2.2)*.45*bend+spread*sin(t*4.47+index*.8);
    v.set(sin(a)*radius+.23*bend*sin(t*6.78),1.467*cos(f)-.44*t*t,cos(a)*radius+.11*cos(t*4.33+angle));
    v.y+=.083*cos(index)*t;
    return v;
  }
  return (u,b)=>{
    const thin=i===18?b:!b,count=thin&&i===18?strands:1,spread=i===18?.015+.22*u:.02;
    updateInstances(m,locks*steps*count,(o,j)=>{
      const k=j%steps,lock=Math.floor(j/(steps*count)),index=Math.floor(j/steps)%count;
      const angle=1.02+(TAU-2.04)*lock/(locks-1),bend=i===17?u*2-.6:.72;
      curl(u0,k/steps,index,angle,bend,spread);curl(u1,(k+1)/steps,index,angle,bend,spread);
      const thick=thin?i===18?.017:.038:.248;
      const d=thick*(1-.8*Math.pow(k/steps,4));
      o.position.lerpVectors(u0,u1,.5);o.scale.set(d,u1.distanceTo(u0)+d*.38,d);
      o.quaternion.setFromUnitVectors(up,u1.sub(u0).normalize());
      return thin&&i===17?0xffc21a:[0x49173d,0x8f3552,0xde6c45,0x631453,0x943622][(index+lock)%5];
    });
  };
}
function portrait(i){
  const w=studio(i===21?0x407275:0x8375ca,{yaw:i<=18?2.26:.14,pitch:i<=18?.58:.084,dist:i===21?1.618:6.569,target:[0,1.767,0]},{power:2.86,fill:i===22?.31:1.12});
  w.floor.visible=false;const p=group(w.root,0,1.817,0);
  const skin=mat(i<=18?0xffdbad:0xe68969,{roughness:.746});
  ball(p,skin,1.192).scale.y=1.078;
  ball(p,0x233666,.934,0,-1.81,0).scale.set(1.599,1.121,1);
  cyl(p,skin,.573,1.28,0,-1.21,0);
  const brows=[],eyes=[],cheeks=[],markers=[];
  let iris;
  for(const d of [-1,1]){
    ball(p,skin,.253,1.131*d,-.062,-.046).scale.y=1.28;
    const eye=group(p,d*.454,.11,1.047);
    eye.rotation.y=.252*d;
    ball(eye,0xfff8ef,.26).scale.set(1.02,1.02,.632);
    const pupil=group(eye,0,.002,.151);
    const color=mat(0x1b8c8a,{roughness:.39});
    const colored=ball(pupil,color,.165);colored.scale.z=.356;
    const arcs=instances(pupil,new T.BoxGeometry(.008,.061,.008),mat(0xffffff),52,(o,k)=>{
      const a=k*TAU/52;
      o.position.set(.114*cos(a),.114*sin(a),.044);o.rotation.z=a+PI/2;return k%2?0x71c593:0x0f5679;
    });
    ball(pupil,0x0e0822,.082,0,0,.057).scale.z=.55;
    const gleam=ball(pupil,solid(0xffffff),.034,.051,.058,.117);
    const glass=ball(pupil,mat(0xffffff,{transparent:true,opacity:.117,roughness:.045,depthWrite:false}),.181,0,0,.011);
    glass.scale.z=.53;glass.castShadow=false;
    eyes.push(eye);if(d>0)iris={eye,gleam,glass,arcs};
    const brow=box(p,0x461f39,.454,.079,.11,.49*d,.458,1.018,.038);
    brow.rotation.y=.39*d;brows.push(brow);
    const cheek=ball(p,0xcd4f49,.136,.694*d,-.226,.934);
    cheek.scale.set(1.14,.56,.32);cheek.rotation.y=.51*d;cheeks.push(cheek);
    markers.push(ball(p,solid(0x28ffc4),.059,.413*d,-.588,1.119));
  }
  ball(p,skin,.158,0,-.159,1.182);
  const smile=Array.from({length:16},()=>segment(p,0x5b232e,[0,0,0],[1,0,0],.04));
  const groom=i<=18?hair(p,i):null;
  if(i>=19){
    for(let j=-4;j<=4;j++)ball(p,0x492039,.405,.249*j,.996-.026*j*j,.576-.022*j*j,18);
  }
  if(i===21){w.target.set(.451,1.921,1.206);w.yaw=.341;w.pitch=.122}
  if(i===22)w.yaw=-.19;
  const warm=lamp(p,0xff2c09,0,1,-.35,.72);
  const pt=(f,a)=>{
    const x=f*(.349+.153*a),y=-.579+a*(.183*f*f-.078);
    return V(x,y,Math.sqrt(max(.01,1.192**2-x*x-(y/1.078)**2))+.013);
  };
  w.update=(t,u,b)=>{
    groom?.(u,b);
    const a=(i===19||i===20)&&b?u*(i===19?.6+.4*sin(1.63*t):1):0;
    for(let j=0;j<smile.length;j++)smile[j].move(pt((j-8)/8,a),pt((j-7)/8,a));
    for(let j=0;j<2;j++){
      brows[j].position.y=.435+a*.134;brows[j].rotation.z=(j?1:-1)*(-.11-a*.227);
      eyes[j].scale.y=1-a*.236;cheeks[j].position.y=-.229+a*.093;
      markers[j].visible=i===20&&b;markers[j].position.copy(pt(j?1:-1,a));
    }
    if(i===21){
      w.key.position.x=(u-.5)*12;
      iris.glass.visible=iris.gleam.visible=iris.arcs.visible=b;
      iris.gleam.position.x=.206*(u-.5);
    }
    if(i===22){
      w.key.position.set((u-.5)*14,2.31,.67);
      warm.position.x=(.5-u)*1.732;warm.intensity=b?1.27:0;
      skin.emissive.set(b?0x6e2011:0);w.hemi.intensity=b?.691:.184;
    }
  };
  return w;
}
const skeleton=[
  ['The gold lines join the hips, knees and ankles. Lengthen the stride and follow one leg.',true,83],
  ['Move the gold handle. The wrist moves with it and the elbow bends to fit.',true],
  ['Raise the gold ring. The hand follows it and the elbow straightens or bends to get there.',true,73],
  ['Push the ring outward. The chest and hips help the arm reach farther.',true,89],
  ['Raise the step. In B the right shoe lifts and the knee bends to keep it on top.',false,82],
  ['Slide between idle, walking and running. The ring marks the closest move to copy.',true,78],
  ['Pause at 0.4 s. The first robot snaps into its walk. The second eases in.',true,79,null,'Gradual change',null,.4],
  ['The bars beside the small robots show how much of each pose goes into the big robot.',true,71],
  ['Watch the label change as the robot goes from standing still to running to jumping.',true,81,null,null,null,2.41],
  ['At 2.5 s, the green ring marks where the body ended up. B has crossed the floor.',true,77,null,null,null,2.5],
  ['Pause at 2.5 s and move the goal. B adjusts its dash to finish on the ring.',true,84,null,null,null,2.5],
  ['As each platform rises, the knee bends to keep the foot on the surface.',true,84],
  ['Turn up the wave. The arm can greet you without changing the walking rhythm.',true,84],
  ['At 1.15 s, look for bent knees and elbows. Loose joints fold on impact.',true,76,null,null,null,1.15],
  ['At 2.2 s, B is back on its feet. A is still down after the push.',true,88,null,null,null,2.2]
];
export const characters=chapter([action,...skeleton],
  [cloth,['The free edge ripples in the wind. The edge attached to the pole stays put.',true,90]],
  [portrait,
    ['Bend the golden guides in A. The thick locks in B follow the same curves.',false,73],
    ['Spread the hairs apart. Turn the head to see through gaps between strands.',false,78],
    ['Watch how a smile also lifts the cheeks and moves the eyebrows.',true,91,null,null,null,1.02],
    ['The green points follow the corners of the mouth as it blends into a smile.',false,95],
    ['Move the light across the eye. A white reflection slides over the iris.',false,82],
    ['The shadow on the cheek picks up a warm, soft edge when light scatters in skin.',false,88,null,null,null,1.25,'A warm fill light illustrates how scattered light can soften a shadow.']
  ],
  [action,
    ['The antenna bends and trails behind the robot as its body sways.',true,97],
    ['The robots have different leg lengths. Watch how their feet move in sync.',true,88]
  ]);
