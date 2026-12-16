import * as T from 'three';
import {V,PI,TAU,sin,cos,abs,clamp,col,group,mesh,box,ball,cyl,blob,ring,knot,mat,solid,environment,lights,lamp,link,segment,arch,studio,softbox,chapter,wire,rand,instances,batch,updateInstances,glow,chalk,sky,texture} from './kit.mjs';
import {filter} from './filter.mjs';

// The real objects above the floor and the mirror rays below use the same
// coordinates. A screen-space mask can deliberately hide the upper lamp.
export function mirror(i){
  const w=studio(0x101124,{dist:14.31,pitch:.203,yaw:i===4?-.27:.24,target:[0,.12,0],range:[.055,.81]}, {power:.62,fill:.72,shadows:false});
  const r=w.root;
  w.scene.fog=new T.FogExp2(0x201642,.057);
  sky(w,0x261135,0x363478);
  const variants=i===6||i===9||i===10,blink=i===4;
  const palette=i===9?[0xffdf48,0xe83a47,0x3488fb]:variants?[0xff4d98,0xa670ff,0x19eabc]:blink?[0x39f49f,0x64b7fa,0xf0458b]:[0xfbb431,0x5c49fb,0xf9449d];
  const pillars=[];
  const center=variants?.23:0;
  const specs=variants?[[-2.61,1.34,1.039],[.0,1.93,1.49],[2.61,.92,1.09]]:[[-1.56,1.61,.43],[1.52,1.12,.83],[2.83,.63,.33]];
  const dims=[],loc=[],colors=[];
  specs.forEach(([x,h,dx],j)=>{
    const tint=col(palette[j]);colors.push(tint);
    const p=box(r,solid(tint),dx,h*2,.67,x,h,center);
    pillars.push(p);dims.push(V(dx*.5,h,.335));loc.push(p.position);
    wire(p,0xfffafa,dx+.004,h*2+.004,.676,0,0,0,.79);
    glow(p,palette[j],(variants?4:2.63)*dx,0,0,.37).material.opacity=.46;
  });
  if(!variants){
    pillars[0].visible=false;
    const pole=cyl(r,0x945faf,.088,3,0,-1.48,0);
    const orb=ball(r,solid(palette[0]),.566,0,0,0);
    glow(orb,palette[0],3.4,0,0,0);
    pole.removeFromParent();orb.add(pole);pillars[0]=orb;loc[0]=orb.position;
  }
  const boundary=wire(r,0x7bffdf,8.7,1,.07,0,.7,.93);
  const uni={
    where:{value:loc},sizes:{value:dims},tint:{value:colors},intensity:{value:1},grain:{value:0},
    radius:{value:0},hasBall:{value:!variants},lampX:{value:0},quality:{value:1}
  };
  w.floor.material.dispose();
  w.floor.material=new T.ShaderMaterial({
    uniforms:uni,vertexShader:'varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',
    fragmentShader:`
    varying vec3 v;uniform vec3 where[3],sizes[3],tint[3];
    uniform float intensity,grain,radius,lampX;uniform bool hasBall;uniform int quality;
    float rand2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float boxHit(vec3 o,vec3 d,vec3 s){
      vec3 center=-o/d,extent=abs(s/d);
      vec3 lo=center-extent,hi=center+extent;
      float a=max(lo.x,max(lo.y,lo.z)),b=min(hi.x,min(hi.y,hi.z));
      return a>b||b<.001?1000.:max(a,.0);
    }
    void main(){
      vec3 base=vec3(.013,.01,.037);
      vec2 grid=abs(fract(v.xz*.75)-.5);
      base+=vec3(.041,.015,.07)*smoothstep(.488,.499,max(grid.x,grid.y));
      vec3 reflected=vec3(0.);
      vec3 incident=normalize(v-cameraPosition);
      vec3 dir=reflect(incident,vec3(0.,1.,0.));
      float random=rand2(gl_FragCoord.xy);
      for(int k=0;k<18;k++){
        if(k>=quality)break;
        float jitter=(float(k)+mix(.5,random,grain))/float(quality);
        float a=2.39996*float(k)+random*6.283;
        vec3 d=normalize(dir+vec3(cos(a),sin(a),0.)*radius*sqrt(jitter));
        vec3 c=base;
        float best=999.;
        for(int j=0;j<3;j++){
          vec3 o=v-where[j];
          float hit=1000.;
          if(hasBall&&j==0){
            o.x=v.x-lampX;
            float q=dot(o,d);
            float sep=dot(o,o)-q*q;
            if(sep<.320356&&q<0.)hit=-q-sqrt(.320356-sep);
            else if(q<0.)c+=tint[0]*.66*exp(-3.3*max(0.,sep-.31));
            hit=min(hit,boxHit(o+vec3(0.,1.48,0.),d,vec3(.048,1.50,.048)));
          }else hit=boxHit(o,d,sizes[j]);
          if(hit<best){best=hit;c=tint[j];}
        }
        reflected+=c;
      }
      float fade=1.-smoothstep(6.,20.,length(v));
      gl_FragColor=vec4(mix(vec3(.02,.011,.039),mix(base,reflected/float(quality),intensity),fade),1.);
      #include <colorspace_fragment>
    }`});
  const cameraTest=[1,7,8].includes(i);
  boundary.visible=cameraTest;
  w.update=(t,u,b)=>{
    const x=blink?sin(t*1.49)*u*2.19-1.29:-1.89;
    if(!variants)pillars[0].position.set(x,3.01,0);
    if(i===10)pillars[2].position.x=2.38+.82*sin(t);
    const height=1.04+3.74*u;
    boundary.scale.y=height;boundary.position.y=height*.5;
    const misses=height<3.01&&cameraTest&&(i===1?b:!b);
    uni.lampX.value=misses?370:blink&&b?-1.93:x;
    uni.intensity.value=i===6?(b?u:0):.7;
    uni.quality.value=i===9?(b?18:1):i===10&&b?16:1;
    uni.radius.value=(i===9||i===10&&b)?u*.25:0;
    uni.grain.value=i===9&&!b?1:.35;
  };
  if(i===8)chalk(w,(tag,{on,value})=>tag(value>.526?'On screen':on?'3D fallback':'Lamp missing'));
  return w;
}
function stride(){
  const w=studio(0x273852,{yaw:.42,pitch:.47,target:[0,1.44,0],dist:11.23});
  box(w.root,0xffaa2f,.81,3.81,1.12,2.92,1.91,-.37);
  const a=V(-3.16,.158,.7),b=V(2.53,3.13,-.32);
  ball(w.root,solid(0xff636e),.113,...a.toArray());
  link(w.root,0x9afded,a,b,.023);
  const steps=Array.from({length:40},()=>wire(w.root,0x3affb2,1,1,1));
  let count=0;
  w.update=(t,u,on)=>{
    const length=a.distanceTo(b);let offset=0;count=0;
    for(const o of steps){
      const v=on?offset<length*.68?1.26:offset<length*.88?.49:.19:.14;
      const n=v*(1+.73*u);
      o.position.copy(a).lerp(b,(offset+.5*n)/length);o.scale.setScalar(n);
      o.visible=offset<length;if(o.visible)count++;offset+=n;
    }
  };
  chalk(w,tag=>tag(count+' checks'));
  return w;
}
function capture(i){
  const w=studio(0xd5e6ff,{dist:8.36,yaw:-.12,pitch:.26,range:[.06,.72],target:[0,1.44,0],limit:1.1},{power:2.2,fill:1.48});
  const {root}=w;
  box(root,0x8177de,12.1,6,.2,0,3,-3.4);
  box(root,0x71cabb,.15,6,9,4.65,3,0);
  for(const d of [-1,1])arch(root,0xff571a,.99,1.47,.39,.41,d*3.62,0,-.276).rotation.y=d*.35;
  const windowArch=arch(root,0xff6419,1.67,1.61,.64,.42,.07,0,4.21);
  windowArch.visible=false;
  for(let j=-3;j<=3;j++)box(root,0xffbf69,.71,1.21,.71,j, .61,-2.28);
  const target=new T.WebGLCubeRenderTarget(256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const probe=new T.CubeCamera(.04,55,target);
  probe.position.set(0,1.45,0);root.add(probe);
  const m=new T.ShaderMaterial({
    uniforms:{room:{value:target.texture},correct:{value:false},plain:{value:false}},
    vertexShader:'varying vec3 world,n;void main(){world=(modelMatrix*vec4(position,1.)).xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}',
    fragmentShader:`
      varying vec3 world,n;uniform samplerCube room;uniform bool correct,plain;
      void main(){
        vec3 N=normalize(n),d=reflect(normalize(world-cameraPosition),N);
        if(correct){
          vec3 t=(mix(vec3(-4.65,0.,-3.4),vec3(4.65,5.6,4.2),step(vec3(0.),d))-world)/d;
          d=world+min(t.x,min(t.y,t.z))*d-vec3(0.,1.45,0.);
        }
        vec3 c=plain?vec3(.83,.64,.34)*(.57+.49*N.y):textureCube(room,d).rgb;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`});
  const orb=ball(root,m,1.36,0,1.39,.04,64);
  orb.castShadow=false;
  const patch=blob(root,0,.025,.04,4.83,4.05,.78);
  const indicator=ball(root,solid(0x00ff94),.126,0,1.45,0);
  indicator.castShadow=false;
  let ready=false;
  w.update=(t,u,b)=>{
    orb.position.x=patch.position.x=4.36*(u-.5);
    m.uniforms.plain.value=i===3&&!b;m.uniforms.correct.value=i===5&&b;
    indicator.visible=b&&i===3;
  };
  w.render=r=>{
    if(!ready){
      const visible=indicator.visible;
      orb.visible=patch.visible=indicator.visible=false;
      windowArch.visible=true;probe.update(r,w.scene);windowArch.visible=false;
      orb.visible=patch.visible=true;indicator.visible=visible;ready=true;
    }
    r.render(w.scene,w.camera);
  };
  w.dispose=()=>target.dispose();
  return w;
}
function highlight(i){
  const w=studio(0x211332,{pitch:.12,yaw:-.1,dist:8,target:[0,1.65,0]},{power:1.1,fill:.46});
  const {root}=w;
  const orb=ball(root,mat(0x6925c7,{roughness:.22}),1.72,0,1.73,0,80);
  if(i===11){
    orb.material.dispose();
    orb.material=new T.ShaderMaterial({
      uniforms:{amount:{value:1}},
      vertexShader:'varying vec3 p,n;void main(){p=(modelViewMatrix*vec4(position,1.)).xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*vec4(p,1.);}',
      fragmentShader:'varying vec3 p,n;uniform float amount;void main(){float f=pow(1.-max(0.,dot(normalize(n),normalize(-p))),3.);vec3 c=mix(vec3(.045,.018,.12),vec3(.18,.87,1.),clamp(f*amount*3.7,0.,1.));gl_FragColor=vec4(c+vec3(.07,.023,.086)*(n.y*.5+.5),1.);\n#include <colorspace_fragment>\n}'
    });
    w.update=(t,u,b)=>{orb.material.uniforms.amount.value=b?u:0};
  }else{
    const point=lamp(root,0xffdcbf,38,0,3.51,2.87);
    if(i===13){
      const noise=rand(486);
      orb.material.bumpMap=texture((c,n)=>{
        for(let y=0;y<n;y++)for(let x=0;x<n;x++){
          const k=noise()*255;c.fillStyle='rgb('+k+','+k+','+k+')';c.fillRect(x,y,1,1);
        }
      },128,true);
      orb.material.color.set(0xdc8524);
    }
    w.update=(t,u,b)=>{
      point.position.x=2.96*sin(t*1.72);
      point.position.y=3.32+sin(t*2.12);
      orb.material.roughness=i===12?(b?.045+u*.59:1):b?.32:.06;
      if(i===13)orb.material.bumpScale=(b?.12:.56)*u;
      orb.rotation.y=t*.28;
    };
  }
  return w;
}
export const reflections=chapter(
  [mirror,['Make the mint frame shorter. Once the gold lamp is outside the picture, its reflection disappears too.',false,29]],
  [stride,['The boxes show steps along the ray. Bigger strides cross empty space faster, then smaller steps locate the post.']],
  [capture,['Slide the ball to one side to expose the green probe. The shiny surface borrows its panoramic view.',false,91]],
  [mirror,['The green bulb moves. Its saved reflection stays in the old place.',true,92]],
  [capture,['Move the ball toward a wall. Watch the reflected orange arch shift when the room’s size is taken into account.',false,93]],
  [mirror,
    ['Increase the mirror strength. Three colored columns extend into the floor.',false,82],
    ['Lower the frame. A ray that searches the whole scene can still find the lamp above the frame.',false,33],
    ['Lower the frame. The second check takes over when the gold lamp leaves the picture.',false,33],
    ['Look beneath the pillars. Combining samples turns scattered dots into a blurry reflection.',false,83],
    ['The green column stays sharp. Increase roughness to spread just the reflection.',true,81]
  ],
  [highlight,
    ['The surface tilts away from you near the outline. Watch the reflection become strongest there.',false,86],
    ['Follow the moving glint. More roughness makes it broader and dimmer.',true,32],
    ['Watch the flecks on the gold ball. Smoothing very small bumps keeps bright specks from flashing.',true,89]
  ]
);
