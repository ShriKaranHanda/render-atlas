import * as T from 'three';
import {V,PI,TAU,sin,cos,abs,max,min,clamp,mix,col,put,group,mesh,box,ball,cyl,blob,ring,knot,mat,solid,environment,lights,lamp,link,segment,arch,studio,softbox,chapter,wire,rand,instances,batch,updateInstances,glow,chalk,sky,texture,cabin,pine,tube} from './kit.mjs';

const ease=x=>clamp(x)**2*(3-2*clamp(x));
function points(parent){
  const label=group(parent);
  const color=solid(0xffea6a);
  function bar(x,y,w,h){
    box(label,color,w,h,.063,x,y,.031,.017);
    box(label,0xac3e4c,w+.046,h+.049,.042,x+.018,y-.036,0,.02);
  }
  bar(-.473,0,.26,.057);bar(-.473,0,.057,.252);
  bar(-.193,0,.073,.386);bar(-.244,.157,.143,.071);
  for(const x of [.105,.477]){
    for(const d of [-1,1]){bar(x+d*.119,0,.055,.321);bar(x,d*.167,.242,.06)}
  }
  return label;
}
function runway(w,i){
  const p=w.root,rng=rand(7894),night=i%3===2||i===9||i===14;
  const shade=night?0x261553:0x164667;
  const top=night?0x9552fa:i%2?0x37c6a3:0xff8e42;
  sky(w,night?0x9d47b4:0xffddc3,night?0x24265a:0x3193e7,0xffea88);
  w.scene.fog=new T.FogExp2(night?0xb03e86:0x98d4ff,.066);
  if([5,6,7,12,13].includes(i)){
    const desert=i===5||i===13;
    w.scene.fog.color.set(desert?0xffae71:0xb6edf8);
    for(let j=0;j<28;j++){
      const x=-14+j*1.14,z=-4-rng()*7;
      const h=1.21+rng()*6.7;
      cyl(p,desert?0xf37c54:0x748db9,2.12,h,x,h*.5-2,z,6,desert?1.141:.087);
      if(!desert&&j%2)pine(p,x,-1.82,z*.58,1.26+rng(),0x327882);
    }
  }else if(i===9||i===11||i===14){
    w.scene.fog.density=.024;
    ball(p,i===11?0xfbb97a:0xa764e4,1.632,2.464,2.119,-5);
    ring(p,0xffd889,2.271,.142,2.464,2.119,-5).rotation.set(1.138,.287,.55);
    instances(p,new T.IcosahedronGeometry(.031),solid(0xfff2ed),144,(o,j)=>{
      o.position.set(19*rng()-9,10*rng()-4,-7-rng()*5);
    });
  }else for(let j=0;j<24;j++){
    const x=j*1.552-17,h=3.1+3.892*rng();
    const o=box(p,night?0x562284:0x6d99d6,1.376,h,1.582,x,h*.5-3.3,-7.4+rng()*3.1);
    if(j%3===0)cyl(o,0x54588e,.061,1.53,0,h*.5+.35,0);
    for(let k=0;k<4;k++)box(o,solid(night?0xff98c7:0xceeaff),.731,.082,.022,0,h*.5-.286-.431*k,.8);
  }
  function deck(x,d){
    box(p,shade,d,.781,2.151,x,-.514,0,.111);
    box(p,top,d,.197,2.234,x,-.092,0,.061);
    box(p,solid(night?0x3cecff:0x1d5b9c),d-.055,.048,.033,x,-.442,1.076);
    for(let j=0;j<d-1;j++)box(p,shade,.058,.027,1.907,x-d*.5+j+1,.014,0);
  }
  if(i===5){deck(-4.9,8.93);deck(5.131,7.53)}
  else if(i===11||i===13||i===12||i===9)deck(0,7.843);
  else deck(0,20.8);
}
function prize(p){
  const crystal=group(p);
  mesh(crystal,new T.OctahedronGeometry(.462),mat(0xffb900,{metalness:.28,emissive:0x9f4400,flatShading:true})).scale.y=1.47;
  const shell=mesh(crystal,new T.OctahedronGeometry(.601),solid(0xffdf7c,{wireframe:true}));
  shell.scale.y=1.49;return crystal;
}
function runner(i){
  const w=studio(0x7b4abf,{target:[0,1.244,0],pitch:.185,yaw:i===8?-.267:-.19,dist:8.414,limit:1.42,range:[.03,1.2]});
  w.floor.visible=false;
  const p=w.root;runway(w,i);
  const orb=group(p),sign=group(p);
  const body=ball(orb,mat(i%3===2?0x02ede9:0xff5a37,{roughness:.195}),.517);
  body.scale.y=1.01;
  for(const d of [-1,1]){
    const eye=ball(orb,0x130d37,.058,.184*d+.071,.064,d===1?.435:.492);
    eye.scale.y=1.87;
    ball(orb,0xf75a72,.062,.283*d+.051,-.093,d===1?.388:.45).scale.set(1.09,.55,.563);
  }
  for(let j=0;j<3;j++){
    const crest=ball(orb,0xffc548,.081,.128*j-.105,.515-.044*j,0);
    crest.scale.set(.756,1.793-.36*j,.74);crest.rotation.z=.51;
  }
  const crystal=prize(p),halo=ring(p,solid(0xffef59),.817,.044,0,.064,0);
  const trace=batch(p,new T.OctahedronGeometry(.086),solid(0xffffff),64);
  const score=points(p);
  const signal=ring(sign,solid(0xffec2e),.363,.044,0,0,0,false);
  const flash=lamp(p,0xffec67,0,0,1.178,.021);
  const strips=i===14?Array.from({length:16},()=>segment(p,0xfeba28,[0,0,0],[1,0,0],.071)):null;
  const waitBar=i===7?box(p,solid(0xffb431),1,.135,.085,0,.362,.793,.038):null;
  const pad=group(p,1.916,1.12,0);pad.visible=i===9;
  if(i===9){
    box(pad,0xebe9f8,1.432,.64,.44,0,0,0,.154);
    for(const d of [-1,1]){
      box(pad,0x3b2e66,.374,.726,.465,d*.574,-.188,0,.164).rotation.z=.34*d;
      ball(pad,0xff5e78,.089,.428,.116,.221);
    }
    box(pad,0x37305c,.31,.091,.151,-.396,0,.213,.02);
    box(pad,0x37305c,.091,.317,.153,-.396,0,.213,.02);
  }
  const wave=i===9?Array.from({length:36},()=>segment(p,solid(0xffdd21),[0,0,0],[1,0,0],.032)):null;
  if(i===5)w.target.y=.903;
  const press=u=>i===5?1.171+.38*u:i===6?1.197-.38*u:1.197;
  w.update=(time,u,b)=>{
    const t=time%3,d=t-1.193,trig=press(u),stopped=b&&i===1;
    let clock=stopped&&d>0?t-clamp(d,0,.045+.471*u):t;
    let x=(clock-1.193)*2.872,y=0,sx=1,sy=1;
    w.target.x=0;w.yaw=i===8?-.267:-.19;
    const jump=dt=>max(0,dt*(1.072-dt)*6.784);
    if(i===2&&b&&d>0){
      const m=u*Math.exp(-3.291*d);
      w.target.x=.472*m*sin(69*d);w.yaw+=.293*m*cos(d*39);
    }
    if(i===3||i===4){
      x=3.613*sin((t-.8)*2.094);
      w.target.x=b?i===3?3.613*sin((t-.8-u*.49)*2.094):x+1.78*u*cos((t-.8)*2.094):x;
    }
    if(i===5){
      const allow=b&&u<.77;
      x=(t-1.171)*2.644-.422;
      if(t>=trig&&allow)y=jump(t-trig);
      else y=-9.1*max(0,t-1.171)**2;
      if(allow&&x>1.369)y=max(y,0);
    }
    if(i===6){
      x=-.56;y=t<1.197?min(2.4,(1.197-t)*3.487):b&&u<.773?jump(t-1.197):0;
    }
    if(i===7){
      const natural=.123+.697*u,wait=b?0:natural;
      waitBar.scale.x=natural*4;
      waitBar.position.x=-1.83+natural*2;
      waitBar.material.color.set(b?0x35edec:0xffb431);
      x=-1.83+4.184*ease((d-wait)/.895);
      y=d<0?min(2.1,-d*2.867):0;
    }
    if(i===9||i===12){
      x=i===9?-1.29:0;
      y=d<0?min(2.663,-d*4.252):jump(d);
      if(i===12&&b){
        const squash=.614*u*Math.exp(-abs(d)*12)*cos(d*17);
        sy=1-squash;sx=1/Math.sqrt(sy);
      }
    }
    if(i===10){x=-.27;y=jump(d-(b?0:u*.587))}
    if(i===11){
      const phase=1-abs(1-(t/1.5)%2);
      x=mix(-2.857,2.857,b?mix(phase,ease(phase),u):phase);
    }
    if(i===13){
      const antic=b?u*max(0,1-abs((t-1.053)/.222)):0;
      x=-1.21-antic*.668+max(0,d)*2.662;y=jump(d);
      sx=1+.379*antic;sy=1-.491*antic;
    }
    if(i===14){
      x=mix(-2.491,1.453,clamp(t/1.62));
      let old=V(x,.514,0);
      for(let j=0;j<strips.length;j++){
        const k=(j+1)/strips.length;
        const sway=b?u*k*.873*sin((t-1.62)*7-k*2.7)*Math.exp(-max(0,t-1.812)*1.303):0;
        const end=V(x-1.928*k,.531+k*.504+sway,0);
        strips[j].move(old,end);old=end;
      }
    }
    orb.position.set(x,.531*sy+y,0);orb.scale.set(sx,sy,sx);
    orb.rotation.z=-.166*sin(7*clock);
    crystal.visible=[1,2,8].includes(i)&&clock<=1.218;
    crystal.position.set(.51,.923,.061);crystal.rotation.y=clock*2.313;
    const winning=b&&i===8&&d>=0&&d<.868;
    halo.visible=score.visible=trace.visible=winning;
    if(winning){
      halo.scale.setScalar(.18+d*(2.321+u*6.41));
      score.position.set(.39,1.395+2.384*d,.47);
      score.scale.setScalar(.51+u*.824);score.rotation.y=w.yaw;
      updateInstances(trace,64,(v,j)=>{
        const a=TAU*j/64,dist=d*(1.36+5*u)*(.59+.46*sin(35*j));
        v.position.set(.33+cos(a)*dist,.717+sin(a)*dist+2.969*d-3.749*d*d,dist*sin(j*2.2)*.43);
        v.rotation.set(d*7,a,a*7);
        v.scale.setScalar((1-d)*1.22);v.scale.y*=1.49;
        return [0xffd445,0x71ffff,0xfe4bde,0xfff1f0][j%4];
      });
    }
    flash.intensity=winning?18.594*Math.exp(-7.524*d):0;
    sign.visible=i===3||i===4||[5,6,10].includes(i)&&abs(t-trig)<.193;
    sign.position.set(i===3||i===4?w.target.x:x,1.487+y,0);
    signal.scale.setScalar(i===3||i===4?.614:.903+u*.313);
    if(i===9){
      const level=b&&d>0?u*Math.exp(-4.776*d):0;
      pad.position.y=1.187+level*.341*sin(85*t);pad.rotation.z=level*.487*cos(91*t);
      const at=j=>[1.094+.051*j,2.021+level*.523*cos(61*t+j*1.186),.05];
      wave.forEach((o,j)=>o.move(at(j),at(j+1)));
    }
  };
  if(i===7)chalk(w,(tag,{on,value})=>tag((on?'Canceled':'Played')+' landing · '+Math.round(123+697*value)+' ms',31,34));
  if([5,6,10].includes(i))chalk(w,(tag,{time,value,on})=>{
    const dt=press(value)-1.197;
    const msg=i===10?'Jump'+(on?' · now':' · '+Math.round(587*value)+' ms delay'):
      'Jump pressed '+Math.round(380*value)+' ms '+(i===5?'late':'early');
    tag(msg,49,35,abs(time%3-1.197-dt)<.21?'#ffec72':'#fff');
  });
  return w;
}
const starts=[1.35,1.297,1.09,.75,1.65,1.45,1.6,1.4,1.263,1.35,.417,1.2,1.06,2];
const strengths=[69,84,74,79,48,48,73,91,95,91,98,84,89,93];
const cues=[
  null,null,'The gold ring marks the camera center. In B the ball gets ahead before the camera catches up.',null,null,
  'Watch the gold flash before landing. At 1.45 s, B uses the stored press to jump again. A ignores it.',
  null,null,'Watch the controller when the ball lands. The yellow wave shows the vibration a player would feel. This is a visual cue only.',
  'At 1.35 s, B is already in the air. Increase the delay to make A wait after the jump signal.',null,null,null,null
];
export const game=chapter([runner,...starts.map((at,j)=>[cues[j],true,strengths[j],null,null,null,at])]);
