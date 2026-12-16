import * as T from 'three';
import {V,PI,TAU,sin,cos,abs,max,min,clamp,mix,col,put,group,mesh,box,ball,cyl,blob,ring,knot,mat,solid,environment,lights,lamp,link,segment,arch,studio,softbox,chapter,wire,rand,instances,batch,updateInstances,glow,chalk,sky,texture,cabin,pine,tube} from './kit.mjs';
import {vase} from './materials.mjs';
import {construct} from './sculptures.mjs';

function level(i){
  const w=studio(0x4545a2,{pitch:.17,dist:8.77,target:[0,1.54,0]});
  const {root}=w;softbox(w);
  
  const models=Array.from({length:4},(_,j)=>{
    const o=group(root);
    const g=new T.TorusKnotGeometry(1.04,.414,[176,57,26,14][j],[20,10,6,4][j]);
    const item=mesh(o,g,mat(0xffb147,{roughness:.29,metalness:.38,flatShading:j>0}));
    const wire=mesh(o,g,solid(0x58152b,{wireframe:true,transparent:true,opacity:.34}));
    wire.castShadow=false;
    return [o,g.index.count/3];
  });
  let count=0;
  w.update=(t,u,b)=>{
    const choice=b?Math.min(3,Math.floor(u*4)):0;
    models.forEach(([o,n],j)=>{
      o.visible=j===choice;
      const s=i===1?1.15-u*.58:.94;
      o.scale.setScalar(s);o.position.set(0,1.36*s+.36,0);
      o.rotation.set(.48,.13,.37);
      if(o.visible)count=n;
    });
  };
  chalk(w,tag=>tag(count.toLocaleString('en-US')+' triangles'));
  return w;
}
function city(){
  const w=studio(0x9178cf,{yaw:.53,pitch:.33,dist:11.31,target:[0,1.49,0]});
  const r=w.root,models=group(r),proxy=group(r);
  sky(w,0xff9459,0x4d44ac,0xffd274);w.scene.fog=new T.Fog(0xf8ad9d,11.3,26);
  for(let k=0;k<8;k++){
    const h=[1.43,2.91,2.35,3.86,3.13,2.17,3.19,1.67][k];
    const x=(k-3.5)*.82,z=.43*sin(k*3.77);
    box(models,k%2?0x5955b8:0x413c82,.779,h,1.27,x,h/2,z,.03);
    box(models,0x2f2c66,.33,.324,.51,x,h+.1,z);
    box(proxy,0x635687,.831,h,1.21,x,h/2,0);
    for(let j=0;j<Math.floor(h*3);j++)for(const d of [-1,1])
      box(models,solid((k+j+d)%3?0xffdd7a:0x9ebbe7),.194,.135,.023,x+.163*d,.26+j*.31,z+.64);
  }
  w.update=(t,u,b)=>{
    const far=b&&u>.24;
    models.visible=!far;proxy.visible=far;
    models.scale.setScalar(1.1-.61*u);proxy.scale.copy(models.scale);
    w.target.y=1.58*models.scale.y;
  };
  chalk(w,(tag,{on,value})=>tag(on&&value>.24?'One skyline proxy':'8 detailed buildings'));
  return w;
}
function clusters(i){
  const w=studio(0x1b1c39,{pitch:.6,yaw:.34,dist:10.86,target:[0,.78,0]});
  const root=w.root;
  const palette=[0xb77bff,0x53c4e3,0xf6728c,0xffc73f,0x61eda6];
  const patches=[];
  for(let j=0;j<8;j++)for(let k=0;k<5;k++){
    const x=(j-3.5)*.886,z=(k-2)*.887;
    const choices=[1,8].map(n=>{
      const g=new T.PlaneGeometry(.877,.877,n,n);g.rotateX(-PI/2);
      const p=g.attributes.position;
      for(let k=0;k<p.count;k++){
        const dx=p.getX(k)+x,dz=p.getZ(k)+z;
        p.setY(k,.87+.63*sin(dx*1.34)*cos(dz*2.1)+.16*sin(dx*6+dz*3)*cos(7*dz));
      }
      g.computeVertexNormals();const m=mesh(root,g,mat(palette[(j*3+k*2)%5],{flatShading:true,side:T.DoubleSide}),x,.14,z);
      mesh(m,g,solid(0x19131e,{wireframe:true,transparent:true,opacity:.35})).castShadow=false;return m;
    });
    patches.push({x,z,choices});
  }
  const volume=wire(root,0xade9ff,2.66,2.19,4.519,0,1.1,0);
  w.update=(t,u,b)=>{
    const pos=volume.position.x=5.38*(u-.5);
    patches.forEach(({choices,x})=>{
      const near=abs(x-pos)<1.331;
      choices[0].visible=i===3&&b&&!near;
      choices[1].visible=!b||near;
    });
  };
  return w;
}

function grove(i){
  const w=studio([0x547cbd,0x342350,0xf7c972,0x162c54][i-5],{dist:10.64,pitch:.64,yaw:.44,target:[0,.719,0]});
  const r=w.root;
  box(r,i===7?0x75395a:i===6?0x20123a:0x324356,7.54,.37,4.94,0,.08,0,.165);
  const n=84;
  const rnd=rand(74);
  const tree=Array.from({length:n},(_,j)=>[(j%12-5.5)*.584+.14*rnd(),(Math.floor(j/12)-3)*.64+.12*rnd(),.29+.39*rnd()]);
  const patches=Array.from({length:4},(_,j)=>wire(r,0xffef64,1.762,1.83,4.46,(j-1.5)*1.76,1.18,0));
  const top=batch(r,new T.ConeGeometry(.485,1.47,6),mat(0xffffff),n),trunks=batch(r,new T.CylinderGeometry(.104,.13,1,7),mat(0xbf7e52),n);
  const board=group(r),cpu=group(r),gpu=group(r);
  for(const [g,x] of [[cpu,-1.4],[gpu,1.4]]){
    g.position.set(x,1.03,.45);
    box(g,0x26263d,1.31,.164,1.25);
    for(let j=0;j<5;j++)box(g,0xffc45b,1.52,.065,.08,0,-.025,(j-2)*.225);
  }
  board.add(cpu,gpu);board.position.set(0,.29,2.23);board.visible=i===5||i===6;
  const active=box(board,solid(0x65fff1),1.18,.04,1.07,0,1.154,.45);
  const wires=Array.from({length:12},()=>link(r,0xffcf6c,[0,0,0],[0,1,0],.016));
  let count=0;
  w.update=(t,u,b)=>{
    const p=i===8?Math.round(u*3):-1;
    patches.forEach((o,j)=>{o.visible=i===8&&b&&j===p||i===7&&b;o.material.color.set(i===8?0xfff567:0x8bfedc)});
    const set=(i===8?tree:tree.slice(0,Math.round(6+u*(n-6)))).filter(([x])=>i!==8||!b||abs(x-(p-1.5)*1.76)<.881);
    count=set.length;
    active.position.x=b?1.4:-1.4;
    updateInstances(trunks,count,(o,j)=>{const [x,z,s]=set[j];o.position.set(x,.27+s*.44,z);o.scale.setScalar(s)});
    updateInstances(top,count,(o,j)=>{
      const [x,z,s]=set[j];o.position.set(x,.29+s*1.37,z);o.scale.setScalar(s);
      return i===7?[0xfc6633,0xeb9f22,0xb24457][j%3]:i===6?[0x967be0,0xc788ff,0x79c8ff][j%3]:[0x0e9d7b,0x5bc997,0x207f68][j%3];
    });
    wires.forEach((o,j)=>{
      o.visible=board.visible&&j<count&&(!b||i===5||j===0);
      if(!o.visible)return;
      const [x,z,s]=set[(j*5)%count];o.move([active.position.x,1.47,2.68],[x,.31+s*1.49,z]);
    });
  };
  chalk(w,(tag,{on})=>{
    const text=[on?'GPU culls':'CPU culls',on?'Count from memory':'Count from CPU',on?'1 batch':count+' submissions',on?'1 of 4 groups':'All groups'];
    tag(text[i-5]+'   ·   '+count+' trees');
  });return w;
}
export function substitute(i){
  const w=studio(0xffdc9f,{pitch:.16,yaw:.32,target:[0,1.59,0],dist:8.48});
  const p=w.root;
  const model=group(p),panel=group(p);
  pine(model,-.29,0,0,1.35,0x0d835d);pine(model,.61,0,.39,.784,0x33a647);
  const sheet=box(panel,mat(0xf0f5ff,{transparent:true,opacity:.31}),2.84,3.13,.038,0,1.59,0);
  const main=pine(panel,-.29,0,0,1.35),small=pine(panel,.61,0,.081,.784,0x33a647);
  const base=cyl(p,0x94644a,1.766,.13,0,.024,0,52);ring(p,0xdeb47a,1.671,.024,0,.1,0);
  main.scale.z=small.scale.z=.04;
  w.update=(t,u,b)=>{
    w.yaw=.12+u*1.617;
    model.visible=i===9&&!b;panel.visible=!model.visible;
    panel.rotation.y=(i===10||i===11)&&b?w.yaw:0;
  };
  w.cameraReady=(t,u,b)=>{
    const a=Math.atan2(w.camera.position.x,w.camera.position.z);
    if(i===10&&b){
      const step=Math.round(a*4/PI)*PI/4;
      panel.rotation.y=a;
      small.position.x=.61*cos(step)-.39*sin(step);
      main.position.x=-.29*cos(step);
      small.position.z=cos(step)<0?-.089:.089;
    }
    if(i===11&&b)panel.rotation.y=a;
  };
  return w;
}
function finish(i){
  const w=studio(i===16?0x2496a3:0x382953,{dist:8.98,pitch:.3,target:[0,1.37,0]});
  const {root}=w;softbox(w);
  const color=mat(i===13?0x3281f2:i===14?0xff9c39:0xca62d2,{roughness:.26,metalness:.47});
  let prev,object;
  w.update=(t,u,b)=>{
    const key=b+':'+u;
    if(key===prev)return;prev=key;
    if(object){object.geometry.dispose();root.remove(object)}
    if(i===13||i===14){
      const bevel=i===13?(b?.024+u*.63:0):.364;
      object=box(root,color,3.198,2.81,3.11,0,1.41,0,bevel);
      if(i===14){
        const normals=object.geometry.attributes.normal;
        for(let j=0;j<normals.count;j++){
          const normal=V().fromBufferAttribute(normals,j);
          const power=b?1+u*6:.48;
          normal.set(...normal.toArray().map(x=>Math.sign(x)*Math.pow(abs(x),power))).normalize();
          normals.setXYZ(j,...normal.toArray());
        }
        normals.needsUpdate=true;
      }
    }else{
      object=vase(root,color,0,0,0,Math.round(5+u*19));
      object.scale.setScalar(1.26);
      if(i===16){
        const pos=object.geometry.attributes.position;
        for(let j=0;j<pos.count;j++){
          const k=object.geometry.attributes.uv.getX(j);
          const s=b?1+.246*u*sin(7*k*TAU):1;
          pos.setXYZ(j,pos.getX(j)*s,pos.getY(j),pos.getZ(j)*s);
        }
        object.geometry.computeVertexNormals();
      }
      color.flatShading=i===15&&!b;color.needsUpdate=true;
    }
  };
  return w;
}
function buildings(i){
  const w=studio(0xb5c9eb,{yaw:.59,pitch:.39,dist:10.11,target:[0,1.31,0]});
  const r=w.root;
  const modules=[];
  for(let j=0;j<5;j++){
    const o=group(r);arch(o,j%2?0xe24e23:0xec824d,.718,1.34,.24,1.54,0,0,0);
    const roof=box(o,0xffdd7a,1.439,.228,1.61,0,2.19,0,.023);
    const cap=cyl(roof,0x23638c,.932,.57,0,.38,0,4,.06);cap.rotation.y=PI/4;
    box(o,0x874539,1.432,.14,1.64,0,.021,0);
    modules.push({o,roof});
  }
  w.update=(t,u,b)=>{
    const count=i===17?3:b?2+Math.round(u*3):1;
    modules.forEach(({o,roof},j)=>{
      o.visible=j<count;o.position.x=(j-.5*(count-1))*(i===17&&!b?2.36:1.45);
      roof.position.y=2.19+(i===17?(b?.67*u:1.39):0);
      roof.rotation.y=i===17&&!b?.45:0;
    });
  };return w;
}

export function forest(i){
  const w=studio(i===21?0x282437:0xb9ddff,{dist:11.44,pitch:i===21?1.16:.84,yaw:i===21?-.16:.57,target:[0,.29,0],range:[.19,1.35]});
  const r=w.root;
  box(r,i===21?0x7394bd:0x77ac4e,8.18,.25,5.52,0,.05,0,.096);
  const random=rand(937),trees=[];
  const marker=group(r,-.38,.56,2.17);
  box(marker,0x3b3761,.584,.54,.522,0,0,0,.047);
  cyl(marker,0x43395a,.18,.39,0,0,-.34,10,.32).rotation.x=-PI/2;
  const bounds=wire(marker,0xffffab,1.46,.94,1,0,0,-1);
  const lines=[];
  for(const dx of [-1,1])for(const dy of [-1,1])lines.push(link(marker,0xfef5ae,[0,0,0],[dx,dy,-4],.014));
  const wall=box(r,0xda6356,2.71,1.77,.167,0,.93,.47,.04);
  wall.visible=i===20||i===21;
  const tileMask=[];
  if(i===23)for(let j=0;j<5;j++)tileMask.push(wire(r,0x55facc,1.57,1.72,5.19,(j-2)*1.61,.99,0));
  for(let k=0;k<35;k++){
    const x=(k%7-3)*1.077+.41*(random()-.5),z=-2.11+Math.floor(k/7)*.823;
    const tree=pine(r,x,.191,z,.41+.393*random(),[0x00665a,0x147959,0x82bf38,0x21816d][k%4]);
    trees.push(tree);
  }
  let visible;
  w.update=(t,u,b)=>{
    const yaw=i===19?(u-.5)*1.73:0;
    marker.rotation.y=yaw;marker.position.x=i===23?6.6*(u-.5):0;
    wall.position.x=i===20?(u-.5)*5.54:0;
    const span=i===22?1.26+3.73*u:4.51;
    const width=i===19?2.11:3.91;
    bounds.visible=i===21;
    bounds.scale.set(1.81,.89,1.45+2.6*u);
    bounds.position.z=-.52-bounds.scale.z*.5;
    lines.forEach((o,k)=>{
      o.visible=i===19||i===22;
      o.move([0,0,0],[(k<2?-1:1)*width,k%2?1.32:-.26,-span]);
    });
    visible=0;
    tileMask.forEach((m,j)=>m.visible=b&&abs(m.position.x-marker.position.x)<2.42);
    for(const o of trees){
      const x=o.position.x,z=o.position.z,d=marker.position.z-z;
      const lateral=x*cos(yaw)+d*sin(yaw),forward=d*cos(yaw)-x*sin(yaw);
      let keep;
      if(i===19)keep=forward>0&&abs(lateral)<width*(forward/span);
      if(i===20||i===21){
        const test=x*1.7/d;
        keep=z>.47||abs(test-wall.position.x)>(i===21?.67+u:1.33);
      }
      if(i===22)keep=Math.hypot(x,d)<span;
      if(i===23)keep=abs(Math.round(x/1.61)*1.61-marker.position.x)<2.42;
      o.visible=!b||keep;
      if(o.visible)visible++;
    }
  };
  chalk(w,tag=>tag(visible+' of '+trees.length+' trees drawn'));return w;
}
function pages(i){
  const w=studio(0xbfb8e8,{pitch:.84,yaw:.41,target:[0,.59,0],dist:10.49});
  const r=w.root;
  const pieces=[];
  for(let x=0;x<9;x++)for(let z=0;z<6;z++){
    const p=group(r,.767*(x-4),.25,.767*(z-2.5));
    box(p,(x+z)%3?0x72a552:0x47935f,.73,.32,.73,0,0,0,.026);
    if((x+2*z)%5===1)pine(p,0,.14,0,.37);
    else if(z===2||x===4)box(p,0x466268,.749,.05,.749,0,.178,0);
    else if((x+z)%3===0)box(p,0xffc25c,.496,.59,.48,0,.404,0);
    pieces.push(p);
  }
  const window=wire(r,0xfffb5a,2.44,1.48,3.1,0,.49,0);
  const page=box(r,0x9277cb,7.08,.194,4.71,0,.011,0,.068);
  const overlay=group(r);
  for(let j=0;j<9;j++)box(overlay,0x343654,.696,.051,.569,(j-4)*.762,0,-.389);
  overlay.visible=i===25;
  let visible;
  w.update=(t,u,b)=>{
    window.position.x=4.62*(u-.5);visible=0;
    for(const p of pieces){
      const inView=abs(p.position.x-window.position.x)<1.27&&abs(p.position.z)<1.56;
      p.visible=i===25||!b||inView;if(p.visible)visible++;
      p.position.y=i===25&&b&&inView?.571:.249;
    }
    overlay.position.y=b?.47:1.55;
  };
  chalk(w,(tag,{on})=>tag(i===24?visible+' tiles in memory':on?'Road and ground combined':'Road layer above ground'));
  return w;
}
function sampling(i){
  const w=studio(i===26?0x1b1536:0x358c92,{yaw:.33,pitch:.39,dist:8.66,target:[0,1.04,0]});
  const r=w.root;
  const tex=texture((c,n)=>{
    for(let x=0;x<32;x++)for(let y=0;y<32;y++){
      c.fillStyle=(x+y)%2?'#f2c990':'#271758';c.fillRect(x*n/32,y*n/32,n/32,n/32);
    }
  });
  if(i===26){
    const m=mat(0xffffff,{map:tex});
    const o=box(r,m,4.62,.146,24,0,.14,-10.78);
    o.rotation.y=.034;
    w.pitch=.281;w.yaw=.18;w.target.y=.12;w.dist=6.66;
    w.update=(t,u,b)=>{
      tex.minFilter=b?T.LinearMipmapLinearFilter:T.NearestFilter;
      tex.magFilter=b?T.LinearFilter:T.NearestFilter;
      tex.repeat.set(.41+u*1.92,1.91+u*8.2);tex.offset.y=t*.14;tex.needsUpdate=true;
    };
  }else{
    const art=texture((c,n)=>{
      c.fillStyle='#ec8434';c.fillRect(0,0,n,n);
      c.fillStyle='#ffe7a2';c.beginPath();c.arc(n*.5,n*.43,n*.28,0,TAU);c.fill();
      c.fillStyle='#2d285d';c.beginPath();c.moveTo(0,n*.81);
      for(let k=0;k<=57;k++)c.lineTo(k*n/57,n*(.61+.21*sin(k*.21)+.061*cos(k*3.54)));
      c.lineTo(n,n);c.lineTo(0,n);c.fill();
      for(let k=0;k<18;k++){c.fillStyle='#ffe6c6';c.fillRect(n*.1,k*3+20,n*.8,1)}
    },384);
    const small=texture((c,n)=>c.drawImage(art.image,0,0,n,n),10);
    const tile=box(r,0x35455f,3.31,3.31,.52,0,1.666,0,.059);
    const m=mat(0xffffff,{map:small});
    const face=box(tile,m,3.18,3.18,.061,0,0,.273);
    w.target.y=1.54;
    w.update=(t,u,b)=>{
      m.map=b&&u<.84?art:small;w.dist=7.32+4.67*u;
    };
    w.dispose=()=>{small.dispose();art.dispose();tex.dispose()};
  }
  return w;
}
export const geometry=chapter(
  [level,['Move the knot farther away. When it covers fewer pixels, fewer triangles can describe its shape.',false,72]],
  [city,['Move back from the skyline. A simplified block model replaces the windows and roof details.']],
  [clusters,
    ['Move the bright frame along the terrain. Extra triangles follow the area that needs them.'],
    ['Each colored patch is a group of triangles. Slide the frame and watch the groups outside it disappear.']
  ],
  [grove,
    ['The glowing chip shows which processor chooses the trees to draw. Change the tree count to see the work grow.'],
    ['A single instruction can use a count stored on the graphics card. The bright chip shows where that count comes from.'],
    ['Increase the number of trees. Their positions differ, but one shared tree shape can draw the whole grove.'],
    ['Move from grove to grove. A box can rule out a whole group before checking its trees.']
  ],
  [substitute,
    ['Look from the side. The thin stand-in loses the volume and separation between the trees.',false,77],
    ['Rotate around the trees. A different saved angle changes their overlap as if you had walked around them.',false,77],
    ['Orbit the trees. A billboard turns its face toward the camera, even at the side.',false,78]
  ],
  [level,['Compare the silhouette of the knot. Fewer triangles make the bends angular.',false,87]],
  [finish,
    ['Widen the bevel. The bright strip of reflected light makes the corner easier to read.'],
    ['The faces keep their shape. Weighting their normals toward broad faces changes the width of the highlights.'],
    ['The sides have the same geometry. Sharing normals lets the highlight run smoothly across the joins.',false,19],
    ['Look at the lip of the vase from above. The ridges change the outline even without highlights.',false,86]
  ],
  [buildings,
    ['Look for the arch, trim and roof. The same parts can be arranged into a row of buildings.',false,21],
    ['One section fits against the next. Add sections to make a longer arcade.',false,84]
  ],
  [forest,
    ['Turn the little camera. Only the trees inside its field of view need to be drawn.'],
    ['Move the red wall. A tree can be in the camera’s view but completely hidden behind it.'],
    ['Try larger blocks of depth samples. A whole group behind the red wall can be skipped together.'],
    ['Change the distance limit. Distant trees vanish when they are too far from the camera.'],
    ['Move the camera across the forest. Nearby chunks load together while distant chunks drop out.']
  ],
  [pages,
    ['The yellow box covers just a few tiles. Slide it over the map to see which pieces need to stay in memory.'],
    ['Combine the road with the ground in the requested tiles. Move the frame to choose a different set.']
  ],
  [sampling,
    ['Look at the distant checks. Smaller prefiltered textures stop fine lines from flickering.',true,66],
    ['Slide closer to the print. A small copy looks blurry until the higher resolution version arrives.',false,23]
  ]
);
