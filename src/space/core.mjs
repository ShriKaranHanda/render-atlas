import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export {T};
export const {PI,sin,cos,sqrt,abs,max,min,pow}=Math,TAU=2*PI;
export const clamp=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,x)=>a+(b-a)*x;
export const col=x=>new T.Color(x),V=(...v)=>new T.Vector3(...v);
export const rand=(seed=1)=>()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
export const put=(parent,obj,x=0,y=0,z=0)=>{parent.add(obj);obj.position.set(x,y,z);return obj};
export const group=(root,...p)=>put(root,new T.Group(),...p);
export const mat=(color,extra)=>new T.MeshStandardMaterial({color,roughness:.68,...extra});
export const solid=(color,extra)=>new T.MeshBasicMaterial({color,...extra});
export function mesh(parent,geo,m,x=0,y=0,z=0){
  const o=new T.Mesh(geo,m?.isMaterial||Array.isArray(m)?m:mat(m));
  o.castShadow=true;o.receiveShadow=true;return put(parent,o,x,y,z);
}
export const box=(p,m,w,h,d,x=0,y=0,z=0,r=0)=>mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z);
export const ball=(p,m,r,x=0,y=0,z=0,n=36)=>mesh(p,new T.SphereGeometry(r,n,Math.max(10,n*.66|0)),m,x,y,z);
export const cyl=(p,m,r,h,x=0,y=0,z=0,n=40,rt=r)=>mesh(p,new T.CylinderGeometry(rt,r,h,n),m,x,y,z);
export function tube(p,m,points,width,n=70,closed=false){
  const curve=new T.CatmullRomCurve3(points.map(a=>a.isVector3?a:V(...a)),closed);
  return mesh(p,new T.TubeGeometry(curve,n,width,16,closed),m);
}
export function instances(p,geo,m,count,build){
  const o=new T.InstancedMesh(geo,m,count),pose=new T.Object3D();
  for(let i=0;i<count;i++){
    pose.position.set(0,0,0);pose.rotation.set(0,0,0);pose.scale.set(1,1,1);
    const color=build(pose,i);pose.updateMatrix();o.setMatrixAt(i,pose.matrix);
    if(color!==undefined)o.setColorAt(i,color?.isColor?color:col(color));
  }
  o.castShadow=o.receiveShadow=true;p.add(o);return o;
}
export function environment({bg=null,fov=32,yaw=.35,pitch=.23,dist=8,target=[0,0,0],ortho=0,limit=PI,range=[-1.1,1.28]}={}){
  const scene=new T.Scene(),root=group(scene);
  if(bg!==null)scene.background=col(bg);
  const camera=ortho?new T.OrthographicCamera(-1,1,1,-1,.03,250):new T.PerspectiveCamera(fov,1,.03,250);
  return {scene,root,camera,dist,yaw,pitch,target:V(...target),ortho,limit,range,
    frame(t,u,b,aspect,turn=0,tilt=0){
      this.update?.(t,u,b,aspect);
      const a=this.yaw+clamp(turn,-this.limit,this.limit),v=clamp(this.pitch+tilt,...this.range);
      const d=this.dist;
      camera.position.set(sin(a)*cos(v)*d,sin(v)*d,cos(a)*cos(v)*d).add(this.target);
      if(this.ortho){
        const h=this.ortho/2;
        Object.assign(camera,{left:-h*aspect,right:h*aspect,top:h,bottom:-h});
      }else camera.aspect=aspect;
      camera.lookAt(this.target);camera.updateProjectionMatrix();camera.updateMatrixWorld();
      this.cameraReady?.(t,u,b,aspect);
    }
  };
}
export function lights(w,{sun=0xffefda,power=3.1,sky=0xfff9f6,ground=0xd8cfed,fill=1.65,pos=[-4,7,4],shadows=false,size=5}={}){
  const hemi=put(w.scene,new T.HemisphereLight(sky,ground,fill));
  const key=put(w.scene,new T.DirectionalLight(sun,power),...pos);
  if(shadows){
    key.castShadow=true;Object.assign(key.shadow.camera,{left:-size,right:size,top:size,bottom:-size,near:.1,far:40});
    key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(1024,1024);
    key.shadow.bias=-.00025;key.shadow.normalBias=.013;key.shadow.radius=2;
  }
  return {hemi,key};
}
export function blob(p,x,y,z,w,d,opacity=.46,tint=0x0d0717){
  const geo=new T.PlaneGeometry(w,d);
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{shade:{value:col(tint)},amount:{value:opacity}},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;uniform vec3 shade;uniform float amount;void main(){float d=length(v*2.-1.);gl_FragColor=vec4(shade,amount*pow(max(0.,1.-d*d),3.));\n#include <colorspace_fragment>\n}'});
  const o=mesh(p,geo,m,x,y,z);o.rotation.x=-PI/2;o.castShadow=false;return o;
}
export function dispose(world){
  if(!world)return;
  const dead=new Set();
  const release=o=>{if(o&&!dead.has(o)){o.dispose?.();dead.add(o)}};
  world.scene.traverse(o=>{
    release(o.geometry);if(o.isInstancedMesh)release(o);
    if(o.shadow)release(o.shadow);
    for(const m of [].concat(o.material||[])){
      for(const v of Object.values(m))if(v?.isTexture&&!v.userData.shared)release(v);
      release(m);
    }
  });
  world.dispose?.();
}

// A single GPU context serves every visible view. An off-screen scene never
// needs to retain a GL framebuffer. Copy the color result before rendering the next view.
export function display({antialias=true}={}){
  // Safari can return a WebGL object that's already lost. Check it before
  // Three.js reads shader precision and let the browser choose the GPU.
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('webgl2',{alpha:true,antialias});
  if(!context)throw new Error('WebGL 2 unavailable');
  if(context.isContextLost()||!context.getContextAttributes()||
    !context.getShaderPrecisionFormat(context.VERTEX_SHADER,context.HIGH_FLOAT)||
    !context.getShaderPrecisionFormat(context.FRAGMENT_SHADER,context.HIGH_FLOAT)){
    throw new Error('WebGL 2 lost during startup');
  }
  const r=new T.WebGLRenderer({canvas,context,alpha:true,antialias});
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;
  r.setPixelRatio(1);
  // Use one backing store for the hero and its smaller neighbours. A
  // viewport changes no pixels, while setSize reallocates the MSAA buffers.
  let viewportWidth=0,viewportHeight=0;
  return {
    r,
    draw(w,dest,state,preview=false){
      if(context.isContextLost())return false; // Leave the last good frame visible.
      const {width,height}=dest;
      const bufferWidth=preview?max(width,canvas.width):width;
      const bufferHeight=preview?max(height,canvas.height):height;
      if(canvas.width!==bufferWidth||canvas.height!==bufferHeight)r.setSize(bufferWidth,bufferHeight,false);
      if(width!==viewportWidth||height!==viewportHeight){
        r.setViewport(0,0,width,height);
        viewportWidth=width;viewportHeight=height;
      }
      w.frame(state.time,state.value,state.on,width/height,state.yaw,state.tilt);
      if(w.render)w.render(r,width,height);else r.render(w.scene,w.camera);
      if(context.isContextLost())return false;
      // WebGL's origin is bottom left. Canvas 2D copies from the top left.
      const c=dest.getContext('2d');c.globalCompositeOperation='copy';
      c.drawImage(canvas,0,canvas.height-height,width,height,0,0,width,height);
      c.globalCompositeOperation='source-over';w.overlay?.(c,width,height,state);
      return true;
    }
  };
}
export function orbit(canvas,state,invalidate){
  let drag;
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,yaw:state.yaw,tilt:state.tilt,touch:e.pointerType==='touch'};
    canvas.classList.add('grabbing');
  };
  canvas.onpointermove=e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
    if(drag.touch){
      const dx=abs(e.clientX-drag.x),dy=abs(e.clientY-drag.y);
      if(dx<7||dy>dx)return;
      drag.touch=false;
    }
    state.yaw=drag.yaw-(e.clientX-drag.x)*4/canvas.clientWidth;
    state.tilt=clamp(drag.tilt+(e.clientY-drag.y)*2.3/canvas.clientHeight,-1.45,1.45);
    invalidate();
  };
  canvas.onlostpointercapture=()=>{drag=null;canvas.classList.remove('grabbing')};
  canvas.ondblclick=()=>{state.yaw=state.tilt=0;invalidate()};
  canvas.onkeydown=e=>{
    if(!e.key.startsWith('Arrow')&&e.key!=='Home')return;
    e.preventDefault();e.stopPropagation();
    if(e.key==='Home')state.yaw=state.tilt=0;
    else{
      state.yaw+=({ArrowLeft:.16,ArrowRight:-.16}[e.key]||0);
      state.tilt+=({ArrowUp:.09,ArrowDown:-.09}[e.key]||0);
    }
    invalidate();
  };
}
