import * as T from 'three';
import {V,PI,TAU,sin,cos,abs,max,min,clamp,mix,col,put,group,mesh,box,ball,cyl,blob,ring,knot,mat,solid,environment,lights,lamp,link,segment,arch,studio,softbox,chapter,wire,rand,instances,batch,updateInstances,glow,chalk,sky,texture,cabin,pine,tube} from './kit.mjs';
import {RectAreaLightUniformsLib} from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {island} from './island.mjs';
import {filter} from './filter.mjs';

// The four area-light lookup textures belong to the shared renderer.
// Three.js rebuilds all four on every call to init().
function ensureAreaLights(){
  if(!T.UniformsLib.LTC_FLOAT_1)RectAreaLightUniformsLib.init();
}

// Light transport is illustrated with controllable fill lights. The adjacent
// engine studies include independently rendered bounce-light references.
function atrium(i){
  const w=studio(0xede5d6,{yaw:i===14?-.21:.18,pitch:.31,dist:10.64,target:[0,1.44,0],limit:1.34},{shadows:true,power:3.1,fill:.41,pos:[-2.5,6,3.7]});
  const {root}=w;
  w.floor.scale.set(.159,1,.127);
  const left=box(root,0xca1c36,.2,4.28,5,-3.12,2.1,0);
  const right=box(root,0x01895a,.2,4.28,5,3.12,2.1,0);
  box(root,0xd8bda8,6.26,4.24,.2,0,2.1,-2.43);
  // Put two broad emitters against the side walls to mimic diffuse bounce.
  // Their extent keeps a nearby surface from blowing out at a single point.
  ensureAreaLights();
  function panel(hex,x){
    const light=put(root,new T.RectAreaLight(hex,0,4.9,4.14),x,2.11,0);
    light.lookAt(0,2.11,0);return light;
  }
  const warm=panel(0xff523e,-3.01),cool=panel(0x32ffc3,3.01);
  if(i===1||i===13){
    for(let j=0;j<6;j++)box(root,0xf3d6c0,.68,.52*(j+1),1.35,2.7-j*.557,.26*(j+1),-1.62,.025);
    cyl(root,0xffefe0,1.06,.55,-.54,.275,.36);
    knot(root,0xffefd8,1.286,-.54,1.786,.36);
    ball(root,0xffefd8,.56,1.46,.56,.71);
    const lines=group(root);
    for(const [a,b] of [[[-2.95,1.86,.48],[.36,.04,1.38]],[[.36,.04,1.38],[2.92,1.85,.93]],[[2.92,1.85,.93],[1.37,1.24,.62]]]){
      link(lines,0xfdd14e,a,b,.023);ball(lines,solid(0xffdd50),.074,...a);
    }
    link(root,0xffe679,[.09,4.22,.38],[-2.95,1.86,.48],.022).visible=i===13;
    w.update=(t,u,b)=>{
      lines.visible=i===13&&b;
      const first=i===13||b;
      warm.intensity=first?2.38*u:0;cool.intensity=b?1.92*u:0;
      w.hemi.intensity=.27+(b?.61*u:0);
    };
  }else{
    ball(root,0xfffbee,1.08,0,1.08,.37,64);
    for(let d of [-1,1]){
      cyl(root,0xf6eee6,.43,1.53,1.72*d,.765,-.67);
      ball(root,0xffefe6,.426,1.72*d,1.981,-.67);
    }
    const view=wire(root,0xfff652,1,4.17,5.2,0,2.11,0);
    const indicator=group(root,0,3.34,1.16);
    link(indicator,0xffce3b,[-2.8,.2,0],[-1.4,-.91,0]);
    link(indicator,0xffce3b,[-1.4,-.91,0],[-.63,-1.47,0]);
    w.update=(t,u,b)=>{
      view.visible=i!==14;view.scale.x=2.44+u*5.11;
      indicator.visible=i===12&&b;
      const visible=i===14||view.scale.x>6.08||i===11&&!b||i===12&&b;
      const sat=i===14?u:1;
      left.material.color.copy(col(0xe4ded6)).lerp(col(0xd31731),sat);
      right.material.color.copy(col(0xe4ded6)).lerp(col(0x099865),sat);
      warm.intensity=visible?1.86:0;cool.intensity=visible?1.86:0;
      const transfer=i!==14||b?sat:0;
      warm.color.copy(col(0xfff5e3)).lerp(col(0xff3214),transfer);
      cool.color.copy(col(0xfff5e3)).lerp(col(0x13ffa4),transfer);
    };
  }
  return w;
}

function lampStudy(i){
  const w=studio(0x252047,{yaw:i===3?.34:-.29,dist:10.54,target:[0,1.49,0],pitch:i===7?.095:.19},{power:1.24,fill:.71,sun:0x7294fa,ground:0x654091,pos:[-5,5,2]});
  const {root}=w;
  box(root,0x434275,42,8,.2,0,3.49,-2.84);
  box(root,0xbc816e,6.7,.24,3.97,0,1.08,0,.075);
  for(const d of [-1,1]){
    box(root,0x673d51,.33,1.13,3.4,d*2.99,.56,0,.036);
    for(let j=0;j<10;j++)box(root,0x554f88,.067,7,.056,(j+.54)*d*.62,3.49,-2.72);
  }
  for(let j=0;j<3;j++){
    const g=group(root,-2.04,1.33+.24*j,.8);
    g.rotation.y=.38*cos(j*2);
    box(g,[0xea6d52,0x7d6be1,0x55c2bb][j],1.28,.227,.94,0,0,0,.023);
    box(g,0xfce9c0,1.244,.155,.92,.03,0,.029);
  }
  const cup=group(root,.27,1.194,.52);
  cyl(cup,0xfff2e8,.297,.72,0,.36,0,42,.354);
  cyl(cup,0x451f1e,.323,.025,0,.719,0);
  ring(cup,0xfff2e8,.218,.064,.348,.423,0,false);
  cyl(root,0xff905e,.33,.61,2.54,1.51,-.67,16,.463);
  for(let j=0;j<7;j++){
    const a=TAU*j/7;
    const leaf=ball(root,0x32ac8a,.34,2.54+.32*sin(a),2.02,-.67+.31*cos(a),12);
    leaf.scale.set(.41,1.41,.58);leaf.rotation.z=-.77*sin(a);leaf.rotation.x=.71*cos(a);
  }
  const pendant=group(root);
  cyl(pendant,0x191627,.034,5,0,6,0);
  cyl(pendant,i===2?0xf5b242:0x52bcc9,.62,.43,0,3.51,0,48,.19);
  ball(pendant,solid(0xffedb2),.247,0,3.27,0);
  glow(pendant,0xff8c39,2.05,0,3.08,0);
  lamp(pendant,0xffdea1,9.3,0,3.07,0);
  const bounce=lamp(root,0xff6322,8.1,-1.67,.56,1.31);
  const glowSpot=glow(root,0xff812d,3.31,-1.67,.36,1.36);
  const bounceDot=ball(root,solid(0xffeb91),.07,0,.44,1.38);
  const rays=group(root);for(let k=0;k<9;k++){
    const a=TAU*k/9;link(rays,0xffc945,[0,0,0],[.73*sin(a),.51*cos(a),.34*sin(2*a)],.014);
  }
  w.update=(t,u,b)=>{
    const x=i===3?5*u-2.5:2.12*sin(t*1.58)*u;
    pendant.position.x=x;
    const current=i===3?!b:b;
    bounce.position.x=glowSpot.position.x=current?x:-1.68;
    rays.visible=i===7&&b;bounceDot.visible=i===7;
    bounceDot.position.x=bounce.position.x;
    rays.position.copy(bounceDot.position);rays.rotation.y=t;
    bounceDot.material.color.set(current?0xffdf60:0x8bc2ff);
  };
  return w;
}
function map(){
  const w=studio(0x23213d,{pitch:.72,yaw:.57,target:[0,.77,0],dist:10.36},{power:1.22,fill:.63});
  const {root}=w;
  box(root,0x956d67,6.2,.16,4.6,0,.02,0,.05);
  const floor=batch(root,new T.BoxGeometry(1,1,1),solid(0xffffff),64*48);
  const sconce=group(root,-1.42,0,-.78);
  cyl(sconce,0x665084,.57,.19,0,.204,0);
  cyl(sconce,0xc6a36d,.063,2.48,0,1.29,0);
  cyl(sconce,0xfdbd69,.72,.53,0,2.59,0,48,.44);
  ball(sconce,solid(0xffef9f),.256,0,2.27,0);
  glow(sconce,0xff963c,1.96,0,2.25,0);
  box(root,0x684cc7,.91,1.41,.91,1.31,.856,.73,.04);
  ball(root,0xec8e86,.57,.386,.694,-1.36);
  let previous=0;
  w.update=(t,u,b)=>{
    floor.visible=b;
    const nx=4*max(1,Math.round(16*u)),nz=nx*3/4;
    if(previous===nx||!b)return;previous=nx;
    updateInstances(floor,nx*nz,(o,k)=>{
      const x=6*((k%nx+.5)/nx-.5),z=4.47*((Math.floor(k/nx)+.5)/nz-.5);
      o.position.set(x,.11,z);o.scale.set(5.98/nx,.02,4.46/nz);
      const v=Math.exp(-.246*((x+1.42)**2+(z+.78)**2));
      return col(0x393556).lerp(col(0xffb444),v).lerp(col(0xffe9a2),v**7);
    });
  };
  return w;
}
function readings(i){
  const w=studio(0x222842,{yaw:.46,pitch:.32,dist:10.62,target:[0,1.51,0]},{power:2.13,fill:1.42});
  const {root}=w;
  box(root,0x141d36,6.51,.24,3.81,0,.11,0,.067);
  for(const d of [-1,1]){
    const color=d<0?0xff3a57:0x03f8bf;
    box(root,color,.16,3.44,3.75,d*3.18,1.9,0,.051);
    box(root,solid(color),.206,3.06,.056,d*3.18,1.9,1.881);
    lamp(root,color,2.28,d*2.94,1.38,-.84);
  }
  const orb=ball(root,0xfff3e4,.63,0,.94,.76);
  const points=batch(root,new T.SphereGeometry(1,12,9),solid(0xffffff),540);
  points.castShadow=false;
  const tint=x=>col(0xff143d).lerp(col(0xffead7),clamp(1+x*.44)).lerp(col(0x00feb0),clamp(x*.44));
  const floor=blob(root,0,.254,.76,2.6,2,.68);
  let cache;
  w.update=(t,u,b)=>{
    const n=i===5?max(2,Math.round(12-10*u)):Math.floor(3+u*6),layers=i===5||!b?1:Math.ceil(n*.62);
    const depth=i===5?1:Math.ceil(n*.64);
    const x=2.19*sin(t*1.72);orb.position.x=floor.position.x=x;
    orb.position.y=i===5?.94:1.35+.48*sin(t*3.44);
    if(cache!==n*10+layers){
      updateInstances(points,n*layers*depth,(p,k)=>{
        const x=5.4*((k%n)/(n-1)-.5),y=.59+2.61*Math.floor(k/n/depth)/max(layers-1,1);
        const z=depth===1?-.45:2.91*(Math.floor(k/n)%depth/(depth-1)-.5);
        p.position.set(x,y,z);p.scale.setScalar(depth===1?.152:.079);
        return tint(x);
      });cache=n*10+layers;
    }
    const bins=n-1;
    orb.material.color.copy(b?tint(Math.round((x/5.4+.5)*bins)*5.4/bins-2.7):col(0xf2e7ef));
  };
  return w;
}
function cache(){
  const w=studio(0x203161,{yaw:.47,pitch:.41,dist:10.73,target:[0,1.29,0]},{power:2.12});
  const {root}=w;
  box(root,0xe14a6a,.19,3.42,4.31,-2.94,1.7,0);
  box(root,0x152344,6.68,.19,4.52,0,.09,0,.087);
  const paths=[],node=V(-.26,1.97,0),point=ball(root,solid(0x5bffd2),.17,...node.toArray());
  const common=link(root,0x74ffd5,node,[-2.82,2.56,0],.028);
  for(let j=0;j<12;j++){
    const start=V(1.1+Math.floor(j/4)*.77,.34,j%4-.5*3);
    const s=ball(root,0xffe0a0,.161,...start.toArray());
    paths.push([s,link(root,0xffd684,start,node,.016),start]);
  }
  w.update=(t,u,b)=>{
    point.visible=common.visible=b;
    paths.forEach(([s,path,start],j)=>{
      s.visible=path.visible=j<=2+u*9;
      path.move(start,b?node:V(-2.82,1.65+.79*sin(j),.49*(j%4-1.5)));
    });
  };
  return w;
}

function patches(i){
  const w=studio(0x10182c,{yaw:.61,pitch:.47,dist:11.09,target:[0,1.44,0]},{power:2.6,fill:1.1});
  const {root}=w;
  const room=group(root);
  const palette=[0xe56245,0x38aab6,0xffdfac];
  box(room,palette[1],5,.1,4,0,0,0);
  box(room,palette[0],.1,4,4,-2.5,2,0);
  box(room,palette[2],5,4,.1,0,2,-2);
  const voxel=i===10;
  const tiles=batch(root,voxel?new T.BoxGeometry():new T.CylinderGeometry(.47,.47,.064,12),mat(0xffffff),1800);
  const sphere=ball(root,0xfff2d2,1.18,.21,1.21,.08);
  let cache;
  w.update=(t,u,b)=>{
    tiles.visible=b;room.visible=!b||!voxel;sphere.visible=!b||!voxel;
    const n=Math.round(4+13*(voxel?1-u:u));
    if(!b||cache===n)return;cache=n;
    const side=4/n;
    const count=3*n*n;
    const balls=[];
    if(voxel)for(let x=-1.26;x<1.27;x+=side)for(let z=-1.26;z<1.27;z+=side)for(let y=-1.26;y<1.27;y+=side){
      const d=Math.hypot(x,y,z);
      if(d<1.25&&d>1.23-side*1.52)balls.push([x+.21,y+1.21,z+.08]);
    }
    updateInstances(tiles,count+balls.length,(p,k)=>{
      const wall=Math.floor(k/n/n),x=(k%n+.5)/n-.5,y=((Math.floor(k/n)%n)+.5)/n-.5;
      if(wall===0){p.position.set(-2.39,2+4*y,4*x);p.rotation.z=PI/2}
      else if(wall===1)p.position.set(5*x,.092,4*y);
      else if(wall===2){p.position.set(5*x,2+4*y,-1.92);p.rotation.x=PI/2}
      else p.position.set(...balls[k-count]);
      p.scale.set((wall===1||wall===2?1.25:1)*side*.94,side*.94,side*.94);
      return col(wall<3?palette[wall]:0xffdfcb).multiplyScalar(.63+.33*cos(k*1.72)**2).lerp(col(0xff4928),max(0,-p.position.x)*.16);
    });
  };
  return w;
}

function shelter(i){
  const w=studio(0xb8cee1,{yaw:.62,dist:10.96,pitch:.23,target:[0,1.51,0],range:[.04,.89]},{sun:0xffede0,power:3.56,fill:.25,pos:[-1.24,8,-2.1]});
  const {root}=w;
  sky(w,0xffe8b6,0x489ffa,0xffdda7);w.scene.fog=new T.Fog(0xffdfa7,10.5,26);
  const rnd=rand(61);
  for(let k=0;k<20;k++)pine(root,rnd()*24-12,0,-5-rnd()*7,.83+rnd()*.94,0x388493);
  const roof=box(root,0xfb6248,5.46,.25,3.94,-.9,3.17,-.41,.05);
  for(const dx of [-3.29,1.4]){
    box(root,0xf0bc8d,.28,3.14,.31,dx,1.57,-2.08);
    if(dx<0)box(root,0xedbea2,.28,3.14,.31,dx,1.57,1.26);
  }
  ball(root,0xfff1d9,1.02,-.61,1.03,.09);
  const guide=link(root,0x009ee3,[.54,.12,1],[.54,2.51,1],.041);
  const point=ball(root,solid(0x77f6ff),.116,.54,2.51,1);
  const shade=blob(root,-.56,.02,0,6.85,5.69,.71);
  w.update=(t,u,b)=>{
    const reach=i===15?1:.28+.72*u;
    roof.scale.x=reach;roof.position.x=-3.47+2.57*reach;
    w.hemi.intensity=i===15?(b?.44+u*2.64:.11):i===16&&b?2.48-2.21*reach:1.88;
    w.hemi.color.set(0xade0ff);
    shade.visible=i===16&&b;shade.scale.x=reach;
    guide.visible=point.visible=i===17;
    const angle=b?1.24*reach:0;
    point.position.set(.54+sin(angle)*2.69,.12+cos(angle)*2.69,1);
    guide.move([.54,.12,1],point.position);
  };
  return w;
}
function studioOrbs(i){
  const w=studio(0x292344,{yaw:.17,pitch:.23,dist:8.66,target:[0,1.12,0]},{fill:.64,power:1.76});
  const {root}=w;
  const gold=mat(0xd6d4fe,{metalness:i===18?.18:.92,roughness:i===18?.49:.086});
  const silver=ball(root,gold,1.58,0,1.62,.01,80);
  if(i===18){
    silver.geometry.dispose();silver.geometry=new T.IcosahedronGeometry(1.54,6);
    silver.material.color.set(0xffb776);
    const source=lamp(root,0xffba43,14,0,1,1);
    const marker=ball(root,solid(0xffea8f),.112,0,1,1);
    const rays=instances(root,new T.CylinderGeometry(.016,.016,1,5),solid(0xffefb9,{transparent:true,opacity:.48}),100,(p,k)=>{
      const a=k*2.39996,h=2*(k+.5)/100-1,d=Math.sqrt(1-h*h);
      const dir=V(d*cos(a),h,d*sin(a));
      p.position.copy(dir).multiplyScalar(1.76);p.position.y+=1.62;
      p.quaternion.setFromUnitVectors(V(0,1,0),dir);p.scale.y=.39;
    });rays.castShadow=false;
    w.update=(t,u,b)=>{
      const angle=PI*(u-.5);
      source.position.set(2.16*sin(angle),2.3,2.16*cos(angle));
      marker.position.copy(source.position);
      rays.visible=b;
      w.hemi.intensity=b?1.53:.18;source.intensity=b?1:8;
      w.key.position.set(6*sin(angle),3,6*cos(angle));w.key.intensity=b?2.1:0;
    };
  }else{
    const evening=softbox(w,1),neutral=softbox(w,0);
    const bg=sky(w,0xf29b59,0x6953ac,0xffd987);
    w.scene.fog=new T.Fog(0xee9472,8,18);
    const light=lamp(root,0xff9a52,6,2.39,2.35,-1);
    w.update=(t,u,b)=>{
      const sunset=i===20||b;
      w.scene.environment=sunset?evening:neutral;
      w.scene.environmentRotation.y=i===19?u*TAU:1.52;
      w.scene.environmentIntensity=i===20&&b?.55+3.9*u:.77;
      bg.low.value.set(sunset?0xff9c66:0xe8edff);bg.high.value.set(sunset?0x54489f:0x6f849d);
      bg.glow.value.set(sunset?0xffda82:0x56586d);
      w.scene.fog.color.copy(bg.low.value);
      const a=i===19?(u-.5)*PI:1.26;
      bg.sun.value.set(sin(a)*.58,.106,-1).normalize();
      light.position.x=sin(a)*3.58;light.intensity=i===20&&b?21*u:1.28;
      w.key.intensity=i===20&&b?u*7:.45;
    };
  }
  return w;
}
function sunlight(i){
  const w=studio(0xb9c970,{dist:11.42,yaw:.45,pitch:i===21?.14:.52,target:[0,1.28,0]},{pos:[-2,6,4]});
  const {root}=w;
  const air=sky(w,0xffefcd,0x2c79ff,0xffd369);w.scene.fog=new T.FogExp2(0xcde9ff,.041);
  if(i===21){
    cabin(root,-.79,0,-.41,1.45,0xffbb4a,0x993142);
    for(let k=0;k<26;k++){
      const a=.2+k*2.39996;
      pine(root,cos(a)*9.28,0,-7.83+sin(a)*4.1,1+.47*sin(k*4),0x24785b);
    }
    pine(root,2.4,0,.1,1.41);
    pine(root,3.37,0,-1.6,.89);
  }else{
    for(let i=-2;i<=2;i++){
      const x=1.42*i;
      cyl(root,0xeae1b8,.26,2.42,x,1.21,-.43,14);
      cyl(root,0xf9cb86,.39,.25,x,2.43,-.43,12);
      ball(root,0xcd6544,.31,x,2.84,-.43);
      box(root,0xffe8bb,.83,.29,.83,x,.14,-.43,.024);
    }
  }
  const bulb=lamp(root,0xffe8b3,35,0,4.5,1.24);
  bulb.castShadow=true;bulb.shadow.mapSize.set(512,512);bulb.shadow.normalBias=.032;
  const marker=ball(root,solid(0xffed9c),.18);
  w.update=(t,u,b)=>{
    const changing=i===21&&b,level=changing?u:1;
    const angle=PI*.96*(u-.5);
    w.key.position.set(i===21?1.27:sin(angle)*8,1.52+(i===21?u:.32)*6,i===21?-4:3.2+cos(angle));
    air.sun.value.set(-.14,.024+.48*u,-1).normalize();
    air.high.value.copy(col(0x3d357f)).lerp(col(0x438afe),level);
    air.low.value.copy(col(0xfc7c43)).lerp(col(0xfff6d3),level);
    w.scene.fog.color.copy(air.low.value);
    w.key.color.copy(col(0xff6b32)).lerp(col(0xfff7df),level);
    w.hemi.color.copy(col(0x8976a4)).lerp(col(0xf1fdff),level);
    w.key.intensity=i===22&&!b?0:1.18+level*2.04;
    bulb.position.set(sin(angle)*3.53,3.51,1.6);
    marker.position.copy(bulb.position);marker.visible=bulb.visible=i===22&&!b;
  };
  return w;
}

function luminaire(i){
  const w=studio(0x24233d,{pitch:.27,yaw:i===23?0:.36,dist:10.16,target:[0,1.56,0]},{power:.23,fill:.64});
  const {root}=w;
  box(root,0x383753,46,12,.12,0,2.89,-2.21);
  w.floor.material.color.set(0xb6a2bb);
  if(i===23){
    const sources=[];
    for(let j=0;j<3;j++){
      const g=group(root,(j-1)*2.83,3.14,0);
      const tint=[0xff8b64,0x6ccfff,0xffdd58][j];
      const e=lamp(g,tint,17,0,-.13,0);
      const dot=ball(g,solid(tint),.161);
      const blade=box(g,solid(tint),1.84,.12,.77);
      const spot=put(g,new T.SpotLight(tint,37,7,.3,.18),0,0,0);
      spot.target=group(g,0,-3.01,0);
      const beams=[-1,1].map(d=>lamp(g,tint,7,d*.72,-.11,0));
      const housing=cyl(g,0xf18c38,.31,.53,0,.26,0,24,.24);
      cyl(g,0x726394,.025,3.5,0,1.88,0);
      ball(root,0xf7f2fa,.56,(j-1)*2.83,.57,-.71);
      sources.push((u,b)=>{
        const use=b&&j!==0;
        e.visible=dot.visible=!use;blade.visible=use&&j===2;
        spot.visible=housing.visible=use&&j===1;
        beams.forEach(x=>x.visible=use&&j===2);
        spot.angle=.132+.61*u;blade.scale.x=.34+u;
        beams[0].position.x=-.86*u;beams[1].position.x=.86*u;
        e.distance=4+4*u;
      });
    }
    w.update=(t,u,b)=>sources.forEach(f=>f(u,b));
  }else if(i===24){
    const front=box(root,solid(0xffe2a1),1,.14,.93,0,3.73,1.25);
    ball(root,mat(0x8581af,{metalness:.38,roughness:.22}),1.49,0,1.49,0,64);
    ensureAreaLights();
    const area=put(root,new T.RectAreaLight(0xffe592,6.8,4.1,.81),0,3.61,1.25);
    area.lookAt(0,1.22,0);
    const point=lamp(root,0xffdb86,21,0,3.53,1.25);
    w.update=(t,u,b)=>{
      front.scale.x=b?.27+5.48*u:.16;
      area.width=front.scale.x;area.intensity=29/area.width;
      area.visible=b;point.visible=!b;
    };
  }else{
    const fixture=group(root,0,3.7,0);
    cyl(fixture,0xe58b52,.44,.47,0,.23,0);
    glow(fixture,0xff9044,1.83,0,-.09,.05);
    cyl(fixture,solid(0xffd2a5),.36,.033,0,-.01,0);
    const spots=[];
    for(const d of [-1,1]){
      const s=put(fixture,new T.SpotLight(0xffad76,58,8,.31,.56),d*.09,-.04,0);
      s.target=group(root,0,0,0);spots.push(s);
    }
    const blinds=group(root,0,2.12,.23);
    const strips=Array.from({length:11},(_,j)=>box(blinds,0x6659a1,.082,.06,1.6,(j-5)*.19,0,0));
    if(i===26)spots.forEach(s=>{s.castShadow=true;s.shadow.normalBias=.005;s.shadow.mapSize.set(512,512)});
    w.pitch=.45;w.dist=9.95;w.target.y=1.64;
    w.update=(t,u,b)=>{
      blinds.visible=i===26&&b;
      strips.forEach((o,j)=>o.position.x=(j-5)*(.11+.25*u)+.087*sin(t*2));
      spots.forEach((s,j)=>{
        s.angle=i===26?.65:.38;
        s.target.position.x=i===25&&b?(2*j-1)*(.21+2.3*u):0;
      });
    };
  }
  return w;
}
function table(i){
  const w=studio(0x232033,{yaw:i===27?.45:-.24,pitch:.19,dist:9.34,target:[0,1.45,0]},{power:.18,fill:.47});
  const r=w.root;
  box(r,0x393152,14,7,.08,0,3.48,-2.11);
  box(r,0xa65c47,6.67,.21,3.41,0,.46,0,.056);
  for(let j=0;j<2;j++){
    const x=1.83+j*.13;
    box(r,j?0x715b96:0xb85741,1.46,.23,1.09,x,.68+.23*j,.09,.034).rotation.y=.31*cos(j*2);
  }
  const source=group(r,-1.95,2.51,.1);
  if(i===27){
    box(source,solid(0x32ffb8),.12,2.57,1.91,0,-.36,0).rotation.y=.37;
    glow(source,0x0eecaa,3.56,.06,-.36,.1);
    knot(r,0xffeece,1.25,.53,1.74,.23);
  }else{
    cyl(source,0x322239,.045,5,0,3.06,0);
    cyl(source,0xed5928,.81,.57,0,.414,0,48,.31);
    ball(source,solid(0xffe67a),.31);glow(source,0xff923c,2.79,0,-.025,0);
    const vase=group(r,.54,.55,0);
    ball(vase,0xffede2,.84,0,.81,0).scale.y=1.14;
    cyl(vase,0xffeee5,.38,.76,0,1.66,0,42,.29);
    ring(vase,0xffeee5,.297,.058,0,2.045,0);
    cyl(vase,0x653626,.258,.016,0,2.05,0);
    ring(vase,0xffeee5,.47,.093,.824,1.22,0,false);
  }
  const lampLight=lamp(r,i===27?0x2aff92:0xff9a31,18,-1.7,2.3,0);
  w.update=(t,u,b)=>{
    if(i===28)source.position.y=1.64+1.97*u;
    source.visible=i!==28||b;
    lampLight.position.x=i===29&&!b?2.8:-1.75;
    lampLight.position.y=source.position.y-.18;
    lampLight.intensity=i===28?17:i===27&&!b?0:.3+32.2*u;
  };
  return w;
}
function portrait(i){
  const w=studio(0x131626,{pitch:.09,yaw:-.25,target:[0,1.71,0],dist:i===32?9.84:7.51},{power:2.96,fill:.099,sun:0xffbda0,pos:[-5,2.21,2.65]});
  const r=w.root;
  w.scene.fog=new T.Fog(0x171327,7,15);
  // A ceramic owl makes the fill light easy to read in recessed eye sockets.
  const body=mat(0xb18fa8,{roughness:.52});
  cyl(r,0x36364c,.83,.45,0,.227,0);
  ball(r,body,1.056,0,1.42,0).scale.y=1.13;
  ball(r,body,1.21,0,2.37,0).scale.y=.821;
  for(const d of [-1,1]){
    cyl(r,body,.43,.84,d*.81,3.07,-.01,6,0).rotation.z=-d*.31;
    ball(r,0xded1ba,.51,d*.454,2.42,.823).scale.z=.54;
    ball(r,0xff962e,.34,d*.454,2.42,1.008).scale.z=.56;
    ball(r,0x191839,.217,d*.454,2.43,1.112).scale.z=.58;
    ball(r,0xfefdfb,.067,d*.454-.04,2.512,1.23);
    ball(r,0x58466d,.59,d*.82,1.43,.11).scale.set(.52,1.37,.7);
  }
  cyl(r,0xffac39,.184,.49,0,2.059,1.14,5,0).rotation.z=PI;
  const rim=lamp(r,0x2987ff,21,2.36,2.73,-.48);
  const fill=lamp(r,i===32?0xffe3bb:0x769aff,5,2.51,2.06,1.36);
  const card=box(r,solid(0xfff3db),.08,2.81,1.97,2.51,1.88,.51);card.rotation.y=-.57;
  w.update=(t,u,b)=>{
    rim.intensity=(b&&i!==32)?(i===30?33:71*u):0;
    fill.intensity=b&&i!==31?14.13*u:0;
    card.visible=i===32&&b;card.scale.setScalar(.34+u);
  };
  return w;
}

function portal(i){
  const w=studio(0x37456b,{yaw:i===33?.72:.46,pitch:.5,target:[0,1.56,0],dist:11.41},{power:1.95,fill:1.12});
  const r=w.root;
  if(i===33){
    box(r,solid(0xffeac3),7.46,4.82,.16,0,2.37,-2.14);
    const panels=[-1,1].map(d=>box(r,0x77415b,4.81,4.81,.21,d*3,2.36,-1.91));
    box(r,0x724562,8,1.14,.21,0,.53,-1.91);
    box(r,0x724562,8,1.18,.21,0,4.23,-1.91);
    const start=V(0,.141,1.94);
    ball(r,solid(0xffffbf),.135,...start.toArray());
    const paths=Array.from({length:22},()=>link(r,0xffab59,start,[1,1,0]));
    w.update=(t,u,b)=>{
      const extent=.37+2.53*u;panels.forEach((p,j)=>p.position.x=(j*2-1)*(extent+2.4));
      paths.forEach((line,j)=>{
        const x=(j/21*2-1)*(b?extent*.96:3.67);
        const y=2.28+sin(j*7)*(b?1.1:2.07);
        line.material.color.set(abs(x)<extent&&y>1.1&&y<3.64?0x37ffe5:0xff624a);
        line.move(start,[x,y,-1.773]);
      });
    };
  }else{
    const divider=box(r,0x705aba,.23,3.68,4.12,0,1.83,0);
    const warm=lamp(r,0xff822b,4,-1.03,1.65,0);
    ball(r,solid(0xffc14b),.33,-1.03,1.65,0);glow(r,0xff7722,2.48,-1.01,1.65,0);
    ball(r,0xffded9,.953,1.61,.957,0);
    const streak=link(r,0xffc73e,[-1.03,1.65,.13],[1.61,1.34,.13]);
    w.update=(t,u,b)=>{
      warm.intensity=35*u;warm.castShadow=b;
      streak.move([-1.03,1.65,.13],b?[-.12,1.56,.13]:[1.61,1.34,.13]);
      divider.material.color.set(b?0x6251ab:0xba635a);
    };
  }
  return w;
}
function lanterns(i){
  const w=studio(0x10142e,{yaw:.22,pitch:.31,target:[0,1.41,0],dist:10.89},{power:.54,fill:.97});
  const {root}=w;
  const count=i<=35?46:25,rnd=rand(76),items=[];
  const colors=[0xffac39,0xff664c,0x77d3ff,0x7e7cff,0xfc5ab5];
  for(let j=0;j<count;j++){
    const coord=V((rnd()-.5)*7.79,.61+rnd()*3.21,(rnd()-.5)*3.99);
    const color=colors[j%colors.length];
    const g=group(root,...coord.toArray());
    const bulb=ball(g,solid(color),.11,0,0,0,12);
    if(i>35)bulb.scale.y=1.47;
    const emission=glow(g,color,.99,0,0,0);
    const line=link(root,color,coord,[0,.1,0],.012);
    items.push({g,line,coord,emission,bulb});
  }
  for(let j=0;j<4;j++)lamp(root,colors[j],5.65,2.8*cos(j*1.77),1.49,1.68*sin(j*1.77));
  const cells=group(root),deep=group(root);
  if(i<=35)for(let j=0;j<5;j++)for(let k=0;k<3;k++){
    wire(cells,0x91c4fa,1.6,1.35,4.34,j*1.6-3.2,k*1.35+.71,0,.22);
    for(let d=-1;d<=1;d++)wire(deep,0x91c4fa,1.6,1.35,1.44,j*1.6-3.2,k*1.35+.71,1.44*d,.24);
  }
  const active=wire(root,0x5affbe,1.61,1.35,1,0,2.05,0);
  active.visible=i<=35;
  const point=ball(root,solid(0xffffff),.131,0,.13,0);
  const queries=[-1,0,1].map(d=>{
    const at=V(d,.19,1.42);return [box(root,solid(0xfbfffe),.26,.07,.26,...at.toArray()),link(root,0x6bffcc,at,[0,1,0],.031)];
  });
  if(i===38)filter(w,'vec3 effect(vec2 q,vec3 base){float r=hash(q+floor(clock*8.));return base*(1.+(r-.5)*mix(1.79,.36,amount)*(1.-.93*after));}',{depth:false,enabled:()=>true});
  let seen=0;
  w.update=(t,u,b)=>{
    const near=b&&i===34;
    cells.visible=!near;deep.visible=near;
    point.visible=i!==37;seen=0;
    active.position.x=i===35?1.6*(Math.round(4*u)-2):0;
    active.position.z=near?(Math.round(2*u)-1)*1.44:0;
    active.scale.z=near?1.44:4.34;
    point.position.x=active.position.x;point.position.z=active.position.z;
    const amount=i===37?Math.round(5+20*u):count;
    items.forEach(({g,coord,line,emission,bulb},j)=>{
      g.visible=j<amount;
      let selected=true;
      if(i===34||i===35&&b)selected=abs(coord.x-active.position.x)<1.81&&abs(coord.y-2.05)<1.56&&(!near||abs(coord.z-active.position.z)<1.53);
      if(i===36&&b)selected=(j+Math.floor(t*2))%count<=1+17*u;
      if(selected&&g.visible)seen++;
      line.visible=i<=36&&selected;
      line.move(coord,point.position);
      emission.visible=selected;bulb.material.color.set(selected?colors[j%5]:0x393357);
      g.position.y=coord.y+(i>=36?.18*sin(j+t):0);line.position.y+=.5*(g.position.y-coord.y);
    });
    queries.forEach(([o,line],j)=>{
      o.visible=line.visible=i===37;
      const k=(Math.floor(t*2)+(b?0:j*6))%amount;
      line.move(o.position,items[k].g.position);
    });
    if(i===37)seen=b?1:3;
  };
  if(i!==38)chalk(w,(tag)=>tag(seen+(seen===1?' light selected':' lights selected')));
  return w;
}
function meter(i){
  const w=studio(0x252c45,{dist:10.23,pitch:.33,yaw:i===40?-.94:-.42,target:[0,1.34,0]},{power:.14,fill:.155});
  const {root}=w;
  const card=box(root,0xf7f3ed,.13,3.86,4.39,1.3,1.89,0,.04);
  const bulb=group(root,-1.96,1.69,0);
  const point=lamp(bulb,0xfff4e5,18,0,0,0);
  const lens=ball(bulb,solid(0xfff1cc),.246);
  const flare=glow(bulb,0xffde91,1.79,0,0,0);
  cyl(bulb,0x453f57,.16,.37,0,.33,0);
  cyl(bulb,0x605878,.031,3.4,0,2.13,0);
  const line=link(root,0xffcf83,[-1.96,.123,0],[1.18,.123,0],.026);
  line.visible=i===40;
  if(i===41){
    card.rotation.y=PI/2;card.position.set(.19,1.91,-1.98);
    card.scale.z=2.17;
    ball(root,0xffffff,1.176,.44,1.184,.19,56);
    for(let j=0;j<3;j++)cyl(root,0xf6f6f6,.394,.63+j*.5,1.62+j*.61,.315+.25*j,.49-j*.72);
  }
  let distance=1,temperature=5600;
  w.update=(t,u,b)=>{
    if(i===40){
      distance=b?1+2*u:1;card.position.x=-1.91+distance*1.66;
      line.move([-1.96,.123,0],[card.position.x,.123,0]);
    }else{
      temperature=b?Math.round((18+82*u))*100:5600;
      const tint=temperature<5600?col(0xff6317).lerp(col(0xfff4e7),(temperature-1800)/3800):col(0xfff4e7).lerp(col(0x65afff),(temperature-5600)/4400);
      point.color.copy(tint);lens.material.color.copy(tint);flare.material.color.copy(tint);
      point.intensity=18;
    }
  };
  chalk(w,tag=>tag(i===40?distance.toFixed(2)+' m   ·   '+Math.round(100/(distance*distance))+' lux':temperature.toLocaleString('en-US')+' K'));
  return w;
}
function islandTime(){
  const w=island(),update=w.update;
  const clouds=sky(w,0xff9d90,0x58428c,0xffe49b);
  w.update=(t,u,b,a)=>{
    const v=b?u:.95;
    clouds.low.value.copy(col(0xfa8269)).lerp(col(0xb1eaff),v);
    clouds.high.value.copy(col(0x30265a)).lerp(col(0x5092fe),v);
    w.scene.background=clouds.low.value;
    clouds.sun.value.set(-.45,.15+v*.43,-1).normalize();
    update(t,v,true,a);
  };
  return w;
}

export const lighting=chapter(
  [atrium,['Look under the white knot. Turn up the bounce and the colored walls light its dark curves.',false,84,null,null,null,1.25,'Colored fill lights model indirect light in this live view. The engine tabs include path-traced images of a courtyard.']],
  [lampStudy,
    ['Follow the orange glow under the table. Does it travel with the lamp?',true,94],
    ['Drag the lamp to the right. The saved glow stays on the left.',false,88]
  ],
  [map,['Turn the platform. The blocks of saved light stay glued to the surface. Raise the detail to shrink them.',false,19]],
  [readings,
    ['Watch the ball borrow a color from the closest light sample. Wider spacing makes each change more obvious.',true,72],
    ['Orbit the grid. These light samples fill the space above the floor, so a jumping character can use them too.',true,74]
  ],
  [lampStudy,['The yellow rays show a probe checking for changes. Its reading updates when the lamp moves.',true,86]],
  [cache,['Each ball needs a lighting answer. Follow the lines to see how one green point can serve all of them.']],
  [patches,
    ['Little disks sit on the actual surfaces. Add more disks to collect light in smaller patches.'],
    ['Slide toward bigger blocks. Watch the round ball become a stair-stepped approximation.',false,56]
  ],
  [atrium,
    ['The yellow box is the camera’s view. Narrow it until the colored walls drop out. The ball loses their glow.',false,38],
    ['With the walls outside the yellow frame, checking the full room brings back their color.',false,38],
    ['Follow the yellow path. A second bounce lets the light reach the other side of the room.',false,86],
    ['The ball starts white. Increase the walls’ color to tint each side of it.',false,97]
  ],
  [shelter,
    ['Sunlight misses the shaded ball. The sky still lights it from the open sides.',false,83],
    ['Stretch the roof over the ball. Blocking more of the sky makes the shade darker.',false,92],
    ['The blue line shows the average open direction. It leans away from the roof as the roof grows.']
  ],
  [studioOrbs,
    ['Move the little light around the sphere. A low-order lighting approximation keeps the broad direction and smooths away the bright point.'],
    ['Turn the surrounding light. The window shapes and sunset move across the metal.'],
    ['Raise the sun’s brightness. The extra energy shows up on both the floor and the ball.']
  ],
  [sunlight,
    ['Lower the sun toward the trees. The simulated sky turns warm at the horizon.',false,16],
    ['Follow the five shadows. A close bulb spreads them apart. Distant sunlight sends them the same way.',false,72]
  ],
  [luminaire,
    ['Find the bulb, the spotlight and the wide panel. Change the spread and compare the pools of light.'],
    ['Widen the panel. Look for its long reflection on the ball.',false,79,null,null,null,1.25,'Three.js uses LTC lookup tables to approximate how much light the rectangular panel sends toward the surface.'],
    ['An even beam becomes two bright patches. Increase the spread to move the patches apart.',false,78],
    ['The slats block strips of light. Change their spacing and look at the pattern on the ground.',true]
  ],
  [table,
    ['The panel glows in both views. Look at the nearby sculpture to see whether the panel also lights it.'],
    ['The vase stays lit even if the lamp is invisible. Raise the pendant to see where the light comes from.'],
    ['The lamp sits on the left. Which direction of light makes the vase look like it belongs there?']
  ],
  [portrait,
    ['Look inside the owl’s eyes. A soft fill brings out the dark eye while a blue rim traces the far ear.'],
    ['The blue strip along the owl’s silhouette comes from a light behind it.'],
    ['A larger white card returns more of the main light to the owl’s shadowed cheek.']
  ],
  [portal,['Orange paths hit the wall. Aim them through the opening to find the sky with fewer tries.']],
  [lanterns,
    ['The green box marks the selected region. Check depth too and you can skip lights well behind it.',false,87],
    ['Move the selected column. Watch how many lamps are close enough to contribute.'],
    ['Try a smaller set of lamps. Fewer checks cost less, but a bright lamp can get missed.',true,33],
    ['Follow the three lines. Nearby points can share one promising light instead of picking separately.',true],
    ['Few random checks leave visible grain. Increase the checks or compare the cleaned-up result.',true,18]
  ],
  [portal,['A solid divider should keep the lamp from lighting the ball on the other side.',false,89]],
  [meter,
    ['At twice the distance the same light gives one quarter as much illuminance. Try moving the wall to 2 m.',false,50],
    ['The ball is white. The bulb makes it look amber at low temperatures and blue at high ones.',false,12]
  ],
  [islandTime,['Lower the sun. Look for longer shadows and a warm glow in the cabin windows.',true,11,'High sun','Low to high sun','Sun height']]
);
