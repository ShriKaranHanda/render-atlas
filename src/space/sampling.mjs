import * as T from 'three';
import {V,PI,TAU,sin,cos,abs,max,min,clamp,mix,col,put,group,mesh,box,ball,cyl,blob,ring,knot,mat,solid,environment,lights,lamp,link,segment,arch,studio,softbox,chapter,wire,rand,instances,batch,updateInstances,glow,chalk,sky,texture,cabin,pine,tube} from './kit.mjs';
import {filter} from './filter.mjs';

function wing(p,d){
  const shape=new T.Shape();
  shape.moveTo(-.052,1.031);shape.lineTo(.384,.96);shape.lineTo(3.05,-1.238);
  shape.lineTo(3.291,-1.751);shape.lineTo(.27,-1.234);shape.lineTo(0,1);shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:.117,bevelSize:.042,bevelThickness:.035,bevelSegments:2});
  g.rotateX(PI/2);g.scale(d,1,1);
  const o=mesh(p,g,mat(0xf7f2e5,{side:T.DoubleSide}));
  o.rotation.z=.162*d;
  segment(p,0xe65325,[.36*d,.076,.96],[3.05*d,.49,-1.248],.069);
  segment(p,0x2349cd,[2.23*d,.344,-.658],[2.65*d,.415,-1.564],.084);
  const motor=cyl(p,0x334caa,.302,1.77,1.423*d,.138,-.65,20,.233);
  motor.rotation.x=PI/2;
  cyl(motor,solid(0x67dfff),.259,.118,0,-.87,0);
  glow(motor,0x47bbff,.98,0,-.931,0);
}
export function plane(parent){
  const o=group(parent);
  const body=ball(o,0xeff4fc,1.016,0,0,-.13,36);
  body.scale.set(.56,.517,2.351);
  const cabin=ball(o,mat(0x132a71,{roughness:.14,metalness:.46}),.646,0,.274,.223);
  cabin.scale.set(.81,.894,1.626);
  for(const d of [-1,1])wing(o,d);
  const fin=box(o,0xff5e22,.148,1.211,.762,0,.553,-1.79,.086);fin.rotation.x=-.49;
  box(fin,0x1746ba,1.54,.112,.722,0,.434,0,.043);
  return o;
}
export function flight(i){
  const w=environment({bg:0x7962d9,dist:12.68,yaw:.71,pitch:.413,range:[-.46,1.26],fov:32});
  lights(w,{power:3.189,fill:1.79,pos:[-4,7,4]});
  const r=w.root;softbox(w);
  const air=sky(w,0xffbe77,0x4856b4,0xffc55e);
  air.sun.value.set(-.17,.09,1).normalize();
  const land=group(r);
  const random=rand(19395);
  const color=i<6?[0,0x4348c8,0x404d8a,0x2a5c67,0x6d2259,0x267bba][i]:i<9?0x1a3864:i===10?0x148572:i===11?0x872659:0x684591;
  box(land,color,160,.34,165,0,-5.8,0);
  const islands=instances(land,new T.ConeGeometry(1,1,7),mat(0xffffff,{flatShading:true}),144,(p,k)=>{
    const x=random()*45-22.5,z=random()*49-30;
    p.position.set(x,-5.77,z);p.scale.set(2+2.43*random(),1.03+random()*3.12,3.6*random()+.7);
    return col(color).lerp(col(i<6?0xec6c8d:0x297fd7),.85*random());
  });
  const ship=plane(r);
  const ghost=i===9?ship.clone():null;
  if(ghost){
    ghost.traverse(o=>{
      if(o.material){o.material=o.material.clone();o.material.opacity=.36;o.material.transparent=true;o.material.depthWrite=false}
    });
    r.add(ghost);
  }
  const arrows=group(r);
  if(i===11){
    for(const d of [-1,1]){
      const x=d*1.81;
      const o=group(arrows,x,.74,-.74);
      segment(o,solid(0x40ffdc),[0,0,-.63],[0,0,2.31],.043);
      cyl(o,solid(0x40ffdc),.197,.56,0,0,2.41,11,0).rotation.x=PI/2;
    }
  }
  const marker=i===10?group(r):null;
  if(marker){
    for(let j=0;j<36;j++){
      const x=(j%6-2.5)*.6,z=(Math.floor(j/6)-2.5)*.64;
      wire(marker,0x272047,.614,.005,.648,x,0,z,.91);
      ball(marker,solid(0xffc833),.053,x,.027,z,10);
    }
  }
  w.update=(t,u,b)=>{
    const time=i===13?Math.floor(t*(b?18:4)*(u+.42))/((b?18:4)*(u+.42)):t;
    const speed=i===11?u*3.8:i===9?u*3+.25:.83;
    ship.position.set(sin(time*1.94)*1.13,.12*sin(time*2.41),.664*cos(time*1.58)*speed);
    land.position.z=-time*1.17%4;
    ship.rotation.set(-.164+.086*cos(time*1.16),.11*sin(time*1.16),-.183+.243*sin(time*1.91));
    if(i===2){w.pitch=.78;w.yaw=-.64;w.dist=10.72}
    if(i===3){w.pitch=.3;w.yaw=1.05;w.dist=9.49}
    if(i===4){w.pitch=.55;w.yaw=-2.67;w.dist=10.3}
    if(i===5){w.pitch=.15;w.yaw=.16;w.dist=10.32}
    if(i===9)w.yaw=-.89;
    if(i===10){w.yaw=.11;w.pitch=1.07}
    if(i===11){w.yaw=-.61;w.pitch=.57}
    if(i===12){w.pitch=.29;w.yaw=2.49}
    if(i===13){w.pitch=.41;w.yaw=-.27}
    if(ghost){
      ghost.visible=!b;
      ghost.position.copy(ship.position);ghost.position.z-=u*2.48+.26;ghost.rotation.copy(ship.rotation);
    }
    if(i===11){arrows.visible=b;arrows.position.copy(ship.position);arrows.scale.z=.47+u}
    if(i===10){
      marker.position.copy(ship.position);marker.position.y=1.05;
      for(let j=1;j<marker.children.length;j+=2){
        const dot=marker.children[j],home=marker.children[j-1];
        dot.position.x=home.position.x+(b?u*.27*sin(17*t):0);
        dot.position.z=home.position.z+(b?u*.27*cos(23*t):0);
      }
    }
    if(i===6||i===7||i===8){
      w.dist=8.13;w.target.copy(ship.position).add(V(1.24,0,-.66));
      w.yaw=i===7?.31:.611;
    }
  };
  if(i<=8||i===12){
    const scale=(u,b,time)=>{
      if(i===12)return b?.64-.458*u*(.64+.36*cos(time*3.16)):.61;
      if(i<=5)return b?.88:.12+.31*(i===1?.348:u);
      return i===6&&b?.22+.66*u:i===7||i===8?.37:.227;
    };
    filter(w,`
      uniform int kind;
      vec3 effect(vec2 uv,vec3 color){
        if(after<.5||kind>8)return color;
        vec2 p=vec2(1.,0.)*texel.x,q=vec2(0.,1.)*texel.y;
        vec3 l=readAt(uv-p),r=readAt(uv+p),a=readAt(uv+q),b=readAt(uv-q);
        float dx=length(l-r),dy=length(a-b);
        vec3 middle=(l+r+a+b)*.25;
        if(kind==1){
          vec2 grid=screen*.228;
          vec3 taps=vec3(0.);
          float samples=1.+floor(amount*7.);
          for(int j=0;j<8;j++){
            if(float(j)>=samples)break;
            vec2 jitter=fract(vec2(.754877,.56984)*(float(j)+floor(clock*23.)));
            taps+=readAt((floor(uv*grid-jitter)+jitter+.5)/grid);
          }
          return taps/samples;
        }
        if(kind<=5){
          vec2 low=floor(uv*screen*(.12+.31*amount))/(screen*(.12+.31*amount));
          return mix(readAt(low),color,.68);
        }
        if(kind==6)return mix(color,middle,.58*amount);
        if(kind==7)return mix(color,middle,amount*smoothstep(.051,.62,dx+dy));
        vec3 along=dx>dy?.5*(a+b):.5*(l+r);
        return mix(color,along,.86*amount*smoothstep(.09,.46,dx+dy));
      }`,{scale,nearest:true,enabled:()=>true,depth:false,uniforms:{kind:{value:i}}});
    if(i===12)chalk(w,(tag,{value,on,time})=>tag(Math.round(100*scale(value,on,time))+'% linear resolution'));
  }
  return w;
}

const upscale='The live 3D scene demonstrates the goal of reconstructing detail from a smaller image. It uses a common resolution comparison for all four tools. The proprietary and engine-specific algorithms are not running here.';
const sampleStory='A simplified screen shader illustrates the sampling idea. The image quality and speed here are not measurements of a particular game or GPU.';
export const sampling=chapter([flight,
  ['Look along the leading edge of the wing. More subpixel samples make the stair steps less obvious.',true,85,'One grid','Jittered grids','Samples',1.25,'Several offset samples stand in for the information gathered across successive frames.'],
  ['Watch the diagonal stripes. Temporal super resolution aims to recover fine details while starting with fewer pixels.',true,38,null,'Reconstruction goal',null,1.25,upscale],
  ['Look at the blue stripe on the wing. DLSS aims to reconstruct edges from a lower-resolution input.',true,38,null,'Reconstruction goal',null,1.25,upscale],
  ['Check the thin orange rim on the wing. FSR aims to restore detail when a game starts with fewer pixels.',true,38,null,'Reconstruction goal',null,1.25,upscale],
  ['Try a smaller starting resolution. XeSS aims to keep the outline readable when fewer pixels are drawn.',true,38,null,'Reconstruction goal',null,1.25,upscale],
  ['Look along the curved cockpit. More samples help estimate how much of each edge pixel is covered.',false,84,null,null,null,1.25,'The comparison uses a denser render and a local filter to illustrate coverage. The slider is not a hardware MSAA setting.'],
  ['Find the jagged wing edge. A quick contrast check lets the filter soften steps.',true,94,null,null,null,1.25,sampleStory],
  ['Follow the diagonal edge. A direction-aware filter softens steps along it while preserving the stripe.',true,89,null,null,null,1.25,sampleStory],
  ['The translucent copy represents an earlier frame. Aligning it with the moving plane removes the double edge.',true,84],
  ['The golden points mark sampling positions. Tiny offsets collect information between the usual pixel centers.',true,95],
  ['Follow the arrows above the wings. Longer arrows represent greater movement between frames.',true,77],
  ['Raise the workload. The resolution falls temporarily so the renderer has fewer pixels to draw.',true,88],
  ['Watch the plane advance. Extra positions between rendered frames make its movement appear smoother.',true,64,null,null,null,1.63,'The example samples a known flight path at two rates. A real frame generator estimates intermediate motion.']
]);
