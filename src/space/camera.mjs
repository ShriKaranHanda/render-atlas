import * as T from 'three';
import {V,PI,TAU,sin,cos,abs,max,min,clamp,mix,col,put,group,mesh,box,ball,cyl,blob,ring,knot,mat,solid,environment,lights,lamp,link,segment,arch,studio,softbox,chapter,wire,rand,instances,batch,updateInstances,glow,chalk,sky,texture,cabin,pine,tube} from './kit.mjs';
import {filter} from './filter.mjs';
import {valley} from './atmosphere.mjs';
import {vase} from './materials.mjs';

function glowLab(i){
  const w=studio(0x16142a,{dist:9.52,yaw:i===4?-.41:.39,pitch:.217,target:[0,1.4,0]},{power:2.17,fill:1.31});
  const r=w.root;
  softbox(w);w.scene.environmentIntensity=.56;
  w.floor.material.roughness=.43;w.floor.material.metalness=.11;
  w.floor.material.envMap= w.scene.environment;w.floor.material.envMapIntensity=.09;
  if(i<=2){
    for(let j=0;j<7;j++){
      const x=(j-3)*.896,h=.61+j*.43;
      const color=col(i===1?0xffb9ef:0xff7435).multiplyScalar(.22*2**j);
      cyl(r,0x6a568b,.356,.27,x,.143,0);
      const rod=mesh(r,new T.CapsuleGeometry(.246,h,6,20),solid(color),x,.336+h*.5,0);
      lamp(r,color,.57,x,.35,.31);
    }
    w.yaw=.11;
  }else if(i===3||i===4){
    arch(r,i===3?0xff6436:0xc74673,1.61,1.37,.613,.92,-.99,0,-.37);
    ball(r,mat(0xf87e19,{roughness:.17,metalness:.59}),1.183,1.37,1.216,.11);
    ball(r,mat(0x71ccfd,{roughness:.18}),.54,-.27,.541,.863);
    cyl(r,0x987af8,.511,1.27,-2.187,.639,.936);
    lamp(r,0xff9533,21,1.85,2.71,1.93);
    ring(r,solid(col(0xff6c23).multiplyScalar(5)),.966,.096,-.94,1.37,-.863,false);
  }else{
    knot(r,mat(0xf9e3ff,{roughness:.18,metalness:.486}),1.57,0,1.741,0,i===5?2:3,i===5?3:4);
    lamp(r,0xff9966,31.9,.33,1.91,2.12);
    lamp(r,0x4c61ff,26,-1.77,1.23,-.66);
  }
  return w;
}
export function avenue(i){
  const w=studio(0x130e29,{dist:8,yaw:i===11?.18:-.11,pitch:.103,target:[0,1.4,-.61],limit:1.31},{power:.61,fill:.42,shadows:false});
  const r=w.root;
  w.scene.fog=new T.FogExp2(0x160d38,.056);
  sky(w,0xff725f,0x451166,0xffc37e);
  const rng=rand(342);
  const night=i===11||i===12||i===13;
  const palette=night?[0x34ebff,0xf089ff,0xff364c]:[0xffbf55,0xff5f2d,0x9ae5ea];
  for(const d of [-1,1]){
    for(let j=0;j<11;j++){
      const x=d*(4.81+rng()),h=5.69+4.83*rng(),z=3-j*2.81;
      box(r,j%2?0x484273:0x353671,3.74,h,2.74,x,h*.5,z);
      const neon=col(palette[(j+1)%3]).multiplyScalar(night?4.01:1.63);
      const sign=box(r,solid(neon),.18,2.1+j%3,.516,d*3.05,2.56,z+.47,.023);
      for(let k=0;k<3;k++)box(sign,0x4b184d,.191,.055,.59,0,k*.437,0);
      box(r,solid(neon),.16,.076,1.91,d*3.17,.052,z);
      if(j<4)lamp(r,neon,1.38,d*2.71,1.22,z,6);
      if(!night)ball(r,solid(col(palette[(j+2)%3]).multiplyScalar(5)),.161,d*2.65,1.33,1.2-j*1.48,17);
    }
  }
  const windows=instances(r,new T.BoxGeometry(.032,.281,.461),solid(0xffffff),328,(p,j)=>{
    const side=j<164?1:-1;p.position.set(side*3.22,1+(j%7)*.84,1.71-1.23*(Math.floor(j/7)%23));
    return col(palette[Math.floor(rng()*3)]).multiplyScalar(.24+rng()*2);
  });
  const globe=ball(r,solid(col(0xffbb77).multiplyScalar(6)),.62,.943,2.635,-3.61);
  if(![11,12,13].includes(i))globe.visible=false;
  const featured=group(r,-.62,0,1.19);
  cyl(featured,0x26204e,.767,.38,0,.191,0,32);
  const figure=knot(featured,mat(0xffffff,{metalness:.437,roughness:.221}),.99,0,1.49,0);
  softbox(w,1);w.scene.environmentIntensity=.54;
  w.floor.material.color.set(0x332156);w.floor.material.metalness=.76;w.floor.material.roughness=.207;
  if(!night){
    const lanterns=instances(r,new T.SphereGeometry(.16,12,8),solid(0xffffff),65,(p,k)=>{
      const z=-.32-Math.floor(k/13)*2.35,x=(k%13-6)*.49;
      p.position.set(x,2.3+.11*x*x+.23*sin(k*.312),z);p.scale.setScalar(.74+rng()*.48);
      return col(palette[k%3]).multiplyScalar(3.4);
    });
  }
  w.globe=globe;return w;
}
function architecture(){
  const w=studio(0xffe3b9,{yaw:.21,pitch:.26,target:[0,1.46,.24],dist:9.43},{pos:[-4,8,3]});
  const {root}=w;
  w.scene.fog=new T.FogExp2(0xffd2a1,.044);
  sky(w,0xffcca1,0x3d89fc,0xfccc8c);
  for(let j=0;j<6;j++)arch(root,j%2?0x8459af:0xf2744b,2.13,1.817,.63,.941,0,0,1.43-j*2.9);
  for(const d of [-1,1]){
    box(root,0xe4a76c,1.35,.437,17,d*3.061,.23,-4.11);
    for(let j=0;j<6;j++)ball(root,0x256f6a,.72,d*3.025,1.13,1.43-j*2.9);
  }
  ball(root,mat(0xffc63f,{roughness:.26,metalness:.17}),.763,-.42,.764,1.58);
  return w;
}
function motion(i){
  const w=studio(i===16?0xff9b6a:0xaac9eb,{yaw:.11,pitch:.184,target:[0,1.14,0],dist:9.14},{pos:[-3.8,7,3]});
  const r=w.root;
  for(let j=0;j<15;j++)box(r,j%2?0x4256ac:0xffe0b4,.44,2.58,.27,(j-7)*.64,1.29,-1.81);
  const orb=ball(r,0xec1845,.728,0,.79,.63,48);
  ring(orb,0xfff3d4,.718,.042,0,0,0).rotation.z=.61;
  w.update=t=>{
    orb.position.x=2.77*sin(t*1.84);orb.rotation.z=-orb.position.x/.72;
    orb.position.y=.793+.462*abs(cos(t*2.74));
    if(i===16)w.yaw=-.123+.42*sin(t*1.52);
  };
  w.orb=orb;
  return w;
}
const tone=`
#include <tonemapping_pars_fragment>
uniform int kind;
vec3 effect(vec2 q,vec3 base){
  float factor=.247+amount*2.13;
  vec3 c=base*factor;
  if(kind==1)return mix(min(vec3(1.),base),base,after)*exp2(-5.*amount);
  if(kind==2)return mix(c,ReinhardToneMapping(c),after);
  if(kind==3)return mix(c,ACESFilmicToneMapping(c),after);
  if(kind==4)return mix(c,CineonToneMapping(c),after);
  if(kind==5)return mix(base*1.73,AgXToneMapping(base*1.73),amount*after);
  if(kind==6)return base*mix(vec3(1.),mix(vec3(.35,.59,1.84),vec3(1.53,1.07,.61),smoothstep(.03,.92,base.g)),after*amount);
  if(kind==7)return mix(base,vec3(pow(base.r+.019,.48),base.g*.62,base.b*1.53+.091),after*amount);
  if(kind==8){
    float phase=mod(clock,3.);
    float lit=mix(3.8,.098,step(1.5,phase));
    float adapt=1.-exp(-mod(phase,1.5)*(.61+amount*6.1));
    return base*mix(lit,.89,after*adapt);
  }
  if(kind==9)return base*exp2((1.5-amount*3.)*after);
  if(kind==10)return base*(1.+after*amount*2.9*(1.-smoothstep(.0,.66,base.g)));
  if(kind==23)return base*mix(.26,.26+amount*1.72,after);
  if(kind==27)return base*mix(vec3(1.35,.67,.367),vec3(.844,1.12,1.59),amount*after);
  return base;
}`;
const lens=`
uniform int kind;
vec3 effect(vec2 q,vec3 color){
  vec2 delta=q-.5;
  if(kind==11){
    vec3 light=vec3(0.);
    for(int j=1;j<43;j++){
      float a=2.39996*float(j);
      vec2 p=q+vec2(cos(a)*.5625,sin(a))*(.028+.19*amount)*float(j)/42.;
      light+=max(vec3(0.),readAt(p)-.57);
    }
    return color+light*.029;
  }
  if(kind==12||kind==13){
    vec2 source=anchor.xy;vec2 d=q-source;d.x*=1.7778;
    if(kind==13){
      return color+vec3(.21,.771,2.6)*exp(-abs(d.y)*99.)*exp(-abs(d.x)/(.09+.76*amount));
    }
    for(int j=1;j<6;j++){
      vec2 h=(q-mix(source,1.-source,.48*float(j)))*vec2(1.778,1.);
      float d=length(h),r=.023*float(j);
      color+=amount*(.1+.5*vec3(.21*float(j),.3,1.))*(1.-smoothstep(r-.011,r,d)+.53*exp(-abs(d-r)*252.));
    }
    return color;
  }
  if(kind==14||kind==15||kind==24){
    float focus=kind==24?mix(6.43,15.42,.5+.5*sin(clock*(.35+amount*1.89))):6.77;
    float falloff=smoothstep(.47,4.,abs(-at(q).z-focus));
    float blur=(kind==24?.056:.007+amount*.071)*falloff;
    vec3 sum=color;
    for(int i=1;i<=44;i++){
      float angle=float(i)*2.399963;
      float d=sqrt(float(i)/44.);
      if(kind==15&&after>.5)d*=.87/cos(mod(angle,1.04719755)-.523599);
      vec2 dv=vec2(.5625*cos(angle),sin(angle))*d*blur;
      vec3 sampleColor=readAt(q+dv);
      if(kind==15&&max(max(sampleColor.r,sampleColor.g),sampleColor.b)>1.32)sampleColor*=2.16;
      sum+=sampleColor;
    }
    return sum/45.;
  }
  if(kind==16||kind==17){
    float blur=.217*amount;
    if(kind==17)blur*=smoothstep(.04,.213,color.r-max(color.b,color.g));
    vec3 sum=vec3(0.);
    for(int j=0;j<17;j++)sum+=readAt(q+vec2(blur*(float(j)/16.-.5),0.));
    return sum/17.;
  }
  if(kind==18)return vec3(readAt(q+.064*amount*delta).r,color.g,readAt(q-.064*amount*delta).b);
  if(kind==19)return color*(1.-smoothstep(.17,.67,length(delta))*amount);
  if(kind==20)return max(vec3(0.),color+vec3((hash(floor(q*screen/(1.+amount*4.))+floor(clock*16.))-.5)*.254));
  if(kind==21)return readAt(q+delta*(.12+.95*amount)*dot(delta,delta)-delta*.168*amount);
  if(kind==22){
    vec2 px=texel*2.6;
    vec3 soft=.25*(readAt(q+vec2(px.x,0.))+readAt(q-vec2(px.x,0.))+readAt(q+vec2(0.,px.y))+readAt(q-vec2(0.,px.y)));
    return mix(soft,color+amount*.58*(color-soft),after);
  }
  return color;
}`;
function cameraScene(i){
  const w=i<6?glowLab(i):i===16||i===17?motion(i):[8,9,10,18,21,22,23,25,26].includes(i)?architecture():
    [6,7,19,20,27].includes(i)?valley(i===7?10:i===6?1:i===27?15:14):avenue(i);
  const prior=w.update;
  const photo=i<=10||i===23||i===27;
  w.update=(t,u,b,a)=>{
    prior?.(t,[6,7,19,20,27].includes(i)?.63:u,[6,7,19,20,27].includes(i)?true:b,a);
    if(i===25)w.camera.fov=b?32-18*u:32;
    if(i===26){w.pitch=.26+(b?.046*u*sin(t*34.2):0);w.yaw=.21+(b?.093*u*sin(t*18.4):0)}
  };
  if(i===25||i===26)return w;
  filter(w,photo?tone:lens,{
    hdr:photo||i===11||i===15,depth:[14,15,24].includes(i),
    enabled:b=>photo||[15,22].includes(i)||b,
    uniforms:{kind:{value:i},toneMappingExposure:{value:1}},
    update:({anchor})=>{
      if(w.globe)anchor.value.copy(w.globe.position).project(w.camera).multiplyScalar(.5).addScalar(.5);
    }
  });
  if(i===9||i===23)chalk(w,(tag,{on,value})=>tag(i===9?'EV100   '+(on?13.5+3*value:15).toFixed(1):'ISO   '+(on?100+Math.round(value*660):100)));
  return w;
}

export const camera=chapter([cameraScene,
  ['Dim the rods. Extra brightness stored in B lets you tell the brightest ones apart again.',false,71],
  ['Raise the light. The brightest rods stay distinct longer when the renderer compresses their brightness.'],
  ['Look at the orange sphere. ACES rolls bright colors toward white while preserving detail.'],
  ['Compare the bright edge of the arch. The filmic curve softens its transition to white.'],
  ['Look at the hot spots on the knot. AgX keeps more of the curved surface visible.',false,93],
  ['Increase the grade. Blue shadows and warm highlights change the mood without moving the sun.',false,95],
  ['Apply a purple color treatment to the sunset. Look at both the boat and sky.',false,89,null,null,null,1.25,'A color function illustrates the replacements that could be stored in a lookup table.'],
  ['Watch the archway as the light changes. Automatic exposure gradually brings the details back.',true,52],
  ['Raise EV100 by one stop, from 15 to 16. The sensor gets half as much light.',false,83],
  ['Look inside the arches. Local exposure brightens dark areas while protecting the sky.',false,91],
  ['Increase the glow. Light from the brightest signs spreads into nearby dark areas.',false,87],
  ['The bright lamp makes extra reflections in the lens. Follow them across the frame.',false,69],
  ['A narrow horizontal streak stretches out from the streetlight. Watch its length.',false,87],
  ['The near sculpture stays clear while the lanterns behind it soften.',false,76],
  ['The lens opening shapes the out-of-focus lights. Look for the corners of the bright spots.',false,94],
  ['A longer shutter time smears movement across more of the frame.',true,65],
  ['The red ball gets a trail. Watch the posts behind it stay sharp.',true,87],
  ['Check the edges of the arches near the frame. Red and blue separate slightly.',false,68],
  ['The center keeps its brightness while the corners of the sky darken.',false,93],
  ['Watch the even parts of the sky. Bigger clusters of grain make the texture easier to see.',true],
  ['Watch the outside columns bend away from a straight line.',false,89],
  ['Look at the arch edges. Sharpening adds contrast along those boundaries.'],
  ['Raise ISO. The camera makes the same incoming light look brighter.'],
  ['Follow the focus as it travels from the sculpture to the far lights and back.',true],
  ['The camera stays put. A longer lens narrows the view and fills the frame with less of the courtyard.',false,74],
  ['Watch the corners of the frame. More shake makes the same courtyard feel less stable.',true],
  ['Cool the warm cast. The light sources stay in place as the color balance changes.',false,95]
]);
