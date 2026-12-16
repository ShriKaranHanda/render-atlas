import * as T from 'three';
import {V,PI,TAU,sin,cos,abs,max,min,clamp,mix,col,put,group,mesh,box,ball,cyl,blob,ring,knot,mat,solid,environment,lights,lamp,link,segment,arch,studio,softbox,chapter,wire,rand,instances,batch,updateInstances,glow,chalk,sky,texture,cabin,pine,tube} from './kit.mjs';
import {filter} from './filter.mjs';
import {cloth} from './weather.mjs';

// A valley is built from full triangle meshes. Moving sideways reveals
// separate ridges, the river and trees that disappear into the fog.
export function evergreens(parent,places,tints=[0x205445,0x287b5c,0x429363]){
  const n=places.length,g=group(parent);
  const conifers=instances(g,new T.ConeGeometry(1,1,7),mat(0xffffff,{flatShading:true}),n*3,(p,k)=>{
    const j=k%3,index=Math.floor(k/3),[x,y,z,s]=places[index];
    p.position.set(x,y+(.76+j*.44)*s,z);p.scale.set((.628-.13*j)*s,s,(.628-.13*j)*s);
    return col(tints[index%tints.length]).multiplyScalar(1+.123*j);
  });
  const trunks=instances(g,new T.CylinderGeometry(.088,.113,1,6),mat(0x713e31),n,(p,k)=>{
    const [x,y,z,s]=places[k];p.position.set(x,y+s*.425,z);p.scale.setScalar(s);
  });
  return {g,conifers,trunks};
}
export function mountain(w,options={}){
  const {night=false,desert=false,snow=false}=options;
  const r=w.root,rnd=rand(39291);
  const shades=desert?[0xeda865,0xce6242,0x9f3f3e]:night?[0x513576,0x302862,0x181942]:[0x3d77a3,0x497b91,0x154366];
  const ridges=group(r),objects=[];
  for(let layer=0;layer<5;layer++){
    const y=layer*.56;
    const depth=-3-layer*5.8;
    const geo=new T.PlaneGeometry(86,8.4,142,16);geo.rotateX(-PI/2);
    const pos=geo.attributes.position,colors=[];
    for(let k=0;k<pos.count;k++){
      const a=pos.getX(k),z=pos.getZ(k),b=layer*5.72;
      const range=max(.08,1-abs(z*.22));
      const peaks=1.37+layer*.94+2.11*sin(a*.341+b)+.75*sin(1.02*a+b*3.89)+.5*sin(a*2.5);
      const h=max(-.68,range*(peaks*min(1,abs(a+.63*sin(b))*.32)+layer*.44)-.9+(rnd()-.5)*.62);
      pos.setY(k,h);
      const color=col(shades[(layer+1)%3]).multiplyScalar(.74+.31*rnd());
      if(h>4.09+.79*sin(a*.71)&&!desert)color.lerp(col(night?0x8685c2:0xffe9f2),.91);
      colors.push(...color.toArray());
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
    const rock=mesh(ridges,geo,mat(0xffffff,{vertexColors:true,flatShading:true,side:T.DoubleSide}),0,0,depth);
    rock.castShadow=false;objects.push(rock);
  }
  const top=desert?0xea8454:night?0x211f45:0x3f93b8;
  const lake=box(r,mat(top,{roughness:.24}),116,.1,85,0,-.21,-2);
  lake.castShadow=false;
  const bank=box(r,desert?0xe59459:night?0x212659:snow?0xd1e6fa:0x489059,11.55,.43,2.82,0,-.071,.79,.24);
  if(!desert){
    const people=[];
    for(let j=0;j<48;j++){
      const x=(rnd()>.48?-1:1)*(2.92+3.14*rnd()),s=.47+.62*rnd();
      people.push([x,.114,.19+1.66*rnd(),s]);
    }
    if(!options.bare)evergreens(r,people,night?[0x172548,0x173052,0x183662]:snow?[0x568f92,0x3c687a,0x326776]:undefined);
  }else{
    for(let k=0;k<16;k++){
      const x=-5.3+rnd()*10.6,s=.2+.66*rnd();
      const cactus=group(r,x,.11,rnd()*1.28);
      if(abs(x)<1.51)cactus.visible=false;
      mesh(cactus,new T.CapsuleGeometry(.135,1.56,4,7),0x6f8e3b,0,.9,0);
      for(const d of [-1,1]){
        segment(cactus,0x688c47,[0,.68+d*.19,0],[d*.4,.68+d*.19,0],.091);
        mesh(cactus,new T.CapsuleGeometry(.091,.51,4,7),0x688c47,d*.4,.934+d*.19,0);
      }cactus.scale.setScalar(s);
    }
  }
  return {ridges,bank,lake};
}
export function stars(r,n=1500){
  const rnd=rand(812);
  const points=Array.from({length:n},(_,j)=>{
    const a=rnd()*TAU,b=rnd()*1.54;
    return V(55*cos(b)*sin(a),55*sin(b),55*cos(b)*cos(a));
  });
  const geo=new T.BufferGeometry().setFromPoints(points);
  const o=put(r,new T.Points(geo,new T.PointsMaterial({color:0xfff2cf,size:.329,fog:false})));
  return o;
}
export function valley(i){
  const night=i===14||i===15,desert=i>=19,storm=i===16||i===17,evening=i===10||i===1||desert;
  const w=environment({yaw:.11,dist:9.61,pitch:.091,target:[0,1.51,-.81],range:[0,1.04],limit:1.23,fov:37});
  const {root}=w;
  const {key,hemi}=lights(w,{shadows:true,pos:[-4,8,-2],power:2.72,fill:1.87,size:8});
  const bg=sky(w,0xffe19f,0x1681ff,0xffdb95);
  const clear=[2,3,4,5,6,8,10,11,14].includes(i);
  const terrain=mountain(w,{night,desert,snow:storm,bare:clear});
  terrain.bank.visible=!clear;
  if(clear)terrain.lake.material.color.set(night?0x1a295a:0x2b83bd);
  if([2,3,11,14].includes(i)){w.target.y=2.64;w.pitch=.015;w.range=[-.09,.81];w.yaw=.26}
  if(i===3||i===14){w.target.y=3.67;w.pitch=-.061;w.camera.fov=41}
  if(i===4){w.pitch=.32;w.dist=12;w.target.z=-7.8;w.yaw=-.32}
  if(i===5||i===6||i===15){
    const tower=group(root,i===6?1.54:-1.17,-.1,0);
    cyl(tower,0x14304e,1.46,.58,0,.24,0,9,1.14);
    for(let k=0;k<5;k++)cyl(tower,k%2?0xec452f:0xffedc9,.58-k*.052,.574,0,.79+k*.57,0,16,.53-k*.052);
    cyl(tower,0x2e275f,.53,.13,0,3.43,0);cyl(tower,solid(0xfffa9f),.33,.49,0,3.72,0);
    cyl(tower,0xc93227,.51,.38,0,4.123,0,8,0);
    glow(tower,0xffbe53,3.19,0,3.73,.28);
    w.yaw=i===5?-.22:.37;w.pitch=i===5?.133:.34;w.target.y=1.94;
  }
  if([7,8,9].includes(i)){
    for(let k=0;k<5;k++)arch(root,i===8?0x31628b:0xc89d91,1.26,1.49,.29,.39,.19,.13,.64-k*2.59);
    if(i===7)for(const d of [-1,1]){
      for(let k=0;k<4;k++){
        const z=1.41-2.41*k;
        ball(root,solid(0xffba56),.137,d*1.36,.67,z);
        glow(root,0xff7226,1.71,d*1.36,.67,z);
      }
    }
    w.yaw=i===7?-.06:i===8?.66:.39;w.pitch=i===8?.436:.076;w.dist=i===7?6.83:9.6;
  }
  if(i===10){
    const boat=group(root,-.72,-.054,.72);
    cyl(boat,0x3d1c30,.63,.41,0,.15,0,12,.99).scale.set(1.58,1,.61);
    cyl(boat,0x341831,.036,2.55,0,1.42,0);
    const sail=new T.BufferGeometry();sail.setAttribute('position',new T.Float32BufferAttribute([-.063,.43,0,-1.32,.43,0,-.063,2.63,0],3));sail.computeVertexNormals();
    mesh(boat,sail,mat(0xffbd65,{side:T.DoubleSide}));boat.rotation.y=-.46;
    w.yaw=-.079;w.dist=8.99;
  }
  if(i===12){w.pitch=.53;w.dist=7.71;w.yaw=.49;w.target.z=.71;w.target.y=.84}
  if(storm)w.yaw=i===17?.39:-.28;
  const starsAtNight=night?stars(root,6480):null;
  const hut=cabin(root,i===9||i===10?-2.02:-1.15,.15,.526,.92,night?0x854861:0xe66c36,night?0x383069:0x71423c);
  hut.rotation.y=.34;
  if(![1,12,16,17].includes(i))hut.visible=false;
  if(i===14)terrain.ridges.position.z=-7;
  if(night&&hut.visible)glow(root,0xff9137,2.47,-.78,1.14,1.62);
  const fog=group(root);
  if(i>=5&&i<=8){
    // Stacked translucent layers let the learner look down into the mist.
    const m=solid(0xb5e3ff,{transparent:true,depthWrite:false,opacity:.089,side:T.DoubleSide});
    for(let j=0;j<22;j++){
      const layer=mesh(fog,new T.PlaneGeometry(32,32),m,0,.08+j*.128,-9.41);layer.rotation.x=PI/2;layer.castShadow=false;
    }
    const clusters=batch(root,new T.BoxGeometry(1,1,1),solid(0x9ee0ea,{transparent:true,depthWrite:false,opacity:.14}),540);
    clusters.castShadow=false;
    const pools=Array.from({length:13},(_,j)=>{
      const spot=glow(root,j%3?0x93baff:0xf4cb88,8.7,sin(j*5)*6.22,1.521+.91*cos(j),-j*.87);
      return spot;
    });
    w.mist=(t,u,b)=>{
      fog.visible=i===6||i===5&&b||i===7||i===8&&!b;
      fog.scale.y=i===5?.3+u*1.13:i===6&&b?1.13-u*.82:1;
      m.opacity=i===6&&b?.059:i===7?.012+.076*u:.087;
      pools.forEach((o,j)=>{
        o.visible=i===7&&b;o.position.x=6.2*sin(j*5+.3*t);o.material.opacity=.13+u*.69;
      });
      clusters.visible=i===8&&b;
      if(clusters.visible){
        const n=4+Math.floor(6*(1-u)),levels=4;
        updateInstances(clusters,n*n*levels,(o,k)=>{
          const x=(k%n+.5)/n-.5,z=((k/n|0)%n+.5)/n-.5,y=Math.floor(k/n/n);
          o.position.set(12*x,.53+y*.81+.64*cos(8*x+1.69*z+t),z*9-1.97);
          o.scale.set(11.74/n,.77,8.68/n);return col(0x99e1ff).multiplyScalar(1+.8*sin(k*.42+t));
        });
      }
    };
  }
  const shafts=group(root);
  if(i===9||i===10){
    const source=V(2.39,7.7,-6.4);
    for(let j=0;j<9;j++){
      const m=new T.ShaderMaterial({
        transparent:true,depthWrite:false,blending:T.AdditiveBlending,
        uniforms:{color:{value:col(i===10?0xff8334:0xffe8ba)},amount:{value:.2}},
        vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:'varying vec2 v;uniform float amount;uniform vec3 color;void main(){gl_FragColor=vec4(color,amount*smoothstep(0.,.16,v.y)*(1.-smoothstep(.84,1.,v.y)));\n#include <colorspace_fragment>\n}'
      });
      const o=segment(shafts,m,[0,0,0],source,.1);
      o.geometry.dispose();o.geometry=new T.CylinderGeometry(.032,.33+.37*cos(j*2)**2,1,24,14,true);
    }
    w.shafts=(t,u,b)=>{
      shafts.visible=b;
      shafts.children.forEach((o,j)=>{
        const reach=i===9?1.36:.41+u*2;
        o.move([(j-4)*reach-2.51+.546*sin(1.3*t),-.41,-3.63+cos(j*4)*1.4],source);
        o.material.uniforms.amount.value=i===9?.205*u:.21;
      });
    };
  }
  if(i===11||i===12||storm||i===10){
    const rnd=rand(864);
    const clouds=instances(root,new T.IcosahedronGeometry(1,1),mat(0xffffff,{flatShading:true,roughness:.94}),93,(p,j)=>{
      const a=j%3;
      p.position.set([-5.42,.211,5.33][a]+3.17*(rnd()-.5),3.71+.7*rnd(),-3.57-2.4*rnd());
      p.scale.set(.61+rnd(),.432+rnd()*.56,.69+rnd());
      return i===10?0xe88791:0xffffff;
    });
    const shade=blob(root,0,.168,.724,11.92,9.4,.8);
    w.clouds=(t,u,b)=>{
      clouds.position.x=.91*sin(t*.76);
      clouds.scale.y=i===11&&b?.55+.73*u:1;
      clouds.position.y=i===11?4.1-4.1*clouds.scale.y:0;
      clouds.scale.z=i===11&&!b?.016:1;
      clouds.castShadow=i===12&&b;
      clouds.material.color.set(storm&&b?0x626585:i===10?0xbf7865:0xfffaff);
      shade.visible=i===12&&b;shade.position.x=5.14*sin(t*.67);shade.material.uniforms.amount.value=u;
    };
  }
  if(storm||i===19){
    const n=618;
    const drops=batch(root,new T.IcosahedronGeometry(1,0),solid(0xfff7e8),n);
    drops.castShadow=false;drops.frustumCulled=false;
    const rnd=rand(31),data=Array.from({length:n},()=>[rnd()*14-7,rnd(),rnd()*13-7,rnd()]);
    w.storm=(t,u,b)=>{
      const snow=i===17&&b,dust=i===19;
      drops.visible=i===17||b;if(!drops.visible)return;
      drops.material.color.set(dust?0xffc264:0xd4ebff);
      updateInstances(drops,Math.round(n*(.15+.85*u)),(p,k)=>{
        const [x,y,z,v]=data[k];
        const speed=dust?.074:snow?.27:1.45;
        p.position.set(x+(dust?sin(t+v)*2.4:snow?.74*sin(2*t+v*TAU):.13*cos(t)),7.09*(1-(y+t*speed*(.69+.53*v))%1),z);
        if(dust||snow)p.scale.setScalar(.018+v*.041);else{p.scale.set(.01,.168,.01);p.rotation.z=-.22}
      });
    };
  }
  if(i===20)filter(w,'vec3 effect(vec2 q,vec3 c){float air=(1.-smoothstep(.27,.86,q.y));return readAt(q+vec2(sin(q.y*159.+clock*8.+sin(q.x*8.+clock)),cos(q.x*48.+clock*6.))*amount*.032*air);}',{depth:false});
  w.scene.fog=new T.FogExp2(0xffdaab,.044);
  w.update=(t,u,b)=>{
    const level=i===1?u:.38;
    const fog=w.scene.fog;
    bg.sun.value.set(.18,i===1?.065+u*.25:i===14?.31:i===11?.39:i===3?.34:.162,-1).normalize();
    bg.size.value=night?.068:evening?.092:.058;
    const lower=night?0x402266:i===7?0x3c3485:evening?0xffb168:0xffebce,upper=night?0x03031e:evening?0x962864:0x1488f9;
    bg.low.value.set(lower);bg.high.value.set(upper);bg.glow.value.set(night?0xa9ccff:0xffdb86);
    if(i===1){
      bg.high.value.set(0x3968dc).lerp(col(0x1c95f9),level);
      bg.low.value.set(0xff7341).lerp(col(0xffebd2),level);
      if(!b){bg.high.value.set(0x75a9e4);bg.low.value.copy(bg.high.value);bg.glow.value.set(0)}
    }else if(i===2){
      bg.high.value.set(0x04081e).lerp(col(0x2086f0),b?u:0);bg.low.value.set(0x242038).lerp(col(0xfeb057),b?u:0);
    }else if(i===3){
      bg.glow.value.multiplyScalar(b?1+u*1.62:.51);bg.high.value.lerp(col(0xfde8d6),b?.67*u:0);
    }
    fog.color.copy(bg.low.value);fog.density=i===4?(b?.01+u*.08:0):i===3&&b?.023+.041*u:night?.026:.034;
    key.intensity=night?(i===15&&b?3.64*u:.34):storm&&b?.59:2.93;
    key.color.set(night?0x809cff:evening?0xffb989:0xffe5d5);
    hemi.color.set(night?0x7589ea:storm&&b?0x8091d7:0xfffaf6);hemi.intensity=night?.83:1.76;
    if(starsAtNight){starsAtNight.visible=i===15||b;starsAtNight.geometry.setDrawRange(0,i===14?Math.floor(6350*u):1350);starsAtNight.rotation.y=t*.011}
    if(i===7){key.intensity=1.01;hemi.intensity=.71;fog.density=.062;bg.glow.value.set(0x491463)}
    if(i===19&&b){fog.density=.034+.059*u;fog.color.set(0xf8b25c)}
    if(i===16&&b){fog.density=.037+.053*u;bg.low.value.set(0xc1d9f9);bg.high.value.set(0x333866)}
    w.clouds?.(t,u,b);w.shafts?.(t,u,b);w.mist?.(t,u,b);w.storm?.(t,u,b);
  };
  return w;
}

function globe(){
  const w=environment({bg:0x0b1232,dist:10.8,pitch:.28,yaw:.47,target:[0,1.17,0]});
  lights(w,{fill:1.51});
  const root=w.root;
  cyl(root,0x4f89a6,3.22,.34,0,-.19,0,96);
  for(let j=0;j<18;j++)pine(root,cos(j*.84)*2.29,0,sin(j*.84)*2.29,.34+.16*sin(j*.61));
  cabin(root,0,0,0,.79);
  const dome=group(root);
  mesh(dome,new T.SphereGeometry(3.21,28,12,0,TAU,0,PI/2),solid(0x68cbff,{side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.22}));
  mesh(dome,new T.SphereGeometry(3.22,20,8,0,TAU,0,PI/2),solid(0x91ceff,{wireframe:true,transparent:true,opacity:.46}));
  const sun=ball(root,solid(0xffe076),.283);
  glow(sun,0xffaf52,1.74,0,0,0);
  w.update=(t,u,b)=>{
    dome.visible=b;const a=.12+u*2.9;sun.position.set(3.14*cos(a),3.14*sin(a),0);
  };return w;
}
export const atmosphere=chapter(
  [valley,
    ['Raise the sun. The warm glow near the horizon changes as the light climbs.',false,22],
    ['Short wavelengths scatter strongly in air. Add more scattering and watch the dark overhead sky turn blue.',false,86],
    ['Look around the sun. Haze spreads its glare and softens the distant ridges.'],
    ['The farthest mountains fade before the nearest trees. Raise the haze to see how it separates the layers.',false,68],
    ['Raise the mist. The valley fills from the bottom while high peaks stay clear.',false,64],
    ['Look above the fog. The air becomes clearer with height, revealing distant ridges while the floor stays misty.'],
    ['Bright pockets move separately through the mist. Look past the cabin and watch the color change.',true],
    ['These boxes stand in for little volumes of air. Bigger cells make steps in the fog easier to see.',true],
    ['Move the view across the trees. In the mist you can see the path that light takes through the air.',true,84],
    ['Widen the fan of sunlight. The gaps between clouds produce alternating light and dark streaks.',true,68],
    ['Turn the clouds sideways. Thin shapes give way to clusters with depth and shaded undersides.',true,77],
    ['The trees stay still. Follow the cloud’s patch of shade as it moves over the ground.',true,86]
  ],
  [globe,['Orbit the miniature world. The curved shell shows where the sky surrounds the viewer.']],
  [valley,
    ['Add distant points of light above the ridges. Rotate the scene to see stars in other directions.',true,84],
    ['Raise the cool light. Notice the trees and roof become visible even though the sun is down.',false,96],
    ['Increase the storm. The sky darkens and rain starts to obscure the valley.',true],
    ['Compare long, fast drops with slow flakes that drift sideways.',true]
  ],
  [cloth,['Watch the anchored edge stay still while wind carries a wave to the free end of the flag.',true,77]],
  [valley,
    ['Fine particles drift in front of the cacti. Turn up the amount to fill the air.',true],
    ['Watch the edges of the cacti ripple. Hot air shifts the light reaching the camera.',true,85]
  ]
);
