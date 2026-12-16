import * as T from 'three';
import {V,PI,TAU,sin,cos,abs,max,min,clamp,col,group,mesh,box,ball,cyl,blob,ring,knot,mat,solid,environment,lights,lamp,link,segment,arch,studio,softbox,chapter,wire,rand,instances,batch,updateInstances,glow,chalk,sky,texture} from './kit.mjs';
import {filter} from './filter.mjs';
import {mirror} from './optics.mjs';
import {shadows} from './shadows.mjs';
import {lighting} from './lighting.mjs';

function dispatch(){
  const w=studio(0x071936,{dist:11.21,pitch:.42,yaw:-.52,target:[0,1.34,0]},{power:1.73,fill:1.08});
  const r=w.root;
  const chip=box(r,0x194a76,1.29,.49,4.46,-2.72,.39,0,.053);
  for(let j=0;j<14;j++)box(chip,0xe6b461,1.65,.26,.13,0,-.039,(j-6.5)*.293,.016);
  box(chip,0x0a263e,1.17,.32,4.38,0,.21,0);
  const accel=group(r,-2.72,.81,0);
  for(let k=0;k<9;k++)box(accel,solid(0x34e3c8),.99,.123,.31,0,0,(k-4)*.42,.024);
  const paths=[];
  const rng=rand(122);
  for(let j=0;j<26;j++){
    const a=V(-2.61,.87,4.14*(rng()-.5)),b=V(1.42+rng()*1.93,.46+2.66*rng(),3.91*(rng()-.5));
    const orb=ball(r,j%3?0xf76650:0x56ccfa,.224,...b.toArray(),14);
    const trace=link(r,0x3884c5,a,b,.008);
    const pulse=ball(r,solid(0xfff7ab),.075,...a.toArray(),9);
    paths.push({a,b,trace,orb,pulse});
  }
  w.update=(t,u,b)=>{
    accel.visible=b;
    paths.forEach((p,j)=>{
      p.trace.visible=p.orb.visible=p.pulse.visible=j<=2+u*23;
      p.pulse.position.copy(p.a).lerp(p.b,(t*(b?1.35:.408)+j*.727)%1);
    });
  };
  return w;
}
function query(){
  const w=studio(0x263259,{pitch:.48,yaw:.39,target:[0,1.28,0],dist:10.42},{power:1,fill:.91});
  const r=w.root,a=V(-2.31,.094,.53);
  const marker=cyl(r,solid(0x66ffbe),.359,.14,...a.toArray());
  const line=link(r,0x0fff94,a,[2,3,0]);
  const cube=box(r,0xf84f52,1.13,2.02,1.31,0,1.01,0,.043);
  const source=ball(r,solid(0xffdc55),.262);
  glow(source,0xffce55,2.31,0,0,0);
  const glowLamp=lamp(r,0xffa434,18,0,2,0);
  const bounds=new T.Box3().setFromObject(cube);
  let blocked;
  w.update=(t,u,b)=>{
    const p=source.position.set(2.41,2.87,u*6.77-3.91);
    glowLamp.position.copy(p);
    const hit=new T.Ray(a,p.clone().sub(a).normalize()).intersectBox(bounds,V());
    blocked=!!hit&&b;line.move(a,blocked?hit:p);
    marker.material.color.set(blocked?0x141728:0x51ffbf);
    line.material.color.set(blocked?0xff3838:0x28ffbd);
  };
  chalk(w,(tag,{on})=>tag(on?blocked?'Blocked':'Clear path':'No check'));
  return w;
}
function hierarchy(){
  const w=studio(0x132342,{pitch:.25,yaw:.4,dist:11.83,target:[0,1.67,0]});
  const r=w.root,sets=[];
  const ray=link(r,0xffed82,[-4.36,0,0],[4.36,0,0],.039);
  const outline=wire(r,0x88b3e0,7.93,3.87,2.67,0,2.01,0,.61);
  for(let j=0;j<4;j++){
    const center=V((j%2-.5)*4.05,1.12+Math.floor(j/2)*1.79,0);
    const material=mat([0x96f298,0xc2a1ff,0x63cbe7,0xff7c66][j]);
    const bound=wire(r,0x41ffd2,3.66,1.59,2.52,...center.toArray());
    const balls=group(r,...center.toArray());
    for(let k=0;k<12;k++)ball(balls,material,.335,(k%4-1.5)*.86,(k%2-.5)*.537,Math.floor(k/4)*.82-.82,18);
    sets.push({bound,material,center,base:material.color.clone()});
  }
  let skipped=0;
  w.update=(t,u,b)=>{
    ray.position.y=.41+u*3.19;outline.visible=b;skipped=0;
    for(const s of sets){
      const off=b&&abs(s.center.y-ray.position.y)>.795;
      if(off)skipped+=12;
      s.bound.visible=b;s.material.color.copy(off?col(0x3e4761):s.base);
      s.bound.material.color.set(off?0x71829c:0x50ffcd);
    }
  };
  chalk(w,tag=>tag(skipped+' of 48 skipped'));
  return w;
}
function chairs(){
  const w=studio(0xf6d09b,{dist:10.48,pitch:.58,yaw:.38,target:[0,.87,0]});
  const root=w.root;
  const model=group(root);
  box(model,0xe34734,1.02,.16,1.03,0,.71,0,.061);
  box(model,0xfe5429,1.02,.97,.135,0,1.24,-.44,.056).rotation.x=-.11;
  for(const x of [-.39,.39])for(const z of [-.37,.37])cyl(model,0x563453,.061,.746,x,.355,z,10).rotation.z=x*.23;
  const copies=Array.from({length:6},(_,j)=>{
    const o=group(root);o.add(model.clone());
    const guide=wire(o,0x004aa8,1.3,1.95,1.27,0,.93,0);
    return {o,guide};
  });
  model.visible=false;
  w.update=(t,u,b)=>{
    copies.forEach(({o,guide},j)=>{
      const spread=1.46+u*1.38;
      o.position.set((j%3-1)*spread,0,(j<3?-.5:.5)*spread);
      guide.visible=b;
      o.children[0].rotation.y=b?.58*u:0;
    });
  };
  chalk(w,(tag,{on})=>tag(on?'1 model × 6 placements':'6 separate models'));
  return w;
}
export function glass(i){
  const w=studio(0x4075b1,{yaw:.12,pitch:i===8?.063:.26,dist:8.21,target:[0,1.34,0],range:[.03,.96],limit:1.04},{power:2.91,fill:1.72});
  const r=w.root;
  const colors=[0x3177dc,0xfee990];
  for(let j=0;j<31;j++)box(r,solid(colors[j%2]),.583,12,.19,(j-15)*.58,2.5,-2.76);
  const uniforms={tint:{value:.66},opaque:{value:0}};
  const material=new T.ShaderMaterial({uniforms,
    vertexShader:'varying vec3 N,P;void main(){N=normal;P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}',
    fragmentShader:`
    varying vec3 N,P;uniform float tint,opaque;
    void main(){
      vec3 n=normalize(N),d=normalize(P-cameraPosition);
      vec3 inside=refract(d,n,.74);
      vec3 exitNormal=normalize(n-2.*dot(n,inside)*inside);
      vec3 outgoing=refract(inside,-exitNormal,1./.74);
      vec3 hit=P+inside*(-2.78*dot(n,inside));
      float back=(-2.665-hit.z)/min(-.001,outgoing.z);
      vec3 q=hit+outgoing*back;
      float stripe=step(.5,fract((q.x+.29)/1.16));
      vec3 c=mix(vec3(.99,.808,.274),vec3(.032,.185,.718),stripe);
      if(q.y<0.)c=mix(c,vec3(.07,.24,.49),.64);
      c*=mix(vec3(1.),vec3(.09,.8,.66),tint);
      c=mix(c,vec3(.1,.67,.62)*(.5+.36*n.y),opaque);
      c+=pow(max(0.,1.+dot(n,d)),2.)*vec3(.9,.95,1.);
      c+=vec3(1.)*pow(max(0.,dot(reflect(d,n),normalize(vec3(-.43,.69,.5)))),37.);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`});
  const center=V(0,1.6,0);
  const orb=ball(r,material,1.39,...center.toArray(),72);
  orb.castShadow=false;blob(r,0,.018,0,4.31,3.28,.49);
  const focus=group(r);
  const point=V(.71,.087,.86);
  const source=lamp(focus,0xffeb69,3,...point.toArray());
  glow(focus,0xffd94c,1.73,...point.toArray());
  for(let j=0;j<7;j++){
    const x=-.31+.85*cos(j*.898),z=.85*sin(j*.898);
    const entry=V(x,center.y+Math.sqrt(1.39**2-x*x-z*z),z);
    const start=entry.clone().add(V(-.83,2.1,-.65));
    link(focus,0xffef75,start,entry,.016);
    link(focus,0xffef75,entry,point,.014);
  }
  if(i===9){
    orb.material.transparent=true;orb.material.depthWrite=false;
    orb.material.fragmentShader=orb.material.fragmentShader.replace('vec4(c,1.)','vec4(c,.56)');
  }
  w.update=(t,u,b)=>{
    uniforms.opaque.value=i===8&&!b?1:0;
    uniforms.tint.value=i===8?u:.13;focus.visible=i===9&&b;source.intensity=.07+3.79*u;
  };
  return w;
}

// The rasterizer finds the first hit. From that real 3D surface the fragment
// shader samples a diffuse hemisphere and traces the next segment to a wall,
// the lamp or the sphere. Raising the sample count visibly reduces variance.
function sampling(i){
  const w=studio(0x1e2243,{pitch:.18,yaw:.33,target:[0,1.36,-.34],dist:9.69,limit:1.32},{shadows:false});
  const root=w.root;
  const uni={samples:{value:1},time:{value:0}};
  const make=(paint,striped=false)=>new T.ShaderMaterial({
    uniforms:{...uni,base:{value:col(paint)},striped:{value:striped}},
    vertexShader:'varying vec3 p,n;void main(){p=(modelMatrix*vec4(position,1.)).xyz;n=normal;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:`
      varying vec3 p,n;uniform int samples;uniform float time;uniform bool striped;uniform vec3 base;
      float seed;
      float random(){seed=fract(seed*1.0347+.276864);seed=fract(seed*126.1617);return seed;}
      void main(){
        seed=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
        vec3 N=normalize(n);
        vec3 a=normalize(cross(abs(N.y)>.96?vec3(1.,0.,0.):vec3(0.,1.,0.),N)),b=cross(a,N);
        vec3 accum=vec3(0.);
        for(int j=0;j<28;j++){
          if(j>=samples)break;
          float phi=6.283185*random(),r=sqrt(random());
          vec3 d=N*sqrt(1.-r*r)+r*(a*cos(phi)+b*sin(phi));
          vec3 origin=p+N*.012;
          vec3 limits=(mix(vec3(-3.3,0.,-2.5),vec3(3.3,4.5,3.1),step(vec3(0.),d))-origin)/d;
          float dist=min(limits.x,min(limits.y,limits.z));
          vec3 wall=origin+d*dist;
          vec3 bounce=vec3(.61,.44,.25);
          if(dist==limits.x)bounce=d.x<0.?vec3(.89,.06,.02):vec3(.022,.61,.72);
          if(dist==limits.y&&d.y>0.)bounce=length(wall.xz)<2.?vec3(2.84,2.71,2.5):vec3(.23,.26,.45);
          vec3 offset=origin-vec3(0.,1.36,0.);
          float hit=dot(offset,d);
          if(hit<0.&&dot(offset,offset)-hit*hit<1.84&&-hit<dist+1.)bounce*=.13;
          accum+=bounce;
        }
        float direct=max(0.,dot(N,normalize(vec3(-1.31,3.7,1.8)-p)));
        vec3 c=base*(.12+direct*.27+accum/float(samples));
        if(striped){c*=mix(.22,1.,step(.31,fract((p.y+p.x*.27)*3.)));
          c+=vec3(1.61)*pow(max(0.,dot(reflect(normalize(p-cameraPosition),N),normalize(vec3(-.24,.73,.62)))),89.);
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
  w.floor.visible=false;
  box(root,make(0xfeddb4),6.6,.21,5.59,0,-.105,.29);
  box(root,make(0xc74433),.23,4.49,5.6,-3.415,2.24,.28);
  box(root,make(0x069eab),.23,4.49,5.6,3.415,2.24,.28);
  box(root,make(0xfcd4ae),6.61,4.49,.19,0,2.24,-2.595);
  ball(root,make(i===10?0xf4b632:0xe67058,i!==10),1.36,0,1.36,0,64);
  w.update=(t,u,b)=>{uni.samples.value=i===10?(b?2+Math.floor(u*26):1):3};
  if(i===10)chalk(w,(tag,{on})=>tag(uni.samples.value+(on?' paths per pixel':' path per pixel')));
  else filter(w,`
    vec3 effect(vec2 q,vec3 base){
      vec3 sum=vec3(.0);float weight=0.;
      for(int j=0;j<24;j++){
        float a=2.4*float(j);
        vec2 k=q+texel*vec2(cos(a),sin(a))*sqrt(float(j))*(.24+amount*1.43);
        vec3 neighbor=readAt(k);
        float d=length(neighbor-base);
        float w=mix(1.,exp(-3.42*d),after);
        sum+=w*neighbor;weight+=w;
      }
      return mix(base,sum/max(.001,weight),.43+.57*amount);
    }`,{depth:false,enabled:b=>i===13||b});
  return w;
}
function ghost(){
  const w=studio(0x37295e,{pitch:.19,yaw:.24,dist:9.46,target:[0,1.18,0]});
  const r=w.root;
  const ballSet=[];
  const floor=blob(r,0,.013,0,3.62,2.95,.52);
  for(let j=0;j<6;j++){
    const m=mat(0xeba84e,{transparent:j>0,opacity:j?.36-j*.048:1,depthWrite:!j});
    const o=ball(r,m,1.17,0,1.183,0);o.castShadow=!j;
    ballSet.push(o);
  }
  w.update=(t,u,b)=>{
    ballSet.forEach((o,j)=>{o.position.x=2.87*u*sin(1.91*t-(b?0:j*.264));o.visible=!b||!j});
    floor.position.x=ballSet[0].position.x;
  };
  return w;
}
function importance(){
  const w=studio(0x252044,{pitch:.27,yaw:.42,dist:10.96,target:[0,1.41,0]},{power:1.61});
  const r=w.root,emitter=V(-1.41,.22,1.01);
  const panel=box(r,solid(0xffeb97),1,.15,1.32,.96,3.714,-.66);
  lamp(r,0xffbf64,9,.96,3.4,-.66);
  ball(r,solid(0xffffff),.18,...emitter.toArray());
  const paths=Array.from({length:28},()=>link(r,0x7bfeaa,emitter,[0,1,0],.017));
  let hits;
  w.update=(t,u,b)=>{
    hits=0;panel.scale.x=.23+4.16*u;
    paths.forEach((line,k)=>{
      const x=b?.96+.54*panel.scale.x*sin(k*7):-3.7+7.4*k/27;
      const z=-.66+(b?.62:1.87)*cos(k*2.4);
      const hit=abs(x-.96)<=panel.scale.x*.5&&abs(z+.66)<.66;if(hit)hits++;
      line.move(emitter,[x,3.64,z]);line.material.color.set(hit?0x6bffbc:0xfc4e42);
    });
  };chalk(w,tag=>tag(hits+' of 28 reach the lamp'));
  return w;
}
function noise(){
  const w=studio(0x12283f,{yaw:.46,pitch:.26,dist:9.13,target:[0,1.89,0]},{fill:.61});
  const r=w.root;
  ball(r,0x123b5a,1.951,0,1.971,0,64);
  const seeds=batch(r,new T.SphereGeometry(.061,8,6),solid(0xffdf6b),810);
  seeds.castShadow=false;
  let previous;
  w.update=(t,u,b)=>{
    const n=Math.floor(45+745*u);
    if(previous===n+(+b)*900)return;previous=n+(+b)*900;
    const rng=rand(12);
    updateInstances(seeds,n,(o,k)=>{
      const a=b?k*2.39996+.23*rng():rng()*TAU;
      const h=b?(k+.5)/n*2-1:rng()*2-1,d=Math.sqrt(1-h*h);
      o.position.set(1.973*d*cos(a),1.971+1.973*h,1.973*d*sin(a));o.scale.setScalar(.56+1.39*(1-u));
    });
  };
  return w;
}
export const rays=chapter(
  [dispatch,['Follow the yellow dots. The highlighted hardware illustrates faster ray checks. The speeds are illustrative.',true,72]],
  [query,['Move the light behind the obstacle. A clear path turns green. A blocked path stops at the surface.',false,48]],
  [hierarchy,['Raise the ray. Once it misses a group’s box, every object inside can be skipped. Watch the count.',false,74]],
  [chairs,['Change the spacing. The blue boxes mark six placements of the same chair.',false,68,null,null,null,1.25,'This is a picture of the two levels of a ray-tracing acceleration structure. The six chairs share mesh geometry.']],
  [()=>lighting[12].make(),['Trace a bounce off a colored surface. The wall’s color reaches the white sculpture.',false,84,'Single bounce','More bounces']],
  [()=>mirror(7),['Lower the frame. The reflected gold light survives because the ray can still find it outside the camera view.',false,25]],
  [()=>shadows[10].make(),['Red rays stop at the block. Widen the panel and more green rays reach the light.',false,92]],
  [glass,
    ['Watch the stripes bend through the ball. Increase the tint to see the color that the glass absorbs.'],
    ['Follow the yellow paths down through the glass. They converge in a bright patch beneath it.',false,85]
  ],
  [sampling,
    ['Each pixel samples one or more paths. Add more and the grain settles down.',false,85,null,null,null,1.25,'The rasterizer finds the first surface. A small shader then traces sampled paths to a second surface in this room.'],
    ['Smooth out the grain. Check which of the narrow stripes on the ball survive.',false,77]
  ],
  [ghost,['Old frames leave a trail if their positions do not line up. Increase travel to separate the copies.',true,94]],
  [sampling,['Blur everything and the stripes bleed together. Giving similar colors more weight helps keep their edges.',false,97]],
  [importance,['Green rays reach the panel. Aiming toward a small light wastes fewer samples.',false,42]],
  [noise,['Rotate the ball. The same number of dots can bunch together or spread over the surface.',false,47,null,null,null,1.25,'A jittered spiral on a sphere illustrates even coverage. It is a visual analogy for blue noise.']]
);
