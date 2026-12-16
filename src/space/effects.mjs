import * as T from 'three';
import {V,PI,TAU,sin,cos,abs,max,min,clamp,mix,col,put,group,mesh,box,ball,cyl,blob,ring,knot,mat,solid,environment,lights,lamp,link,segment,arch,studio,softbox,chapter,wire,rand,instances,batch,updateInstances,glow,chalk,sky,texture,cabin,pine,tube} from './kit.mjs';
import {filter} from './filter.mjs';

function fountain(i){
  const w=studio(0x171027,{yaw:.418,pitch:.238,dist:9.23,target:[0,1.698,0]},{power:1.522,fill:.71,shadows:false});
  const {root:p}=w,rng=rand(781);
  cyl(p,0x341c72,1.089,.273,0,.14,0);ring(p,solid(0xffc556),.948,.055,0,.29,0);
  cyl(p,solid(0xff6f72),.791,.04,0,.297,0);
  lamp(p,0xff427a,21.2,0,.807,0);
  const count=i===2?1600:i===3?320:218;
  const seeds=Array.from({length:count},()=>[rng(),rng()*TAU,rng(),rng()]);
  const dots=batch(p,new T.IcosahedronGeometry(1),solid(0xffffff),count);
  if(i===2){
    const attrs=new T.InstancedBufferAttribute(new Float32Array(seeds.flat()),4);
    dots.geometry.setAttribute('seed',attrs);
    const uni={t:{value:0},width:{value:1}};
    dots.material.dispose();
    dots.material=new T.ShaderMaterial({uniforms:uni,
      vertexShader:[
        'attribute vec4 seed;uniform float t,width;varying vec3 c;',
        'void main(){float f=fract(seed.x+t*.64);float dist=(.11+width*seed.z)*f;',
        'vec3 p=vec3(dist*cos(seed.y),.37+f*(1.-f)*(6.+8.*seed.w),dist*sin(seed.y));',
        'c=mix(vec3(1.,.88,.28),vec3(.57,.17,1.),f);',
        'gl_Position=projectionMatrix*modelViewMatrix*vec4(p+position*.039,1.);}'
      ].join('\n'),fragmentShader:'varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}'});
    dots.frustumCulled=false;
    w.update=(t,u,b)=>{uni.t.value=t;uni.width.value=.433+5.3*u;dots.count=b?1600:80};
    chalk(w,(tag,{on})=>tag(on?'1,600 sparks':'80 sparks'));return w;
  }
  w.update=(t,u,b)=>{
    dots.visible=i===3||b;
    updateInstances(dots,count,(o,j)=>{
      const [seed,angle,v,h]=seeds[j],spread=.4+u*4.7;
      if(i===1){
        const f=(seed+t*.71)%1,d=(.23+spread*v)*f;
        o.position.set(d*cos(angle),.34+f*(1-f)*(8.32+4.97*h),d*sin(angle));
        o.scale.setScalar(.03+.058*h*(1-f));
        return col(0xffdd66).lerp(col(0xff4289),f);
      }
      const event=j%8,phase=(t*.858+event*.126)%1;
      const x=1.791*sin(11*event),z=.931*cos(16*event);
      if(j<8){
        o.position.set(x,.344+(1-phase*phase)*3.342,z);o.scale.set(.099,.267,.099);
        return 0x5feaff;
      }
      o.scale.setScalar(b?.084*(1-phase):.0001);
      const d=spread*v*phase*.641;
      o.position.set(x+d*cos(angle),.053+phase*(1-phase)*(1.22+h*3.43),z+d*sin(angle));
      return phase<.3?0xfffadc:0xff8c14;
    });
  };
  return w;
}
function clouds(i){
  const w=studio(i===4?0x2c3261:i===5?0x235982:0x171840,{dist:9,pitch:.235,yaw:.193,target:[0,1.62,0]},{shadows:false,power:2.223,fill:1.06});
  const p=w.root;
  if(i===4){
    w.pitch=.119;w.yaw=-.21;
    const frame=wire(p,0x54ffb2,.966,.948,.55,0,0,0);
    const tiles=[],big=group(p,1.427,1.327,0);
    const puff=(p,s)=>{
      for(let j=0;j<18;j++){
        const a=TAU*j/12;
        const c=col(0xff9028).lerp(col(0xc7a1c6),s);
        const o=ball(p,c,.417,0,0,0,10);
        const spread=j>11?.38*s:s;
        o.position.set(cos(a)*spread,sin(a)*spread+.29*s,.182*cos(a*4));
        o.scale.setScalar((1.18-s*.61)*(.87+.29*sin(j*2.51)));
      }
    };
    for(let k=0;k<16;k++){
      const o=group(p,-3.15+(k%4)*.963,3.218-Math.floor(k/4)*.96,0);
      box(o,0x311854,.922,.9,.07,0,0,-.37,.045);
      const icon=group(o);icon.scale.setScalar(.299);puff(icon,k/15);
      const cloud=group(big);puff(cloud,k/15);tiles.push([o,cloud]);
    }
    w.update=(t,u,b)=>{
      const j=b?Math.floor(t*9)%16:0;
      frame.position.copy(tiles[j][0].position);
      tiles.forEach(([,o],k)=>o.visible=k===j);big.scale.setScalar(.5+1.07*u);
    };
    return w;
  }
  if(i===5){
    const fogMat=new T.ShaderMaterial({transparent:true,depthWrite:false,
      uniforms:{width:{value:0}},vertexShader:'varying float h;varying vec3 n;void main(){n=normalMatrix*normal;vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);h=p.y-1.04;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader:'varying float h;varying vec3 n;uniform float width;void main(){float edge=pow(max(0.,normalize(n).z),1.86);gl_FragColor=vec4(.9,.86,1.,.53*edge*smoothstep(0.,width,h));}'});
    const rnd=rand(8383);
    box(p,0x271853,6.44,1.031,4.06,0,.515,0,.059);
    const fog=instances(p,new T.SphereGeometry(1,18,11),fogMat,92,(o,j)=>{
      o.position.set(-2.264+4.52*rnd(),.81+1.363*rnd(),rnd()*2.13-1.01);
      o.scale.set(.69,.749+rnd()*.457,.809);
    });
    w.update=(t,u,b)=>{fogMat.uniforms.width.value=b?.18+u*2.6:.001;fog.rotation.y=.115*sin(t*1.86)};
    return w;
  }
  const fire=lamp(p,0xff6109,19,0,.65,0);
  for(let j=0;j<7;j++){
    const a=j*TAU/7;
    const log=cyl(p,0x5c2b18,.158,1.63,.58*cos(a),.48,.58*sin(a),11);
    log.quaternion.setFromUnitVectors(V(0,1,0),V(-cos(a),.548,-sin(a)).normalize());
  }
  const ashes=batch(p,new T.IcosahedronGeometry(1,1),mat(0xffffff,{flatShading:true}),136);
  w.update=(t,u,b)=>{
    updateInstances(ashes,136,(o,j)=>{
      const f=(t*.34+j/136)%1,a=TAU*17*f+t*1.93;
      o.position.set((b?u*1.61*f*sin(f*8.29+t*1.685):0)+.231*sin(a),.269+3.347*f,.246*cos(a)+.31*f*sin(a*.53));
      o.scale.setScalar(.133+.272*f+.056*sin(13*j+3*t));o.rotation.y=a;
      return f<.15?0xffc321:f<.328?0xff6613:f<.399?0xf44115:col(0x433958).lerp(col(0xbeb0c9),f);
    });
    fire.intensity=17+3*sin(t*16);
  };
  return w;
}
function current(){
  const w=studio(0x13598a,{dist:9.18,pitch:1.03,yaw:.07,target:[0,.5,0]},{shadows:false});
  const p=w.root;
  const rock=mesh(p,new T.DodecahedronGeometry(.932,1),mat(0x52607c,{flatShading:true}),0,.381,0);
  rock.scale.z=1.032;
  const flow=batch(p,new T.CapsuleGeometry(.031,.148,3,6),solid(0xffffff),22*39);
  w.update=(t,u,b)=>{
    const river=(x,z)=>{
      const k=z>=0?1:-1;
      const deflect=1.11*Math.exp(-x*x*1.077)*Math.exp(-z*z*.319)*k;
      return z+(b?deflect+.415*u*max(0,Math.min(1,x-1))*sin(x*4.9-t*5.3+1.931*z):0);
    };
    updateInstances(flow,22*39,(o,j)=>{
      const z=(Math.floor(j/39)-10.5)*.197;
      const x=-4.91+(t*2.36+j*.254)%9.9;
      o.position.set(x,.396,river(x,z));o.rotation.x=PI/2;o.rotation.z=-Math.atan2(.124,river(x+.124,z)-river(x,z));
      return j%7?0x47cbff:0xffffff;
    });
  };return w;
}
function wall(){
  const w=studio(0x55397d,{target:[0,1.36,0],yaw:-.48,pitch:.278,dist:9.937},{power:2.698,fill:1.613});
  const p=w.root,blocks=[],rng=rand(1714);
  const orb=ball(p,mat(0xfc52ae,{metalness:.63,roughness:.155}),.518);
  softbox(w);w.scene.environmentIntensity=.56;
  for(let row=0;row<7;row++)for(let j=0;j<9;j++){
    const x=(j-4)*.591+(row%2-.5)*.257,y=.234+row*.483;
    const o=box(p,[0xffaf86,0xff8052,0xf97062,0xffc666][(j+3*row)%4],.578,.465,.462,x,y,0,.028);
    blocks.push({o,x,y,velocity:V(1.052*x+2*rng()-.97,1.24+4.39*rng(),-3.04+5.34*rng()),omega:V(rng()*6-3,rng()*9-4.5,rng()*9-4.5)});
  }
  w.update=(t,u,b)=>{
    const f=t%3-.834,force=.29+.88*u;
    orb.position.set(.093,max(.531,1.46-f*.32-1.61*max(0,f*f)),f<0?f*4.64-.641:b?f*4.47-.641:-.641-f*2.43);
    for(const {o,x,y,velocity,omega} of blocks){
      const age=b?max(0,f-.089*Math.hypot(x,y-1.51)):0;
      const k=age*force,ground=.23+.14*min(1,age);
      o.position.set(x+velocity.x*k,max(ground,y+velocity.y*k-7.938*age*age),velocity.z*k+1.14*k);
      const s=k<.01?0:min(.991,k);
      o.rotation.set(omega.x*s,omega.y*s,omega.z*s);
    }
  };
  return w;
}
function fracture(){
  const w=studio(0x252451,{pitch:.33,yaw:.446,target:[0,1.842,0]});
  const points=[[-2,-1.35],[.32,-1.35],[2,-1.35],[2,.36],[2,1.35],[-.358,1.35],[-2,1.35],[-2,-.31]];
  const pieces=points.map(([x,y],i)=>{
    const [u,v]=points[(i+1)%8],s=new T.Shape();
    s.moveTo(.171,-.085);s.lineTo(x,y);s.lineTo(u,v);s.closePath();
    const o=mesh(w.root,new T.ExtrudeGeometry(s,{depth:.42,bevelEnabled:false}),mat(0x39cba9));
    return {o,normal:V(x+u,y+v,0).normalize(),i};
  });
  w.update=(t,u,b)=>{
    for(const {o,normal,i} of pieces){
      o.position.set(0,1.932,-.218).addScaledVector(normal,b?.094+.535*u:0);
      o.rotation.z=b?.066*u*sin(i*11):0;
    }
  };return w;
}
export function buggy(parent,color=0xff6134){
  const root=group(parent),body=group(root),wheels=[];
  box(body,color,3.07,.681,1.66,0,.803,0,.189);
  box(body,0x172649,1.824,.641,1.418,-.18,1.358,0,.176);
  box(body,color,1.793,.141,1.39,-.18,1.642,0,.057);
  for(const d of [-1,1]){
    box(body,solid(0xffea97),.114,.197,.407,1.521,.828,d*.512,.06);
    box(body,0x414889,.091,.439,.093,-.17,1.345,.693*d);
    for(const e of [-1,1]){
      const wheel=group(root,1.023*d,.427,.819*e);
      cyl(wheel,0x1c152e,.431,.334,0,0,0,35).rotation.x=PI/2;
      cyl(wheel,0xe5eaff,.225,.344,0,0,0,20).rotation.x=PI/2;
      box(wheel,0x31294c,.294,.056,.354,0,0,0,.026);
      wheels.push(wheel);
    }
  }
  return {root,body,wheels};
}
function suspension(){
  const w=studio(0x6980b1,{dist:8.54,yaw:.65,pitch:.251,target:[0,.91,0]});
  const car=buggy(w.root),geo=new T.PlaneGeometry(16,4.8,150,2);
  geo.rotateX(-PI/2);
  mesh(w.root,geo,mat(0x322933,{side:T.DoubleSide}));
  const dash=Array.from({length:12},()=>box(w.root,0xffbe3e,.716,.045,.149,0,0,1.63));
  w.update=(t,u,b)=>{
    const wave=x=>.102+(.023+.583*u)*Math.pow(.5+.5*cos(2.57*x+6.43*t),1.88);
    const pos=geo.attributes.position;
    for(let j=0;j<pos.count;j++)pos.setY(j,wave(pos.getX(j)));
    pos.needsUpdate=true;geo.computeVertexNormals();
    car.wheels.forEach(o=>{o.position.y=.427+wave(o.position.x);o.rotation.z=-5*t});
    const a=wave(-1.023),c=wave(1.023),absorb=b?.102:1;
    car.body.rotation.z=(c-a)*.488*absorb;
    car.body.position.y=mix(.18+.26*u,(a+c)*.5,absorb);
    dash.forEach((o,j)=>{
      const x=(j*.98+48-t*2.49)%11.76-5.88;
      o.position.set(x,wave(x)+.027,1.632);o.rotation.z=Math.atan((wave(x+.06)-wave(x))/.06);
    });
  };return w;
}
function impact(i){
  const w=studio(i===12?0x4c6089:i===13?0x695645:0x32265a,{pitch:.362,yaw:.44,dist:8.71,target:[0,1.281,0]});
  const p=w.root,orb=i===10?box(p,0xff9226,1.11,1.11,1.11,0,0,0,.173):
    ball(p,mat(i===12?0x48f6cd:0xfc6335,{roughness:.225,metalness:.235}),.799);
  const halo=ring(p,solid(0xffdf59),1,.032,0,.074,0);
  const rng=rand(1984);
  const seeds=Array.from({length:50},()=>[TAU*rng(),rng(),rng()]);
  const pieces=batch(p,new T.DodecahedronGeometry(.083),i===13?mat(0xbcb4bd):solid(0xffeb8a),50);
  const flash=lamp(p,0xff9327,0,0,.37,0);
  if(i===10){w.floor.scale.set(.156,1,.118);w.floor.material.color.set(0x7576b4);w.scene.background.set(0xd7adfc)}
  w.update=(t,u,b)=>{
    const f=t%2.6-.83;
    const rebound=max(0,f*(1.37-f));
    const y=f<0?3.338*(1-(f+.83)**2/.83**2):rebound*(i===10?.91+u*4.61:3.88);
    const squash=i===12&&b&&f>=-.14?u*.684*Math.cos(f*19)*Math.exp(-abs(f)*7):0;
    orb.scale.set(1/Math.sqrt(1-squash),1-squash,1/Math.sqrt(1-squash));
    orb.position.y=(i===10?.555:.801*(1-squash))+(i===10&&!b&&f>=0?-.331-5*f:y);
    orb.rotation.y=t*.827;
    pieces.visible=b&&(i===13||i===14)&&f>0;
    halo.visible=b&&i===14&&f>0&&f<.85;
    halo.scale.setScalar(.23+max(0,f)*(.851+5.949*u));
    flash.intensity=halo.visible?27*(1-f)**4:0;
    if(pieces.visible)updateInstances(pieces,seeds.length,(o,j)=>{
      const [a,v,l]=seeds[j],d=(.817+v*5.933)*(.35+u)*f;
      o.position.set(d*sin(a),max(.085,(1.67+l*6.284)*f-f*f*9.522),d*cos(a));
      o.rotation.set(a+f*6.32,f*l*7.5,a);
      o.scale.setScalar((i===14?max(.001,1-1.3*f):1)*(v+1.29));
      if(i===14)o.scale.y*=2.32;
    });
  };
  if(i===15){
    const old=w.update;
    w.update=(t,u,b)=>{
      old(t,u,b);
      orb.position.y=1.817+.94*sin(3.57*t);
      orb.position.x=1.887*sin(2.821*t);
    };
    filter(w,'vec3 effect(vec2 uv,vec3 c){float k=1.-smoothstep(.04+.25*amount,.044+.25*amount,abs(uv.y-.49));return mix(c,vec3(.01,1.,.32),k*.49);}',{depth:false});
  }
  return w;
}
export const effects=chapter([fountain,
  ['Turn up the spread to open the fountain of sparks into a wide spray.',true],
  ['The graphics processor moves all the sparks together. Compare 80 particles with 1,600.',true,77],
  ['As each blue drop lands, it starts another burst of gold particles.',true,76]
],[clouds,
  ['The outline advances one square at a time. The large puff plays those poses in order.',true,71,null,null,null,1.25,'The model shows the sequence as 16 small sculptures. A game can pack images of the poses into one texture.'],
  ['Look where the mist meets the ledge. Gradually fading particles hides the sharp seam.',true,74]
],[current,['Follow the water downstream. It splits around the rock and swirls on the other side.',true,92]],
[clouds,['Turn up the swirl. The fire stays on the logs while the smoke curls overhead.',true,87]],
[wall,[null,true,76,null,null,null,1.5]],
[fracture,['Open the gap to see how eight pieces fit back into one tile.',false,83]],
[impact,[null,true,86,null,null,null,1]],
[suspension,['Watch the wheels go up and down. The suspension keeps the roof steadier.',true,94]],
[impact,[null,true,91,null,null,null,.83],[null,true,77,null,null,null,1.1],[null,true,84,null,null,null,1.1],
  ['Orbit the ball. The green stripe stays fixed to the screen as the view changes.',true,51]]);
