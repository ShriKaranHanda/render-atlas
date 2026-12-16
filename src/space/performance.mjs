import * as T from 'three';
import {V,PI,TAU,sin,cos,abs,max,min,clamp,mix,col,put,group,mesh,box,ball,cyl,blob,ring,knot,mat,solid,environment,lights,lamp,link,segment,arch,studio,softbox,chapter,wire,rand,instances,batch,updateInstances,glow,chalk,sky,texture,cabin,pine,tube} from './kit.mjs';
import {filter} from './filter.mjs';
import {bot} from './characters.mjs';
import {boards} from './world.mjs';

const colors=[0x365cdd,0x12cea2,0xff7829,0x9559de],red=0xe92d4b;
const jobs=['Surfaces','Shadows','Lighting','Post'];
function rack(){
  const w=studio(0x100c2c,{pitch:.948,yaw:.11,dist:10.6,target:[0,.35,0],ortho:6.453},{shadows:false});
  box(w.root,0x211d42,9.01,.286,5.419,0,.148,0,.182);
  return w;
}
// Millisecond counts are small worked examples, independent of host GPU speed.
function schedule(i){
  const w=rack(),p=w.root,origin=-3.719,scale=.364;
  const marker=box(p,solid(0xffffff),.049,.818,4.83,origin+scale*16.667,.677,0);
  marker.visible=i===1;
  for(let j=0;j<=20;j+=2)box(p,0x493d6c,.029,.028,4.751,origin+j*scale,.306,0);
  const bars=Array.from({length:4},(_,j)=>[0,1,2,3].map(k=>box(p,colors[k],1,.421,.656,0,.53,j*1.132-1.72,.062)));
  const pin=ball(p,solid(0xffe5b3),.114);
  pin.visible=i===4;
  const base=[3.71,2.59,5.38,2.23];
  let times,total;
  function block(q,at,length,lane,color){
    q.visible=length>.001;
    q.position.set(origin+scale*(at+length*.5),.544,lane*1.176-1.824);
    q.scale.x=max(.001,length*scale-.043);q.material.color.set(color);
  }
  w.update=(t,u,b)=>{
    times=base.slice();times[2]=1.841+9.221*u;total=times.reduce((a,b)=>a+b);
    bars.flat().forEach(o=>o.visible=false);
    if(i===1){
      for(let j=0;j<4;j++){
        let at=0;
        for(let k=0;k<4;k++){
          const v=times[k]*(k===2?(b?.583:1)*(1+.156*cos(j*2.17)):1);
          block(bars[j][k],at,v,j,colors[k]);at+=v;
        }
      }
    }else if(i===2){
      let at=0;
      if(b)times.forEach((s,j)=>{block(bars[j][j],at,s,j,colors[j]);at+=s});
      else block(bars[1][0],0,total,1,colors[3]);
    }else{
      const fog=1.78+6.11*u,light=b?max(5.814,fog):5.814+fog;total=light+4.671;
      block(bars[0][0],0,5.814,0,colors[0]);
      block(bars[1][1],b?0:5.814,fog,1,colors[2]);
      block(bars[2][2],light,4.671,2,colors[1]);
      pin.position.set(origin+(t*.35%1)*total*scale,.801,1.751);
    }
  };
  chalk(w,(tag,{on},label)=>{
    if(i===1)tag('60 fps  ·  16.7 ms deadline',573,26);
    if(i===2){
      if(on)bars.forEach((row,j)=>label(jobs[j]+'  '+times[j].toFixed(1)+' ms',row[j].position,'#fff',-29));
      else tag('Total  '+total.toFixed(1)+' ms',359,241);
    }
    if(i===4){
      for(let j=0;j<3;j++)label(['Shadows','Fog','Lighting'][j],bars[j][j].position,'#fff',-21);
      tag('Finish  '+total.toFixed(1)+' ms');
    }
  });return w;
}
function programs(i){
  const w=rack(),p=w.root;
  const order=[0,1,0,2,1,0,3,2],waits=[],panels=[];
  for(let j=0;j<8;j++){
    const x=(j-3.5)*.939;
    const tile=box(p,colors[order[j]],.748,.257,.845,x,.471,.537,.065);
    const stud=cyl(p,0xe6d5fa,.184,.082,x,.621,.537,3+order[j],.186);
    panels.push({tile,stud});
    waits.push(box(p,red,.374,.18,1,x,.441,1.533,.053));
  }
  const trail=ring(p,solid(0xffdb74),.532,.035,0,.858,.537);
  w.update=(t,u,b)=>{
    waits.forEach((o,j)=>{
      const first=order.indexOf(order[j])===j;
      o.visible=i===5?!b||first:first;
      o.position.z=i===6&&b?-1.269:1.602;o.scale.z=.261+1.093*u;
      const lift=(j===Math.floor(t*2)%8)?.294:0;
      panels[j].tile.position.y=.471+lift;panels[j].stud.position.y=.621+lift;
    });
    trail.position.x=panels[Math.floor(t*2)%8].tile.position.x;
  };
  chalk(w,(tag,{on,value})=>{
    if(i===6){tag('Load',51,106);tag('Play',51,356)}
    tag((on&&i===6?'Load time':'Waiting in play')+'  '+((i===5&&!on?8:4)*value*3).toFixed(1)+' ms');
  });return w;
}
function pathArrow(p,a,b,tint){
  const start=V(...a),end=V(...b),dir=end.clone().sub(start).normalize();
  segment(p,solid(tint),start,end.clone().addScaledVector(dir,-.146),.034);
  const tip=cyl(p,solid(tint),.111,.249,...end.clone().addScaledVector(dir,-.119).toArray(),12,0);
  tip.quaternion.setFromUnitVectors(V(0,1,0),dir);
}
function crates(i){
  const w=studio(0x222045,{dist:10.768,pitch:.754,yaw:-.413,target:[0,.829,0],ortho:6.731});
  const p=w.root,all=[],calls=[],bundles=[];
  const chip=group(p,-3.24,.669,0);
  box(chip,0x3c53ab,1.557,.328,2.463,0,0,0,.082);box(chip,0x111332,.964,.194,1.38,0,.213,0,.061);
  for(let j=0;j<9;j++)box(chip,0xf3b564,.516,.098,.08,.868,0,(j-4)*.225);
  const count=i===3?12:8;
  for(let j=0;j<count;j++){
    const x=i===3?1.251+1.121*(j%3):.624+1.042*(j%4),z=i===3?1.126*(Math.floor(j/3)-1.5):Math.floor(j/4)*1.254-.627;
    const o=group(p,x,.124,z);
    box(o,i===3?0xcc703c:colors[j%4],.881,.741,.844,0,.377,0,.045);
    for(const d of [-1,1])box(o,0xf6b35d,.117,.781,.856,.241*d,.38,0,.029);
    const marker=group(p);pathArrow(marker,[x,1.948,z],[x,1.052,z],0xffc354);
    calls.push(marker);all.push(o);
  }
  for(let j=0;j<4;j++){
    const g=group(p,0,0,(j-1.5)*1.126);
    wire(g,0x6affce,3.288,.948,1.007,2.366,.584,0);
    pathArrow(g,[-1.953,.508,0],[.537,.508,0],0x6affce);bundles.push(g);
  }
  const list=wire(p,0x85ffe6,4.294,1.098,2.654,2.19,.602,0);
  const token=ball(p,solid(0xffe348),.145);
  let n;
  w.update=(t,u,b)=>{
    n=i===3?3*(1+Math.round(3*u)):2+Math.round(6*u);
    all.forEach((o,j)=>{o.visible=j<n;calls[j].visible=!b&&j<n});
    bundles.forEach((o,j)=>o.visible=b&&i===3&&j<n/3);
    list.visible=b&&i===10;
    const x=all[Math.floor(t*3)%n].position;
    token.visible=i===10;token.position.set(x.x,1.349,x.z);
  };
  chalk(w,(tag,{on})=>tag(i===3?n+' crates  ·  '+(on?n/3:n)+' draw calls':n+' images  ·  '+(on?'one shared list':'individual changes')));
  return w;
}
function rate(){
  const w=studio(0x735ca6,{dist:8.26,yaw:.29,pitch:.206,target:[0,1.586,0]});
  const robot=bot(w.root,0xff5e24);
  for(let j=0;j<13;j++)box(w.root,j%2?0x4b3591:0xffab78,.488,5.564,.633,(j-6)*.794,2,-1.43,.128);
  w.update=(t,u,b)=>robot.pose({phase:t*3.86,stride:.53});
  filter(w,`
    vec3 effect(vec2 uv,vec3 c){
      float d=length((uv-.5)*vec2(1.778,1.));
      float r=.073+.471*amount;
      vec2 cell=screen/13.;
      vec3 low=readAt((floor(uv*cell)+.5)/cell);
      return abs(d-r)<.005?vec3(1.):mix(c,low,step(r,d)*after);
    }
  `,{enabled:()=>true,depth:false});
  return w;
}
function overdraw(){
  const w=studio(0x283058,{ortho:7.519,pitch:.178,yaw:.174,target:[0,1.632,0]});
  const columns=46,rows=5;
  const geometry=new T.BoxGeometry(.197,1,.131),mountains=batch(w.root,geometry,mat(0xffffff),columns*rows);
  const work=batch(w.root,new T.BoxGeometry(.183,.126,.672),solid(0xffffff),columns);
  const hues=[0xaba7d8,0x6e82cd,0x2f70b5,0x21969c,0x39985a];
  w.update=(t,u,b)=>{
    const count=new Array(columns).fill(0);
    updateInstances(mountains,columns*rows,(o,j)=>{
      const k=j%columns,y=Math.floor(j/columns);
      const x=(k-22.5)*.197;
      const height=.474+(rows-y)*.63+(.922+.35*cos(3*x))*cos(.96*x+2.32*y)*(1-.57*u)+.276;
      const visible=Math.abs(x-1.617*sin(3.686*y))<2.176+2.719*u;
      if(visible)count[k]++;
      o.position.set(x,height*.5,(y-2)*.481);o.scale.set(1,visible?height:.0001,1);
      return hues[y];
    });
    updateInstances(work,columns,(o,j)=>{
      o.position.set((j-22.5)*.197,.096,1.445);
      const n=count[j];
      return n===0?0x151b38:b||n===1?0x36f49a:n<4?0xf8ca54:0xff4d37;
    });
  };
  chalk(w,(tag,{on})=>tag(on?'Nearest visible sample only':'Red marks 4–5 overlapping layers'));
  return w;
}

function map(){
  const w=boards(1,true);
  chalk(w,tag=>tag(w.loaded+' tiles × 4 MB = '+w.loaded*4+' MB'));
  return w;
}
function graph(){
  const w=studio(0x140c32,{ortho:6.572,dist:10.919,pitch:.556,yaw:.13,target:[0,.636,0]});
  const p=w.root;softbox(w,1);w.scene.environmentIntensity=.484;
  const stages=[0,1,2,3].map(j=>{
    const g=group(p);cyl(g,0x181328,1.124,.361,0,.19,0,72);
    ring(g,solid(colors[j]),1.018,.04,0,.386,0);
    const shape=j===2?ball(g,mat(0xffd57a,{emissive:0xff7122}),.48,0,1.097,0):
      knot(g,j===0?mat(0x77c9fa,{wireframe:true}):j===1?mat(0x493564):
        new T.MeshPhysicalMaterial({color:0xd78df9,roughness:.134,metalness:.682,iridescence:1}),.725,0,1.139,0);
    if(j===2)lamp(g,0xff8a28,3,0,1.032,.438);
    return {g,shape};
  });
  const flow=group(p);
  const paths=[
    [[-2.323,.431,-1.447],[-.881,.431,-.462]],
    [[-2.322,.431,1.433],[-.881,.431,.443]],
    [[1.096,.431,0],[2.878,.431,0]]
  ];
  const signals=paths.map(([a,b],j)=>{
    const color=j===0?0x59dbff:j===1?0x65ff9d:0xffba54;
    pathArrow(flow,a,b,color);
    return ball(flow,solid(0xffffff),.117);
  });
  const meter=ring(stages[2].g,solid(0xffaf52),.651,.031,0,1.04,0,false);
  w.update=(t,u,b)=>{
    flow.visible=b;
    const points=b?[[-3.257,-1.978],[-3.257,1.978],[0,0],[3.969,0]]:[[-3.981,0],[-1.366,0],[1.366,0],[3.981,0]];
    const f=t/(.752+u*1.221)%1;
    stages.forEach(({g,shape},j)=>{
      g.position.set(points[j][0],0,points[j][1]);shape.rotation.y=t*(.481+.096*j);
      if(j===2)shape.scale.setScalar(.621+.936*u+.083*cos(t*7.281));
    });
    meter.scale.setScalar(.672+u*.886);meter.rotation.y=t*1.853;
    signals.forEach((o,j)=>{
      const [a,b]=paths[j];
      const k=j===2?clamp(2*f-1):clamp(2*f);
      o.position.lerpVectors(V(...a),V(...b),k);
    });
  };
  chalk(w,(tag,{value},label)=>stages.forEach(({g},j)=>{
    label(j===2?'Lighting · '+(1+7*value).toFixed(1)+' ms':j===3?'Output':jobs[j],g.position,'#fff',14);
  }));
  return w;
}
const note='This is a worked example. The counts and times illustrate a trade-off and do not measure your device.';
const cues=[
  'The white bar marks 16.7 ms. Shorten the orange shading blocks to bring more frames under that limit.',
  'The total stays the same for A and B. The breakdown reveals how much time lighting takes.',
  'Count the arrows. A sends one per crate. B sends one per row of three.',
  'Shadows and fog can start together. Lighting waits until both are ready.',
  'Red blocks mark setup delays. In B only the first tile of each color needs one.',
  'Look for the red setup blocks. B moves them from play time to loading time.',
  'Shrink the circle. More of the picture uses larger blocks of color, keeping the face sharp.',
  'The strip samples the base of each column. Red means several layers were drawn there. Green means one.',
  'Each bright tile costs 4 MB. Shrink the area around the gold ring and watch the memory count drop.',
  'Follow the gold dot to each crate. B lets every crate pick from the same list of images.',
  'Two arrows meet at Lighting. It needs both the surface details and the shadows before it can start.'
];
const row=(i,anim=false,u=69)=>[cues[i-1],anim,u,null,null,null,1.25,i===7?'The filter enlarges outer pixels to illustrate coarser shading. Hardware VRS changes the work done by the shader.':note];
export const performance=chapter([schedule,row(1,false,92),row(2,false,63)],[crates,row(3,false,65)],
  [schedule,row(4,true)],[programs,row(5,true),row(6,true)],[rate,row(7,true,44)],[overdraw,row(8,false,68)],
  [map,row(9,true,54)],[crates,row(10,true,78)],[graph,row(11,true,64)]);
