import * as T from 'three';
import {V,PI,TAU,sin,cos,abs,max,min,clamp,mix,col,put,group,mesh,box,ball,cyl,blob,ring,knot,mat,solid,environment,lights,lamp,link,segment,arch,studio,softbox,chapter,wire,rand,instances,batch,updateInstances,glow,chalk,sky,texture,cabin,pine,tube} from './kit.mjs';
import {evergreens} from './atmosphere.mjs';
import {leafPlant} from './materials.mjs';
import {substitute} from './geometry.mjs';

export function flower(p,x,y,z,s=1,tint=0xffbd19){
  const plant=group(p,x,y,z);plant.scale.setScalar(s);
  const stalk=segment(plant,0x298336,[0,0,0],[0,2.14,0],.052);
  const head=group(plant,0,2.13,0);head.rotation.x=-.3;
  const leaves=[];
  for(const d of [-1,1]){
    const joint=group(plant,0,1+d*.263,0);
    const leaf=ball(joint,0x529834,.43,.53*d,.17,0,14);
    leaf.scale.set(1.46,.418,.57);leaf.rotation.z=d*.37;
    leaves.push(joint);
  }
  for(let j=0;j<13;j++){
    const a=TAU*j/13;
    const petal=ball(head,tint,.173,.546*cos(a),.546*sin(a),0,12);
    petal.rotation.z=a;petal.scale.set(2.48,.89,.49);
  }
  ball(head,0x5c3129,.429,0,0,.057,24).scale.z=.513;
  instances(head,new T.IcosahedronGeometry(.022,0),mat(0xc07525),65,(o,k)=>{
    const a=k*2.4,r=.36*Math.sqrt(k/65);
    o.position.set(r*cos(a),r*sin(a),.273-.113*(k/65));
  });
  return {plant,stalk,leaves,head};
}
function flowers(i){
  const w=studio(i===1?0x85d3ff:0x96d9cd,{yaw:.22,dist:8.86,target:[0,1.31,0],pitch:.156},{power:2.93});
  const r=w.root;
  w.floor.material.color.set(i===1?0x89c44d:0x538f87);
  sky(w,0xfff4bd,0x6b9fec,0xffc46f);
  w.scene.fog=new T.Fog(0xffdc91,9.2,21);
  const planted=flower(r,0,0,0,1.016,i===3?0xfd6a36:0xffbf23);
  const others=[flower(r,-2.31,0,-1.04,.75),flower(r,2.48,0,-.63,.84)];
  const hinges=group(r);
  for(const y of [2.14,.737,1.263])ball(hinges,solid(0x5c54ff),.133,0,y,.144);
  w.update=(t,u,b)=>{
    const v=b?u:0;
    [planted,...others].forEach(({plant,leaves,head},j)=>{
      const force=v*sin(t*3.76+j*.293);
      plant.rotation.z=i===1?-.31*force:0;
      leaves.forEach((o,k)=>{o.rotation.z=.82*force*(k?1:-1)});
      head.rotation.z=-.47*force;
    });
    hinges.visible=i===3&&b;
  };return w;
}
function blades(i){
  const w=studio(0xa9d7fa,{yaw:.53,dist:9.67,pitch:i===2?.17:.48,target:[0,.84,0]});
  const r=w.root;
  const count=i===2?19:960,rnd=rand(712);
  const seeds=Array.from({length:count},(_,j)=>[
    i===2?(j-9)*.277:6.38*(rnd()-.5),i===2?.23*cos(j*2):4*(rnd()-.5),
    i===2?2.48-.6*rnd():.27+.66*rnd(),rnd()
  ]);
  const patch=box(r,0x386c41,6.97,.26,4.47,0,.119,0,.08);
  const geo=new T.ConeGeometry(i===2?.152:.088,1,4,8);
  geo.translate(0,.5,0);
  const green=mat(0xffffff,{side:T.DoubleSide});
  const stems=batch(r,geo,green,count);
  const pebble=ball(r,0xf55b38,.74,0,.994,0,44);
  const markers=batch(r,new T.SphereGeometry(.031,6,5),solid(0xffef85),count*6);
  markers.visible=i===2;markers.castShadow=false;pebble.visible=i===5;
  w.update=(t,u,b)=>{
    const x=2.49*sin(t*1.53);pebble.position.x=x;pebble.rotation.z=-x/.74;
    const n=i===4?(b?Math.round(33+u*920):1):count;
    const angle=(xx,z,h,v)=>{
      if(i===5)return b?clamp((1.01+u*1.36-Math.hypot(x-xx,z))*.91)*(xx>x?-1.29:1.29):0;
      return i===2&&b?u*.57*sin(t*2.81+xx*.37):.122*sin(v*6);
    };
    updateInstances(stems,n,(o,k)=>{
      const [xx,z,h,offset]=seeds[k];
      o.position.set(n===1?0:xx,.249,n===1?0:z);o.scale.set(1,h,1);
      o.rotation.set(.12*offset,offset,angle(...seeds[k]),'ZXY');
      return col(0x196434).lerp(col(0xbbda34),offset);
    });
    if(i===2)updateInstances(markers,n*6,(o,k)=>{
      const seed=seeds[Math.floor(k/6)],[xx,z,h,v]=seed;
      const y=k%6*h/6,a=angle(...seed);o.position.set(xx-y*sin(a),.256+y*cos(a),z+.139);
    });
  };return w;
}
function backlight(){
  const w=studio(0x192137,{target:[0,1.74,0],dist:8.27,pitch:.08,yaw:.11},{pos:[-3,4,-4],power:1.44,fill:.456});
  const r=w.root;
  const plant=flower(r,0,.04,0,1.09,0xff6152);
  const back=lamp(r,0xff9633,13,-.51,2.98,-1.41);
  const disk=ball(r,solid(0xffdd73),.93,.45,2.51,-1.361);
  const flare=glow(r,0xfc6635,6.71,.45,2.51,-1.42);
  w.update=(t,u,b)=>{
    disk.visible=flare.visible=b;
    w.key.position.z=b?-4:4;back.intensity=b?u*27:0;
    plant.head.children.slice(0,13).forEach(({material})=>{
      material.emissive.set(0xff6e19);material.emissiveIntensity=b?u*.94:0;
    });
    plant.plant.rotation.z=.094*sin(t*2.61);
  };
  return w;
}
function alpha(i){
  const w=studio(0xfdcd91,{pitch:.11,yaw:.18,dist:8.47,target:[0,1.64,0]});
  const r=w.root;
  const trunk=cyl(r,0x99503b,.152,1.36,0,.694,0,8);
  const tiles=batch(r,new T.BoxGeometry(1,1,.089),mat(0xffffff),2500);
  const rnd=rand(95);
  const thresholds=Array.from({length:2500},()=>rnd());
  const shape=(x,y)=>Math.max(...[0,1,2].map(j=>{
    const dy=y-j*.691;
    return Math.min(dy,(1.6-dy)*(.966-.15*j)-abs(x));
  }));
  let key;
  w.update=(t,u,b)=>{
    const n=i===9?Math.round(46-31*u):33;
    if(key===u+2*b)return;key=u+2*b;
    const step=4.1/n;
    const cells=[];
    for(let x=0;x<n;x++)for(let y=0;y<n;y++){
      const dx=(x-n*.5)*step,dy=y*step;
      const dist=shape(dx,dy),edge=clamp(.5+dist/step);
      if(i===9){
        const cover=b?Math.round(edge*4)*.25:Math.round(edge);
        if(cover>0)cells.push([dx,dy,cover]);
      }else if(dist>0&&(b?thresholds[y*n+x]>u:u<.58))cells.push([dx,dy,1]);
    }
    updateInstances(tiles,cells.length,(o,j)=>{
      const [x,y,c]=cells[j];
      o.position.set(x,y+.749,.131);o.scale.set(step*1.011,step*1.011,1);
      return col(0xfee5a9).lerp(col(0x087043),c);
    });
    if(i===10)w.dist=7.79+u*3.2;
  };return w;
}
export function foliage(i){
  const w=studio(i===14?0x467ab2:0x8276b9,{pitch:.613,yaw:.61,dist:11.22,target:[0,.98,0]},{pos:[-4,7,2],power:2.99});
  const root=w.root;
  const size=6.91;
  const geo=new T.PlaneGeometry(size,5.06,69,51);geo.rotateX(-PI/2);
  const pos=geo.attributes.position;
  const colors=new T.Float32BufferAttribute(new Float32Array(pos.count*3),3);
  const elevation=(x,z)=>.455+(.14+.105*sin(x*3+z*.27))*cos(z*2.06)+
    (i===12?1.86*clamp(.49-z*.266)*(.67+.36*cos(x*1.82)):0);
  for(let j=0;j<pos.count;j++)pos.setY(j,elevation(pos.getX(j),pos.getZ(j)));
  geo.setAttribute('color',colors);geo.computeVertexNormals();
  const land=mesh(root,geo,mat(0xffffff,{vertexColors:true,side:T.DoubleSide}));
  box(root,0x884330,6.99,.43,5.14,0,.194,0,.082);
  const items=[],rng=rand(11);
  for(let k=0;k<72;k++){
    const x=(k%9-4)*.728,z=(Math.floor(k/9)-3.5)*.596;
    items.push([x,z,rng(),rng(),rng()]);
  }
  const shapes=i<=12?evergreens(root,items.map(([x,z,s])=>[x,.41,z,.53])):null;
  const debris=batch(root,new T.DodecahedronGeometry(1,0),mat(0xffffff,{flatShading:true}),215);
  const grass=batch(root,new T.ConeGeometry(1,1,5),mat(0xffffff),760);
  const stones=Array.from({length:760},()=>[size*(rng()-.5),5*(rng()-.5),rng()]);
  const level=wire(root,0xffeb91,size,.019,5.11,0,1.3,0);
  const dots=group(root);dots.visible=i===13;
  if(i===13)for(let k=0;k<8;k++){
    const [x,z,s]=stones[k];flower(dots,x,elevation(x,z),z,.267+.23*s,k%2?0xef5584:0xffb31d);
  }
  let key;
  w.update=(t,u,b)=>{
    if(key===u+2*b)return;key=u+2*b;
    const h=.46+1.72*u;
    level.visible=i===12&&b;level.position.y=h;
    if(shapes){
      const placements=items.map(([x,z,s,j,k])=>{
        const dx=b&&i===11?sin(j*52+u*31)*.331:0,dz=b&&i===11?.31*sin(k*31-u*23):0;
        return [x+dx,elevation(x+dx,z+dz),z+dz,.33+s*.36];
      }).filter(([x,y,z])=>i!==12||!b||y<h);
      updateInstances(shapes.conifers,placements.length*3,(o,j)=>{
        const [x,y,z,s]=placements[Math.floor(j/3)],k=j%3;
        o.position.set(x,y+s*(.78+k*.452),z);o.scale.set((.61-.12*k)*s,s,(.61-.12*k)*s);
      });
      updateInstances(shapes.trunks,placements.length,(o,j)=>{
        const [x,y,z,s]=placements[j];o.position.set(x,y+s*.38,z);o.scale.setScalar(s);
      });
    }
    if(i===13)dots.visible=b;
    updateInstances(debris,i===14&&b?2+Math.floor(211*u):0,(o,k)=>{
      const [x,z,v]=stones[k];o.position.set(x,elevation(x,z)+.092,z);o.rotation.y=v*6;
      o.scale.set(.05+.26*v,.1+.24*v,.11+.13*v);
      return col(0x7e5858).lerp(col(0xd7bca6),v);
    });
    updateInstances(grass,i===13&&b?Math.round(750*u):0,(o,k)=>{
      const [x,z,v]=stones[k];o.position.set(x,elevation(x,z)+.137,z);
      o.scale.set(.058,.41*v,.061);return col(0x2b8827).lerp(col(0xf5da52),v);
    });
    for(let j=0;j<pos.count;j++){
      const x=pos.getX(j),z=pos.getZ(j),y=pos.getY(j);
      let coverage=1;
      if(i===12)coverage=clamp((1.95-y)*2.28);
      if(i===15)coverage=clamp(.51+(x+(b?u*(1.6*sin(z*3)+.57*cos(x*4.2+z*11)):0))*(b?1.42:12));
      if(i===16)coverage=b?clamp((y-.16-u*.33)*3.4):0;
      const ground=col(i===12?0xd7dcfb:0xbd6e39).lerp(col(i===14?0x68ac6f:0x54ae3d),coverage);
      colors.setXYZ(j,...ground.toArray());
    }
    colors.needsUpdate=true;
  };
  return w;
}
export const nature=chapter(
  [flowers,['Watch the sunflowers. The stems bend together while the soil stays still.',true]],
  [blades,['The yellow dots mark points along each blade. The tips travel farther than the roots.',true,94]],
  [flowers,['The blue dots mark joints. The leaves can rotate separately while the stem stays planted.',true,85]],
  [blades,
    ['One blade shape is drawn at many positions. Turn up the density to fill the patch.'],
    ['Watch the ball part the grass. Increase its reach and more blades bend out of the way.',true,78]
  ],
  [()=>substitute(9),['Orbit the stand. Two real trees can be represented by one thin card when viewed from far away.',false,69,'3D trees','Stand-in card','Viewing angle']],
  [()=>leafPlant(23),['The sun behind the leaves lights them from within. Increase the amount of light that passes through.',true,81]],
  [backlight,['Move the light behind the flower. Its thin petals glow while the thicker middle stays dark.',true,89]],
  [alpha,
    ['Look at the sloping edge. A partly covered pixel mixes the tree and sky, making the steps less abrupt.',false,97],
    ['Move away from the tree. A gradual transition drops a scattering of pixels instead of the entire tree.',false,57]
  ],
  [foliage,
    ['Change the seed. The same trees move to new positions instead of lining up in rows.'],
    ['The yellow frame marks the tree line. Lower it to leave the cold peaks bare.',false,41],
    ['Add grass and flowers between larger shapes to break up the bare soil.',false,89],
    ['Distribute rocks of different sizes. Increase the count to fill in the gaps.'],
    ['An irregular mix of soil and grass softens the straight border.'],
    ['Compare the high and low parts of the ground. More soil shows through where grass is thin.']
  ]
);
