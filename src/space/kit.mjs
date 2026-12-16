import * as T from 'three';
import {V,put,group,mat,solid,mesh,box,ball,cyl,blob,instances,lights,environment,col,rand,PI,TAU,sin,cos,mix,clamp,abs,max,min} from './core.mjs';
export * from './core.mjs';

// A chapter is keyed by the same one-based lesson numbers as the public URLs.
// Omitted captions keep their existing wording, including the accessible definition.
export const captions=([cue,a,b,slider])=>row=>[row[0],cue||row[1],a||row[2],b||row[3],slider||row[4]];
export function chapter(...sets){
  const entries=[];
  for(const [factory,...lessons] of sets){
    for(const lesson of lessons){
      const n=entries.length+1;
      const [cue,auto=false,value=65,a,b,slider,start=1.25,note]=lesson;
      entries.push({make:()=>factory(n),auto,value,start,note,text:captions([cue,a,b,slider])});
    }
  }
  return entries;
}
export function studio(bg=0xf7dfb6,options={},lamps={}){
  const w=environment({bg,dist:9,pitch:.34,yaw:.39,target:[0,1.07,0],range:[.04,1.35],...options});
  Object.assign(w,lights(w,{shadows:true,...lamps}));
  w.floor=box(w.root,bg,40,.18,40,0,-.09,0);
  w.floor.castShadow=false;
  return w;
}
export function sky(w,bottom,top,sun=null){
  const u={low:{value:col(bottom)},high:{value:col(top)},sun:{value:V(.48,.23,-1).normalize()},glow:{value:col(sun??0)},size:{value:.08}};
  const o=mesh(w.root,w.ortho?new T.PlaneGeometry(2,2):new T.SphereGeometry(125,32,12),new T.ShaderMaterial({
    uniforms:u,side:w.ortho?T.DoubleSide:T.BackSide,depthWrite:false,
    vertexShader:w.ortho?'varying vec3 dir;void main(){dir=vec3(position.x*.72,position.y*.42+.19,-1.);gl_Position=vec4(position.xy,.999,1.);}':'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
    fragmentShader:'varying vec3 dir;uniform vec3 low,high,sun,glow;uniform float size;void main(){vec3 d=normalize(dir);float l=distance(d,sun);vec3 c=mix(low,high,smoothstep(-.13,.63,d.y));gl_FragColor=vec4(c+glow*(1.-smoothstep(size,size+.004,l)+.62*exp(-l*6.)),1.);\n#include <colorspace_fragment>\n}'
  }));
  o.castShadow=false;o.frustumCulled=false;o.renderOrder=-2;return u;
}
export const lamp=(p,colour,power,x,y,z,reach=12)=>put(p,new T.PointLight(colour,power,reach),x,y,z);
export function segment(parent,material,a,b,width=.022){
  const pipe=cyl(parent,material,width,1,0,0,0,9);
  pipe.castShadow=false;
  const up=V(0,1,0),d=V();
  pipe.move=(a,b)=>{
    const start=a.isVector3?a:V(...a),end=b.isVector3?b:V(...b);
    d.subVectors(end,start);pipe.position.copy(start).lerp(end,.5);
    pipe.scale.y=max(.0001,d.length());
    pipe.quaternion.setFromUnitVectors(up,d.normalize());
    return pipe;
  };
  return pipe.move(a,b);
}
export function link(parent,tint,a,b,r=.018){
  return segment(parent,solid(tint),a,b,r);
}
export function ring(p,m,r,width,x=0,y=0,z=0,flat=true){
  const o=mesh(p,new T.TorusGeometry(r,width,8,56),m,x,y,z);
  if(flat)o.rotation.x=-PI/2;
  return o;
}
export function wire(p,color,w,h,d,x=0,y=0,z=0,opacity=1){
  const g=new T.BoxGeometry(w,h,d);
  const o=put(p,new T.LineSegments(new T.EdgesGeometry(g),new T.LineBasicMaterial({color,opacity,transparent:opacity<1})),x,y,z);
  g.dispose();return o;
}
export function dots(p,color,points,size=.095){
  const g=new T.BufferGeometry().setFromPoints(points.map(v=>v.isVector3?v:V(...v)));
  return put(p,new T.Points(g,new T.PointsMaterial({size,color})));
}
export function arch(parent,m,r,h,thickness,depth,x,y,z){
  const s=new T.Shape();
  s.moveTo(-r,0);s.lineTo(-r,h);s.absarc(0,h,r,PI,0,true);s.lineTo(r,0);
  s.lineTo(r-thickness,0);s.lineTo(r-thickness,h);
  s.absarc(0,h,r-thickness,0,PI,false);s.lineTo(thickness-r,0);s.closePath();
  return mesh(parent,new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:.018,bevelSize:.016,bevelSegments:2,curveSegments:28}),m,x,y,z-depth/2);
}
export function knot(parent,m,size=1,x=0,y=0,z=0,k=2,j=3){
  const o=mesh(parent,new T.TorusKnotGeometry(size*.647,size*.24,180,20,k,j),m,x,y,z);
  o.rotation.z=.46;return o;
}
export function chalk(w,fn){
  w.overlay=(ctx,width,height,state)=>{
    ctx.save();ctx.scale(width/960,height/540);
    const tag=(str,x=26,y=478,tint='#fff',center=false)=>{
      ctx.font='600 24px Inter, sans-serif';
      const len=ctx.measureText(str).width+34;
      if(center)x-=len*.5;
      x=clamp(x,7,953-len);y=clamp(y,8,492);
      ctx.fillStyle='rgba(9,13,25,.84)';ctx.beginPath();ctx.roundRect(x,y,len,41,10);ctx.fill();
      ctx.fillStyle=tint;ctx.fillText(str,x+17,y+29);
    };
    const label=(str,v,color,offset=0)=>{
      const pos=(v.isVector3?v.clone():V(...v)).project(w.camera);
      if(pos.z<1&&pos.z>-1)tag(str,480*(1+pos.x),270*(1-pos.y)+offset,color,true);
    };
    fn(tag,state,label,ctx);ctx.restore();
  };
}
export function texture(draw,n=256,linear=false){
  const c=document.createElement('canvas');c.width=c.height=n;
  draw(c.getContext('2d'),n);
  const tex=new T.CanvasTexture(c);
  tex.wrapT=tex.wrapS=T.RepeatWrapping;
  if(!linear)tex.colorSpace=T.SRGBColorSpace;
  return tex;
}
export function glow(parent,color,r,x,y,z){
  const m=new T.SpriteMaterial({color,map:haloTexture(),depthWrite:false,opacity:.86,blending:T.AdditiveBlending});
  const o=put(parent,new T.Sprite(m),x,y,z);o.scale.setScalar(r);return o;
}
let halo;
function haloTexture(){
  if(!halo){
    halo=texture((c,n)=>{
      const v=n/2,g=c.createRadialGradient(v,v,0,v,v,v);
      for(const k of [0,.14,.32,.60,1])g.addColorStop(k,'rgba(255,255,255,'+Math.pow(1-k,3)+')');
      c.fillStyle=g;c.fillRect(0,0,n,n);
    },96);halo.userData.shared=true;
  }
  return halo;
}
// Share a small procedural studio panorama. PMREM builds the roughness levels once.
const environments=new Map();
export function softbox(w,mode=0){
  if(!environments.has(mode)){
    const width=256,height=128,data=new Float32Array(width*height*4);
    const tones=[[0x17152f,0x6a81a3,0xcae6ff],[0x281451,0xff8250,0x6399f6],[0x0d2531,0x3ee1bf,0x8dffff]][mode].map(col);
    const c=col(0);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const v=y/height,u=x/width;
      c.copy(tones[0]).lerp(tones[1],Math.exp(-Math.pow((v-.51)*13,2))).lerp(tones[2],clamp(1.4*(v-.59)));
      if(v>.47&&v<.8&&((u>.13&&u<.29)||(u>.52&&u<.55)||(u>.78&&u<.88)))c.setRGB(4.2,4.3,4.6);
      if(v>.85&&v<.91)c.setRGB(2.8,2.4,2.1);
      if(mode===1&&abs(u-.39)<.026&&abs(v-.57)<.052)c.setRGB(9,5,2);
      data.set([c.r,c.g,c.b,1],4*(y*width+x));
    }
    const tex=new T.DataTexture(data,width,height,T.RGBAFormat,T.FloatType);
    tex.mapping=T.EquirectangularReflectionMapping;tex.magFilter=tex.minFilter=T.LinearFilter;tex.userData.shared=true;tex.needsUpdate=true;
    environments.set(mode,tex);
  }
  return w.scene.environment=environments.get(mode);
}
export function pine(p,x,y,z,scale=1,tint=0x158460){
  const o=group(p,x,y,z);o.scale.setScalar(scale);
  cyl(o,0x7c4230,.116,.86,0,.43,0,8);
  for(let j=0;j<3;j++)cyl(o,col(tint).multiplyScalar(1+j*.3),.64-.112*j,.99,0,.96+j*.43,0,9,0);
  return o;
}
export function cabin(p,x,y,z,s=1,paint=0xe45e37,roof=0x43294e){
  const o=group(p,x,y,z);o.scale.setScalar(s);
  box(o,paint,1.4,1.12,1.5,0,.56,0);
  const gable=cyl(o,paint,.814,1.5,0,1.106,0,4);gable.rotation.x=PI/2;gable.scale.x=.86;
  for(const d of [-1,1]){
    box(o,roof,1.24,.11,1.84,d*.419,1.49,0,.018).rotation.z=-d*.75;
    box(o,0x5a3945,.32,.79,.28,.46,1.94,-.43);
    box(o,solid(0xffec99),.03,.38,.37,d*.7,.66,.19);
    box(o,solid(0xffefaf),.26,.32,.04,d*.463,.7,.755);
  }
  box(o,0x572938,.36,.77,.04,0,.386,.754);
  return o;
}
export function updateInstances(o,count,fn){
  const v=new T.Object3D();
  o.count=count;
  for(let j=0;j<count;j++){
    v.position.set(0,0,0);v.scale.setScalar(1);v.rotation.set(0,0,0);
    const color=fn(v,j);
    v.updateMatrix();o.setMatrixAt(j,v.matrix);
    if(color!=null)o.setColorAt(j,color.isColor?color:col(color));
  }
  if(o.instanceColor)o.instanceColor.needsUpdate=true;
  o.instanceMatrix.needsUpdate=true;o.boundingSphere=null;
}
export function batch(parent,geometry,material,count){
  const o=put(parent,new T.InstancedMesh(geometry,material,count));
  o.castShadow=o.receiveShadow=true;return o;
}
