import * as T from 'three';
import {PI,TAU,sin,cos,max,abs,rand,mat,solid,instances,environment,lights,col,clamp,group} from './core.mjs';

// Tiny block-by-block landscape. The cliff faces and stepped roof are actual solids.
export function island(){
  const w=environment({ortho:11.85,dist:25,pitch:.45,yaw:.76,target:[0,.24,0],range:[.06,1.32]});
  const random=rand(71),world=w.root,blocks=[],liquid=[],cloud=[],lightsOn=[];
  const {key,hemi}=lights(w,{sky:0xffffff,ground:0xd2aadf,fill:1.36,sun:0xffeda4,power:2.82,pos:[-5,10,5],size:7,shadows:true});
  function block(color,x,y,z,a=1,b=1,c=1,store=blocks){store.push([color,x,y,z,a,b,c])}
  function batch(list,m=mat(0xffffff),p=world){
    return instances(p,new T.BoxGeometry(1,1,1),m,list.length,(o,i)=>{
      const [c,x,y,z,a,b,d]=list[i];o.position.set(x,y,z);o.scale.set(a,b,d);return c;
    });
  }
  const pick=a=>a[Math.floor(random()*a.length)];
  function tree(x,z,s=1,y=.32){
    block(0x663642,x,y+.5*s,z,.21*s,s,.22*s);
    for(let i=0;i<6;i++){
      const width=(1.48-.206*i)*s,yy=y+(.71+i*.335)*s;
      block([0x0e4d43,0x0d6552,0x177958,0x208961,0x33ac54,0x81c349][i],x,yy,z,width,.43*s,width*.68);
      block(i<3?0x166645:0x36ad53,x,yy+.011,z,width*.62,.431*s,width);
    }
  }
  for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++){
    const dd=Math.hypot(x,z);
    if(dd>5.5+random()*.7)continue;
    const river=(z>=-1&&x>=-1&&x<=0)||(z<0&&x===-1);
    const h=(x<-2&&z<1?.53:0)+(z<-2&&x>0?.34:0);
    const y=river?-.1:h;
    block(river?pick([0x42e3f7,0x52c5e4,0x38afef]):pick([0xb0cb3d,0x77bd3c,0x8cc834,0x9dd93c,0x89c544]),x,y+.13,z,1.003,.27,1.003);
    const l=Math.max(1,Math.round((6.8-dd)*.72+random()*1.6));
    for(let j=0;j<l;j++)block(pick(j===0?[0xc17e43,0x996237,0xc67b43]:[0x493453,0x604358,0x743e46,0xa75d3e,0x935547]),x,y-.34-j*.7,z,1,.701,1);
    if(!river&&random()<.3&&dd>3.85){
      for(let j=0;j<5;j++)block(pick([0xd8ed50,0xffbb32,0xff6a4e,0x529e37]),x+random()*.7-.35,y+.33,z+random()*.7-.35,.093,.14+random()*.2,.084);
    }
    if(river)for(let i=0;i<3;i++)block(0xb8ffff,x+random()*.63-.315,.18,z+random()*.67-.335,.1,.023,.24,liquid);
  }
  for(const [x,z,s,h] of [[-3,-2,1.46,.85],[-4,0,1,.85],[-3,2,1,.32],[-2,3,.77,.32],[-2,-3,.92,.32],[1,-4,1.37,.66],[4,-2,.9,.32],[4,2,.76,.32],[3,3,.56,.32],[3,-3,1.1,.66]])tree(x,z,s,h);
  // Cabin and stepped red gable.
  const wood=0x9e5639,cream=0xffda89,red=0xe84429;
  block(cream,1.99,1.27,-.76,2.4,1.99,2.53);
  for(let i=0;i<7;i++){
    const y=2.27+i*.187,s=1.47-i*.22;
    block(wood,1.99,y,-.76,max(.07,2*s-.12),.2,2.51);
    for(const sign of [-1,1])block(i===6?0xff7736:red,1.99+s*sign,y+.105,-.76,.305,.22,3.21);
  }
  block(0x723c43,2.7,3.11,-1.45,.45,1.55,.45);
  block(0x422f48,2.7,3.89,-1.45,.56,.18,.56);
  block(wood,2.52,1.13,.52,.62,1.43,.14);
  block(0xffef95,2.33,1.08,.606,.082,.082,.06,lightsOn);
  for(let x of [1.38,2.01]){
    const y=x===2.01?2.67:1.38;
    block(0x382c46,x,y,.54,.63,.65,.12);block(0xffee7d,x,y,.61,.48,.51,.047,lightsOn);
    block(wood,x,y,.649,.065,.52,.04);block(wood,x,y,.645,.5,.068,.04);
  }
  for(const z of [-1.31,-.32]){
    block(0x5d3232,3.21,1.42,z,.11,.77,.62);block(0xffea7d,3.28,1.42,z,.04,.62,.49,lightsOn);
  }
  for(let k=0;k<5;k++)block(0xe8b974,2.48-k*.25,.296,.88+k*.46,.63,.065,.36);
  for(let i=0;i<14;i++){
    const x=-1.675+i*.18;block(i%3===0?0xb9743c:0xdf9d46,x,.43+.17*sin(i/13*PI),2.93,.16,.16,1.22);
  }
  for(let x of [-1.65,.65])for(let z of [2.38,3.48])block(0x663441,x,.61,z,.15,.92,.15);
  for(let i=0;i<9;i++){
    block(pick([0x21a5ed,0x31cbee,0x33ecea,0x39aeef]),-1.39+i*.218,-1.64,5.51,.226,3.61+.55*random(),.21);
    block(0xe7feef,-1.39+i*.218,.19,5.5,.22,.08,.3);
  }
  batch(blocks);batch(lightsOn,solid(0xffffff));const flow=batch(liquid,solid(0xb7f8ff));
  const foam=instances(world,new T.BoxGeometry(.13,.3,.14),solid(0xffffff),42,(o,i)=>{o.position.set(-1.38+(i%9)*.214,-.5,5.635);return i%3?0x96f6ff:0xffffff});
  const pose=new T.Object3D(),puffs=group(world,2.68,4,-1.46);
  for(let j=0;j<14;j++){
    const d=.16+random()*.16;block(0xffede1,(random()-.5)*.53,j*.16,(random()-.5)*.52,d,d,d,cloud);
  }
  const smoke=batch(cloud,solid(0xfff4cb,{transparent:true,opacity:.77}),puffs);
  w.update=(t,u,on,aspect)=>{
    const a=on?u:.05;
    w.yaw=.73+.21*sin(t*.34);w.ortho=(aspect<1.12?16:13.55);
    key.position.set(-6+a*10,1.2+9*a,6);key.intensity=.42+2.65*a;
    key.color.copy(col(0xff7043)).lerp(col(0xfff6d6),a);
    hemi.intensity=1.12+a*.29;
    hemi.color.copy(col(0x8072ef)).lerp(col(0xfffeff),a);
    flow.position.z=.15*sin(t*2.24);
    for(let i=0;i<foam.count;i++){
      const v=(i*.4619+t*.85)%1;
      pose.position.set(-1.38+(i%9)*.214,.15-4.63*v*v,5.657+.33*v);
      pose.scale.set(.5+.4*cos(i),.27+1.4*v,.68);pose.updateMatrix();foam.setMatrixAt(i,pose.matrix);
    }
    foam.instanceMatrix.needsUpdate=true;
    for(let i=0;i<smoke.count;i++){
      const v=(i*.071+t*.35)%1,d=.08+sin(v*PI)*.22;
      pose.position.set(cloud[i][1]+v*.56,.13+v*1.68,cloud[i][3]);pose.scale.setScalar(d);pose.updateMatrix();smoke.setMatrixAt(i,pose.matrix);
    }
    smoke.instanceMatrix.needsUpdate=true;
  };
  return w;
}
