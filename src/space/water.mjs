import * as T from 'three';
import {V,PI,TAU,sin,cos,abs,max,min,clamp,mix,col,put,group,mesh,box,ball,cyl,blob,ring,knot,mat,solid,environment,lights,lamp,link,segment,arch,studio,softbox,chapter,wire,rand,instances,batch,updateInstances,glow,chalk,sky,texture,cabin,pine,tube} from './kit.mjs';
import {waves} from './weather.mjs';
import {filter} from './filter.mjs';

export function fish(p,x,y,z,s,tint){
  const o=group(p,x,y,z);
  o.scale.setScalar(s);
  ball(o,tint,.33,0,0,0,19).scale.set(1.68,.9,.61);
  cyl(o,tint,.31,.471,-.56,0,0,3,0).rotation.z=-PI/2;
  for(const d of [-1,1])ball(o,0x101326,.046,.327,.078,.163*d);
  return o;
}
function reef(i){
  const w=studio(0x015073,{yaw:.25,pitch:i===3?.51:.06,target:[0,1.29,0],dist:8.69,range:[.011,1.12]},{power:2.42,sky:0x7cecff,ground:0x14adbd,fill:1.42,shadows:false});
  const r=w.root;
  w.scene.fog=new T.FogExp2(0x046080,.067);
  const bottom=w.floor;
  const uni={clock:{value:0},power:{value:1}};
  bottom.material.dispose();bottom.material=new T.ShaderMaterial({uniforms:uni,
    vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:`
      varying vec3 p;uniform float clock,power;
      vec2 hash(vec2 a){return fract(sin(vec2(dot(a,vec2(127.1,311.7)),dot(a,vec2(269.5,183.3))))*43758.5);}
      void main(){
        vec2 uv=p.xz*1.46+sin(p.zx*4.+clock)*.13;
        vec2 q=floor(uv);float a=10.,b=10.;
        for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
          vec2 j=q+vec2(float(x),float(y));
          float r=length(j+.5+.39*sin(clock+6.28*hash(j))-uv);
          if(r<a){b=a;a=r;}else b=min(b,r);
        }
        float edge=pow(max(0.,1.-(b-a)),13.);
        vec3 color=vec3(.049,.44,.48)+vec3(.71,1.,.9)*edge*power;
        gl_FragColor=vec4(mix(color,vec3(.0,.077,.19),smoothstep(7.,22.,distance(p,cameraPosition))),1.);
        #include <colorspace_fragment>
      }`
  });
  const rnd=rand(834);
  instances(r,new T.IcosahedronGeometry(1,0),mat(0xffffff,{flatShading:true}),124,(p,j)=>{
    const side=j%2?-1:1;
    p.position.set(side*(2.66+3.4*rnd()),-.04,2.74-15*rnd());
    p.scale.set(.24+.91*rnd(),.23+1.48*rnd(),.658+.78*rnd());
    return [0x366c87,0x356181,0x225664][j%3];
  });
  for(let j=0;j<15;j++){
    const g=group(r,(j%2?-1:1)*(2.14+1.31*rnd()),0,.96-6.54*rnd());
    for(let k=0;k<4;k++){
      const x=rnd()-.5,h=.71+rnd()*1.52;
      tube(g,k%2?0xf66855:0xffb02a,[[0,0,0],[x*.89,h*.5,0],[x,h*.86,0],[x+.18,h,.07]],.067,8);
    }
  }
  const school=Array.from({length:18},(_,j)=>fish(r,0,.85+.081*j,1-j*.737,1.15-j*.013,[0xff6857,0xffbd3d,0xffe55e][j%3]));
  const bubbles=instances(r,new T.SphereGeometry(.035,8,6),solid(0xbef2ff,{transparent:true,opacity:.59}),138,p=>{p.position.set(11*rnd()-5.5,rnd()*5,2-12*rnd())});
  w.update=(t,u,b)=>{
    uni.clock.value=t;uni.power.value=i===3?(b?u*1.31:0):.23;
    w.scene.fog.density=i===4&&b?.027+.092*u:.019;
    bubbles.position.y=.49*sin(t*1.57);
    school.forEach((o,j)=>{
      o.position.x=2.26*sin(j*2.11+.71*t);o.rotation.y=.44*sin(t*3.48+j)+(cos(j*2.11+.71*t)<0?PI:0);
      o.position.y=.76+.094*j+.22*sin(j+t*2.16);
    });
  };return w;
}
function pool(i){
  const w=studio(0x92cff6,{yaw:.31,pitch:.29,dist:11.17,target:[0,1.32,0]},{pos:[-2,6,3]});
  const {root}=w;
  w.floor.material.color.set(0x9ee9ed);
  const plane=box(root,mat(0x089dd4,{transparent:true,opacity:.43,roughness:.13,depthWrite:false}),21,.023,23,0,1.24,0);
  for(let k=0;k<6;k++){
    const x=(k-2.47)*1.26;
    const post=group(root,x,0,0);post.rotation.z=-.18;
    cyl(post,0xb44d28,.23,3.11,0,1.55,0);
    for(let j=0;j<5;j++)cyl(post,0xffefbf,.239,.231,0,j*.56+.31,0);
    ball(post,0xffb533,.32,0,3.163,0);
  }
  if(i===5){
    const matrix={value:w.camera.matrixWorld};
    filter(w,`uniform mat4 worldMatrix;vec3 effect(vec2 q,vec3 base){
      vec3 p=(worldMatrix*vec4(at(q),1.)).xyz;
      float below=1.-smoothstep(1.18,1.24,p.y);
      vec2 shift=vec2(.058*amount+.011*sin(q.y*54.+3.*clock),.019*amount);
      return mix(base,readAt(q+shift),below);
    }`,{uniforms:{worldMatrix:matrix}});
  }else{
    const m=plane.material;
    plane.visible=false;w.floor.visible=false;
    const surface=new T.ShaderMaterial({
      uniforms:{strength:{value:1},t:{value:0},show:{value:1}},
      vertexShader:'varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader:`
        varying vec3 P;uniform float strength,t,show;
        void main(){
          vec3 v=normalize(P-cameraPosition);
          vec2 p=P.xz;float wave=sin(7.*p.x+t)*cos(p.y*9.-t);
          vec3 reflected=reflect(v,normalize(vec3(strength*.114*wave,1.,strength*.092*cos(12.*p.y+t))));
          vec3 c=vec3(.04,.36,.53)+.052*wave;
          for(int j=0;j<6;j++){
            float x=(float(j)-2.47)*1.26;
            float r=-P.z/reflected.z;
            vec3 hit=P+reflected*r;
            if(r>.0&&hit.y<3.17&&abs(hit.x-x-.18*hit.y)<.214){
              vec3 post=mix(vec3(.61,.086,.036),vec3(1.,.84,.61),step(.31,fract(hit.y*1.785)));
              c=mix(c,post,show*.68);
            }
          }
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`
    });
    const g=new T.PlaneGeometry(63,63,1,1);g.rotateX(-PI/2);g.translate(0,.005,0);
    mesh(root,g,surface);w.pitch=.19;w.target.y=.56;w.dist=11.12;
    w.update=(t,u,b)=>{surface.uniforms.show.value=+b;surface.uniforms.strength.value=u;surface.uniforms.t.value=t};
  }
  return w;
}
export function palm(r,x,y,z,s){
  const p=group(r,x,y,z);p.scale.setScalar(s);
  tube(p,0xb27242,[[0,0,0],[-.16,1,0],[-.21,1.67,0],[0,2.44,0]],.146,11);
  for(let k=0;k<7;k++){
    const branch=group(p,0,2.38,0);
    branch.rotation.y=k*TAU/7;
    for(let j=0;j<5;j++){
      const f=j/4;
      const leaf=box(branch,[0x12a259,0x23b940,0x88c829][k%3],.46,.104,.13+.346*sin(PI*f),.316+.316*j,.49*sin(.99*PI*f)-.36*f,0,.041);
      leaf.rotation.z=.86*cos(PI*f)-.36;
    }
  }
  return p;
}
function beach(i){
  const w=studio(0x78d2ed,{yaw:.38,pitch:.58,dist:10.5,target:[0,.68,0]},{power:3.04,fill:1.67});
  const r=w.root;
  w.floor.position.y=-1.05;
  const sand=box(r,0xffd181,26,.41,8.02,0,-.184,-2.668);sand.rotation.x=.094;
  palm(r,-1.71,.082,-.74,1.13);
  palm(r,-3.06,.18,-1.49,.75);
  const umbrella=group(r,1.01,.081,-1.05);
  cyl(umbrella,0xa06128,.049,1.93,0,.961,0);
  for(let j=0;j<10;j++){
    const shade=mesh(umbrella,new T.ConeGeometry(1.36,.62,4,1,true,j*.6284,.6284),mat(j%2?0xff3f53:0xffefb1,{side:T.DoubleSide}),0,1.79,0);
  }
  box(r,0xea503f,1.34,.049,.61,1.02,.14,-.64,.011);
  const sea=new T.PlaneGeometry(50,44,129,96);sea.rotateX(-PI/2);
  const m=new T.ShaderMaterial({uniforms:{u:{value:1},clock:{value:0},depth:{value:i===9},enabled:{value:1}},
    vertexShader:`
      varying vec3 p;uniform float u,clock,enabled;uniform bool depth;
      void main(){
        p=position;
        float z=.32*sin(p.x*1.61)+p.z;
        float swell=depth?-.032+u*.23:enabled*(sin(clock*2.42-z*2.51)*.19+.09)*u;
        p.y=-.259+swell+.034*sin(z*6.+clock*2.)+.041*cos(1.8*z+clock*1.63);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec3 p;uniform float u,clock,enabled;uniform bool depth;
      void main(){
        if(p.z < -5.4)discard;float h=p.z*.094+p.y+.224;
        float k=depth?enabled:1.;
        vec3 c=mix(vec3(.09,.82,.73),vec3(.006,.112,.52),smoothstep(.032,.63,h+k*u*.191)*k);
        c+=vec3(.06,.19,.16)*smoothstep(.72,1.,sin(p.z*18.+p.x*3.+clock*4.)*cos(1.32*p.x));
        if(!depth)c=mix(c,vec3(.95,1.,1.),1.-smoothstep(.008,.073,h));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`});
  const water=mesh(r,sea,m);
  water.castShadow=false;
  w.update=(t,u,b)=>{m.uniforms.u.value=u;m.uniforms.clock.value=b||i===9?t:0;m.uniforms.enabled.value=+b;if(i===9){w.yaw=-.53;w.pitch=.67;w.target.z=1.14}};
  return w;
}
function stream(){
  const w=studio(0x189faf,{pitch:.824,yaw:.26,target:[0,.166,0],dist:9.82});
  const {root}=w;
  box(root,0x38adba,11,.034,10,0,.075,0);
  for(const d of [-1,1]){
    box(root,0x86cd75,11,.42,2.1,0,.129,3.23*d,.26);
    for(let j=0;j<12;j++)if(j%3===1)pine(root,j-.65*9,.33,d*3.15,.43+.25*sin(j+2));
  }
  mesh(root,new T.DodecahedronGeometry(.81,0),0x745c62,0,.269,0);
  const fleet=batch(root,new T.ConeGeometry(.093,.416,4),solid(0xf7f1bb),95);
  w.update=(t,u,b)=>{
    updateInstances(fleet,95,(p,j)=>{
      const x=((j%19)*.57+t*1.56)%10.68-5.34,z=(Math.floor(j/19)-2)*.911;
      const d=z===0?1:Math.sign(z);
      const wave=b?d*1.39*u*Math.exp(-x*x*.75)*Math.exp(-abs(z)):0;
      p.position.set(x,.228,z+wave);p.rotation.z=-PI/2;p.rotation.y=Math.atan(1.48*x*wave);
    });
  };return w;
}
function wet(){
  const w=studio(0x212847,{pitch:.48,yaw:.61,dist:9.66,target:[0,.61,0]},{power:1.4,fill:1.1});
  softbox(w,1);w.scene.environmentIntensity=.86;
  const root=w.root,slabs=[];
  for(let j=0;j<54;j++){
    const x=(j%9-4)*.957+.44*(Math.floor(j/9)%2),z=(Math.floor(j/9)-2.51)*.744;
    const o=box(root,0xa3655c,.911,.29,.697,x,.161,z,.047);slabs.push(o);
  }
  w.update=(t,u,b)=>{
    slabs.forEach((o,j)=>{
      const v=b?clamp(u*1.41+.43*sin(j*4.24)-.17):0;
      o.material.color.copy(col(0xda805b)).multiplyScalar(1-.73*v);
      o.material.roughness=.96-.921*v;o.material.metalness=v*.43;
    });
  };
  return w;
}
function ripple(){
  const w=studio(0x272254,{pitch:.53,yaw:.56,dist:8.29,target:[0,.641,0]});
  const {root}=w;
  cyl(root,0x544a78,3.01,.68,0,.34,0,92);
  ring(root,0xc1c7fd,2.966,.061,0,.73,0);
  const drop=ball(root,mat(0x51ffff,{metalness:.62,roughness:.11}),.145);
  softbox(w,2);w.scene.environmentIntensity=.86;
  const g=new T.RingGeometry(.001,2.921,138,133);g.rotateX(-PI/2);
  const water=mesh(root,g,mat(0x36c6ea,{metalness:.63,roughness:.131}),0,.73,0);
  const p=g.attributes.position;
  w.update=(t,u,b)=>{
    const clock=t%2.7;drop.position.y=.66+3.11*(1-clock/.666)**2;
    drop.visible=clock<.666;
    for(let j=0;j<p.count;j++){
      const d=Math.hypot(p.getX(j),p.getZ(j)),v=d-(clock-.687)*1.79;
      p.setY(j,b&&clock>.66?u*.196*sin(v*13)*Math.exp(-v*v*1.87)/(1+d):0);
    }
    p.needsUpdate=true;g.computeVertexNormals();
  };return w;
}
export const water=chapter(
  [waves,
    ['Look at the repeating ridges. Mixing waves of different lengths breaks the pattern into smaller ripples.',true,92,null,null,null,1.25,'This scene sums waves directly to illustrate a spectrum. It does not compute a full FFT.'],
    ['Watch the boat tilt and rise. Increase the waves to bring their crests closer together.',true,61,'Calm water','Gerstner waves','Wave height']
  ],
  [reef,
    ['Follow the bright lines across the sand under the fish. They move as the surface focuses sunlight.',true,97],
    ['The closest fish stay colorful. The distant ones fade into blue as the water gets murkier.',true,65]
  ],
  [pool,['Follow the stripes through the waterline. Light bending at the surface makes the submerged posts look shifted.',true]],
  [waves,['Look for the white caps. Increase the foam to highlight the crests of the waves.',true,93]],
  [beach,['The line of white water moves over the sloping sand and then pulls back.',true,86]],
  [stream,['The arrows show local water directions. Follow the row that bends to pass the rock.',true,94]],
  [beach,['Look at the water close to the sand and farther out. The deeper parts turn blue.',true]],
  [pool,['Look under each post. Rougher water breaks the reflected stripes into moving fragments.',true,42]],
  [wet,['Water darkens the bricks and sharpens their reflections. Rotate the view to catch the highlights.',false,89]],
  [ripple,['A drop hits the surface. Follow the rings as they travel outward and get shallower.',true,91]]
);
