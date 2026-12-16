import * as T from 'three';
import {V} from './core.mjs';

// Render the same orbitable scene into color and depth attachments. A single
// screen pass can inspect the geometry, change the exposure, or resample it.
export function filter(w,shader,options={}){
  const {depth=true,hdr=false,scale=()=>1,enabled=b=>b,nearest=false}=options;
  const target=new T.WebGLRenderTarget(2,2,{
    type:hdr?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true,
    minFilter:nearest?T.NearestFilter:T.LinearFilter,magFilter:nearest?T.NearestFilter:T.LinearFilter
  });
  if(depth)target.depthTexture=new T.DepthTexture(2,2,T.UnsignedIntType);
  const stage=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const uni={
    picture:{value:target.texture},zImage:{value:target.depthTexture},screen:{value:new T.Vector2()},texel:{value:new T.Vector2()},
    inverseP:{value:w.camera.projectionMatrixInverse},projection:{value:w.camera.projectionMatrix},
    amount:{value:0},clock:{value:0},after:{value:0},anchor:{value:V()},...options.uniforms
  };
  const mat=new T.ShaderMaterial({uniforms:uni,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:[
      'varying vec2 v;uniform sampler2D picture,zImage;uniform mat4 inverseP,projection;',
      'uniform vec2 screen,texel;uniform float amount,clock,after;uniform vec3 anchor;',
      'float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
      'vec3 readAt(vec2 p){return texture2D(picture,clamp(p,texel*.5,1.-texel*.5)).rgb;}',
      'vec3 at(vec2 p){vec4 q=inverseP*vec4(vec3(p,texture2D(zImage,p).r)*2.-1.,1.);return q.xyz/q.w;}',
      'vec2 uvAt(vec3 p){vec4 q=projection*vec4(p,1.);return .5+.5*q.xy/q.w;}',
      shader,
      'void main(){gl_FragColor=vec4(effect(v,readAt(v)),1.);',
      '#include <colorspace_fragment>',
      '}'
    ].join('\n')
  });
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);
  quad.frustumCulled=false;stage.add(quad);
  const original=w.cameraReady,dispose=w.dispose;
  let apply=false;
  w.cameraReady=(t,u,b,a)=>{
    original?.(t,u,b,a);uni.clock.value=t;uni.amount.value=u;uni.after.value=+b;
    apply=enabled(b,u);options.update?.(uni,t,u,b);
  };
  w.render=(r,width,height)=>{
    if(!apply){r.render(w.scene,w.camera);return}
    const f=scale(uni.amount.value,!!uni.after.value,uni.clock.value);
    const W=Math.max(2,Math.round(width*f)),H=Math.max(2,Math.round(height*f));
    target.setSize(W,H);uni.screen.value.set(width,height);uni.texel.value.set(1/W,1/H);
    const before=r.getRenderTarget();
    try{r.setRenderTarget(target);r.render(w.scene,w.camera)}
    finally{r.setRenderTarget(before)}
    r.render(stage,camera);
  };
  w.dispose=()=>{target.dispose();mat.dispose();quad.geometry.dispose();dispose?.()};
  return uni;
}
