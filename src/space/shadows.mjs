import * as T from 'three';
import {V,PI,TAU,sin,cos,abs,max,min,clamp,col,group,mesh,box,ball,cyl,blob,ring,mat,solid,environment,lights,link,segment,arch,studio,softbox,chapter,wire,rand,instances,batch,updateInstances,glow,chalk} from './kit.mjs';
import {filter} from './filter.mjs';

// Three small, deliberately different screen-space estimators. The first counts
// nearby samples, the second retains a horizon for each azimuth, and the last
// integrates the visible cosine-weighted arc of each cross-section. The same
// meshes and light rig stay in place when two techniques are compared.
const screenAO=String.raw`
uniform int method;
float elevation(vec3 p,vec3 n,vec2 coord,float reach){
  coord=(floor(coord/texel)+.5)*texel;
  vec3 offset=at(coord)-p;
  float len=length(offset);
  if(len<.009||len>reach||any(lessThan(coord,vec2(0.)))||any(greaterThan(coord,vec2(1.))))return 0.;
  return max(0.,dot(n,offset)/len-.045)*(1.-smoothstep(.08*reach,reach,len));
}
float horizon(vec3 p,vec3 n,vec2 q,vec2 stepUV,float reach,float start){
  float h=0.;
  for(int j=0;j<5;j++){
    float x=(float(j)+start)*.2;
    h=max(h,elevation(p,n,q+stepUV*x*x,reach));
  }
  return h;
}
vec3 effect(vec2 q,vec3 base){
  vec3 p=at(q);
  vec3 leftD=p-at(q-vec2(texel.x,0.)),rightD=at(q+vec2(texel.x,0.))-p;
  vec3 upD=at(q+vec2(0.,texel.y))-p,downD=p-at(q-vec2(0.,texel.y));
  vec3 n=normalize(cross(abs(leftD.z)<abs(rightD.z)?leftD:rightD,abs(upD.z)<abs(downD.z)?upD:downD));
  if(-p.z>100.)return base;
  float reach=.12+1.95*amount;
  vec2 ray=vec2(projection[0][0],projection[1][1])*reach/(-2.*p.z);
  float random=hash(floor(q*screen));
  float covered=0.;
  if(method==1){
    for(int i=0;i<16;i++){
      float a=float(i)*2.39996+random*6.283185;
      float d=(float(i)+1.)/16.;
      vec2 sampleUV=q+vec2(cos(a),sin(a))*ray*d*d;
      covered+=min(1.,elevation(p,n,sampleUV,reach)*2.3);
    }
    covered*=2.15/16.;
  }else if(method==2){
    for(int i=0;i<8;i++){
      float a=(float(i)+random*.43)*.785398;
      covered+=horizon(p,n,q,ray*vec2(cos(a),sin(a)),reach,.93);
    }
    covered*=1.58/8.;
  }else{
    vec3 eye=normalize(-p);
    float sum=0.;
    for(int i=0;i<6;i++){
      float a=(float(i)+.5)*.52359878;
      vec2 d=vec2(cos(a),sin(a));
      vec3 across=normalize(cross(vec3(d,0.),eye));
      float weight=sqrt(max(.001,1.-pow(abs(dot(n,across)),2.)));
      float l=horizon(p,n,q,ray*d,reach,.8);
      float r=horizon(p,n,q,-ray*d,reach,.8);
      // The integral of sin(theta)*cos(theta) over the blocked arc is
      // proportional to sin(elevation)^2. Normalize by the projected normal.
      covered+=(l*l+r*r)*.5*weight;
      sum+=weight;
    }
    covered=covered/max(.01,sum)*2.6;
  }
  return base*max(.075,pow(max(0.,1.-covered),1.4));
}`;

function contact(i){
  const w=studio(0xe2ded6,{target:[0,.97,.18],yaw:.39,pitch:.39,dist:9.44,range:[.07,1.26]},{pos:[-2,8,4],shadows:false,power:1.34,fill:2.17});
  const {root}=w;
  w.floor.material.color.set(0xffecd5);
  box(root,0xf2cdb9,40,10,.35,0,2.49,-2.44);
  arch(root,0x58acae,1.58,1.51,.66,1.63,.49,0,-1.28);
  for(let j=0;j<4;j++)box(root,0xffebd6,.62,(j+1)*.56,1.65,-1.5-j*.62,(j+1)*.28,-.66,.025);
  const big=ball(root,0xf07145,.94,-.61,.94,.69,64);
  ball(root,0xffd452,.45,.665,.45,1.09);
  const small=ball(root,0xf2e2d4,.66,2.17,.66,-.23);
  cyl(root,0xc3abe9,.52,.58,2.19,.29,.98,48);
  cyl(root,0xc3abe9,.415,.2,2.19,.68,.98,48);
  if(i>=15&&i<=17||i===14||i===21){
    if(i===21){
      softbox(w);w.scene.environmentIntensity=.44;big.material.metalness=.96;
      big.material.color.set(0xf7e6cf);big.material.roughness=.15;
    }
    filter(w,screenAO,{uniforms:{method:{value:i===15?1:i===16?2:3}}});
    const guides=group(root,-.3,.043,1.74);
    ball(guides,solid(0xfff15f),.063,0,.012,0);
    const rnd=rand(632);
    if(i===15){
      for(let j=0;j<19;j++){
        const a=j*2.4,r=.2+rnd();const x=r*cos(a),z=r*sin(a);
        ball(guides,solid(z<-.08?0xf05a4e:0x127fec),.039,x,.022,z,9);
      }
    }else if(i===16){
      for(let j=0;j<8;j++){
        const a=j*PI/4,dx=cos(a),dz=sin(a);
        const hit=dz<0?1.02:0;
        link(guides,hit?0xff5f35:0x0764bb,[0,0,0],[dx,hit,dz],.012);
        for(let k=1;k<=4;k++)ball(guides,solid(hit?0xff5222:0x075ba3),.035,k*dx/4,hit*k/4,k*dz/4,9);
      }
    }else{
      for(let j=0;j<3;j++){
        const fan=mesh(guides,new T.CircleGeometry(1.06,32,.13,2.42),solid(0x0f87c4,{transparent:true,opacity:.29,side:T.DoubleSide,depthWrite:false}));
        fan.rotation.y=.19+PI*j/3;
        const rim=mesh(guides,new T.TorusGeometry(1.06,.014,6,48,2.42),solid(0x0055ad));
        rim.rotation.order='YXZ';rim.rotation.y=fan.rotation.y;rim.rotation.z=.13;
      }
    }
    if(i>=15&&i<=17)w.guide=['Sample dots','Horizon checks','Angle slices'][i-15];
    w.update=(t,u,b)=>{
      guides.visible=!!w.showGuide&&b;guides.scale.setScalar(.32+1.28*u);
      if(i===21)big.material.envMapIntensity=b?1-u*.84:1;
    };
  }else if(i===20){
    const shade=blob(root,-.61,.015,.69,3.6,2.97,.8);
    w.update=(t,u,b)=>{
      big.position.x=-.61-1.67*u*(.54+.46*sin(t*1.6));
      big.position.z=.69+.49*u;
      shade.position.x=b?-.61:big.position.x;shade.position.z=b?.69:big.position.z;
    };
  }else{
    const origin=V(.14,.045,1.84);
    const probes=group(root);
    const isCone=i===19,lines=[];
    const rnd=rand(487);
    for(let j=0;j<(isCone?6:36);j++){
      const a=j*2.4,h=.13+rnd()*.84,r=Math.sqrt(1-h*h);
      const d=V(cos(a)*r,h,sin(a)*r);
      const ray=segment(probes,solid(0x006fb3),origin,origin.clone().add(d),.011);
      if(isCone){
        ray.geometry.dispose();ray.geometry=new T.CylinderGeometry(.25,.01,1,10);
        Object.assign(ray.material,{transparent:true,depthWrite:false,opacity:.52,side:T.DoubleSide});
      }
      lines.push([ray,d]);
    }
    const shade=blob(root,origin.x,.02,origin.z,2.86,2.24,.39);
    const spheres=[big,small];
    w.update=(t,u,b)=>{
      let hits=0;
      for(const [ray,d] of lines){
        const start=origin.clone();
        const test=new T.Ray(start,d);
        let reach=isCone?1.62:b?.25+2.26*u:.36;
        let hit=false;
        for(const ball of spheres){
          const point=test.intersectSphere(new T.Sphere(ball.position,ball.geometry.parameters.radius+(isCone&&b?u*.35:0)),V());
          if(point&&point.distanceTo(start)<reach){reach=point.distanceTo(start);hit=true}
        }
        if(hit)hits++;
        ray.material.color.set(hit?0xf72615:0x047ab5);
        ray.move(start,start.clone().addScaledVector(d,reach));
        if(isCone)ray.scale.x=ray.scale.z=b?.14+1.91*u:.04;
      }
      shade.material.uniforms.amount.value=min(.84,hits/lines.length+.14);
    };
  }
  return w;
}

// Analytic projections let the learner see the individual shadow-map cells,
// the near/far transition and the size of the shadow filter in world space.
function plaza(i){
  const w=studio(0xffc86a,{pitch:.58,yaw:.26,dist:11.75,target:[.36,.67,-.21]},{shadows:false,power:3.3,fill:1.15,pos:[-7,6,-4]});
  const {root}=w;
  if(i===2||i===3){w.pitch=.827;w.dist=10.973;w.yaw=.108;w.target.set(.218,.426,.453)}
  const bases=[[-1.86,1.36,2.17],[-1.86,-1.47,2.66]];
  const motif=({1:0,2:1,3:1,4:2,5:3,6:3,7:4,8:2,12:5,13:0})[i];
  const [left,right,paving,shadow]=[
    [0xbd3843,0x283983,0xffdf96,0x573763],[0x057979,0xd36533,0xf0f5e4,0x45578a],
    [0x9b56bd,0x474bcb,0xaed3f7,0x352f66],[0xf7a131,0xd73f46,0xffbea3,0x692e41],
    [0xff7357,0x36b1b2,0xc9e5e8,0x275362],[0xffd48f,0xeeeecc,0x74d892,0x185855]
  ][motif];
  w.yaw=[.26,.68,.08,-.31,.71,.41][motif];w.pitch=[.58,.42,.81,.62,.29,.78][motif];
  const blue=mat(right),red=mat(left);
  for(const [x,z,h] of bases){
    const paint=z>0?red:blue;
    if(motif===0){
      box(root,paint,1.12,h,.92,x,h/2,z,.042);
      box(root,0xffefcb,1.16,.13,.96,x,h+.035,z,.022);
      for(let j=0;j<5;j++)box(root,z>0?0xe16944:0x888edf,.065,h-.21,.044,x-.39+j*.197,h*.5,z+.46,.018);
    }else if(motif===1){
      for(let k=0;k<6;k++)box(root,paint,1.14,h/6-.032,.96,x,h*(k+.5)/6,z,.06);
      box(root,0xfff7b9,.67,h*.82,.023,x,h*.5,z+.481,.01);
      box(root,paint,.49,h*.73,.024,x,h*.5,z+.49);
    }else if(motif===2){
      box(root,paint,1.1,h,.94,x,h/2,z,.028);
      for(const side of [-1,1])for(let k=0;k<5;k++)for(let j=0;j<3;j++)
        box(root,solid(k%2===j%2?0x344a98:0xffec84),.205,.193,.024,x-.346+.347*j,.29+.386*k,z+side*.474);
      box(root,0xf3cddb,1.15,.113,.97,x,h,z,.02);
    }else if(motif===3){
      box(root,paint,1.11,h,.934,x,h/2,z,.07);
      for(const side of [-1,1])box(root,0xfff3ca,.23,h,.06,x,h/2,z+side*.455);
      box(root,0xfff3ca,1.14,.21,.96,x,.53*h,z,.022);
      for(const d of [-1,1])ring(root,0xffe3a1,.209,.061,x+d*.247,h+.11,z,false).scale.y=.63;
    }else if(motif===4){
      box(root,paint,1.1,h,1.03,x,h/2,z,.26);
      for(const d of [-1,1]){
        ball(root,0x251638,.077,x+.21*d,h*.69,z+.499);
        cyl(root,paint,.14,.39,x+.31*d,h+.061,z,12);
      }
      box(root,0xfaf3c5,.36,.105,.044,x,h*.52,z+.51,.036);
    }else{
      box(root,paint,1.16,h-.43,.96,x,(h-.43)*.5,z);
      cyl(root,0xdb633f,.922,.71,x,h-.12,z,4,0).rotation.y=.785;
      for(let k=0;k<3;k++)box(root,0x3b5372,.23,.26,.06,x-.36+.36*k,h-.82,z+.49);
      box(root,0x734135,.39,.74,.035,x,.37,z+.492);
    }
  }
  const uni={paving:{value:col(paving)},shadowColor:{value:col(shadow)},which:{value:i},b:{value:1},u:{value:.62},t:{value:0}};
  const fx=new T.ShaderMaterial({
    uniforms:uni,vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:`
    varying vec3 p;uniform vec3 paving,shadowColor;uniform int which;uniform float b,u,t;
    float block(vec2 q,vec2 base,float h,float cell,float soften) {
      vec2 pp=(floor(q/cell)+.5)*cell-base;
      if(which==13&&b>.5)pp-=vec2(1.,.56)*max(0.,u-.53)*1.72;
      float s=clamp(pp.x,0.,1.4*h);
      float z=pp.y-s*.56;
      float distance=max(abs(pp.x-1.4*h*.5)-.59-1.4*h*.5,abs(z)-.51-.24*smoothstep(0.,.65,min(s,h*1.4-s)));
      if(which==6&&b>.5)soften*=.08+.55*s;
      return 1.-smoothstep(-soften,soften,distance);
    }
    float shade(vec2 q,float cell,float blur){
      return max(block(q,vec2(-1.86,1.36),2.17,cell,blur),block(q,vec2(-1.86,-1.47),2.66,cell,blur));
    }
    void main(){
      vec2 q=p.xz;
      float fine=.245-.237*u;
      float f=.008,blur=.007;
      if(which==1||which==2)f=b>.5&&(which==1||q.y>1.)?fine:.447;
      if(which==4)f=b>.5&&max(abs(q.x+2.56-u*5.42),abs(q.y-.36))<1.41?.017:.289;
      if(which==5||which==6)blur=b>.5||which==6?.045+.72*u:.006;
      float oc=shade(q,f,blur);
      if(which==3){
        float transition=b>.5?u*2.41+.04:.004;
        oc=mix(shade(q,.871,.01),shade(q,.018,.02),smoothstep(-transition,transition,q.x-.413));
      }
      if(which==7){
        oc=shade(q,.05,.49)*.63;
        if(b>.5)oc=max(oc,max(exp(-2.6*length(q-vec2(-1.86,1.36))),exp(-2.6*length(q-vec2(-1.86,-1.47))))*9.75*u);
      }
      if(which==8&&b>.5)oc*=smoothstep(.41,.47,u);
      if(which==13)oc=max(oc,step(.5,fract((q.x+q.y*.5)*5.))*.63*(1.-smoothstep(.04,.48,b*u)));
      if(which==12&&b>.5)oc=max(oc,u*(1.-smoothstep(.32,2.,length(q*vec2(.75,1.)-vec2(2.3*sin(t*1.82),.8))+.24*sin(q.x*2.+.5)*sin(q.y*3.))));
      vec3 c=mix(paving,shadowColor,clamp(oc,0.,1.)*.9);
      if(which==3&&abs(q.x-.413)<.03&&fract(q.y*2.)>.36)c=vec3(.71,.152,.025);
      if(which==4&&b>.5&&abs(max(abs(q.x+2.56-u*5.42),abs(q.y-.36))-1.41)<.029)c=vec3(.02,.76,.46);
      if(which==8&&abs(abs(q.x)-(.57+2.87*u))<.035)c=vec3(1.);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  });
  w.floor.material.dispose();w.floor.material=fx;
  w.update=(t,u,b)=>{uni.t.value=t;uni.u.value=u;uni.b.value=+b};
  return w;
}

function steps(){
  const w=studio(0x193558,{dist:10.4,target:[0,1.52,0],yaw:.26,pitch:.32});
  const {root}=w;
  ball(root,0xf36031,1.32,.64,1.32,0,60);
  const line=link(root,0xffef97,[-4,.7,0],[4,.7,0]);
  const samples=[];
  for(let j=0;j<19;j++){
    const o=group(root);
    ball(o,solid(0xffec77),.062);
    mesh(o,new T.SphereGeometry(1,18,11),solid(0x63fcf2,{wireframe:true,transparent:true,opacity:.22}));
    samples.push(o);
  }
  w.update=(t,u,b)=>{
    const h=.26+u*3.15;line.position.y=h;
    let x=-3.74;
    for(const o of samples){
      const d=Math.hypot(x-.64,h-1.32)-1.32;
      o.visible=x<3.75&&d>-.06;
      o.position.set(x,h,0);o.children[1].scale.setScalar(b?max(.016,d):.218);
      if(d<.02)x=4;else x+=b?d:.22;
    }
  };
  return w;
}
function figure(){
  const w=studio(0x97c1dc,{target:[0,1.64,0],yaw:.52,dist:8.85},{shadows:false});
  const body=group(w.root,0,1.59,0),proxies=group(w.root);
  const limbs=[];
  function limb(x,y,length,r,spin){
    const hinge=group(body,x,y,0);
    const bone=mesh(hinge,new T.CapsuleGeometry(r,length,6,12),0x5442cd,0,-length/2,0);
    const hint=mesh(proxies,new T.CapsuleGeometry(r*1.14,length,4,12),solid(0x22ffcc,{wireframe:true,transparent:true,opacity:.52}));
    const disk=blob(proxies,x,.011,0,2.38,2.18,.48);
    limbs.push([hinge,bone,hint,disk,spin]);
  }
  limb(0,1.06,.82,.53,0);
  for(const d of [-1,1]){limb(d*.3,-.05,1.18,.225,d);limb(.69*d,1,.94,.19,-d)}
  ball(body,0xffb83c,.435,0,1.63,0);
  box(body,0x211941,.65,.19,.24,0,1.68,.34,.09);
  w.update=(t,u,b)=>{
    proxies.visible=b;
    for(const [h,bone,hint,disk,spin] of limbs){
      h.rotation.x=spin*.57*sin(t*3);bone.getWorldPosition(hint.position);bone.getWorldQuaternion(hint.quaternion);
      disk.position.z=hint.position.z;disk.scale.setScalar(.48+u);
    }
  };
  return w;
}

function rays(){
  const w=studio(0x182b4a,{dist:10.6,yaw:.48,pitch:.53,target:[0,1.46,0]},{pos:[3.8,4,-.4]});
  const r=w.root;
  box(r,0xc65263,.93,1.92,1.46,-.29,.96,-.21,.04);
  const panel=box(r,solid(0xffecae),.21,.12,2.8,2.86,3.06,-.46);
  const origin=V(-2.58,.06,.49);
  ball(r,solid(0x48ffe0),.111,...origin.toArray());
  const paths=Array.from({length:17},()=>link(r,0xfff3b6,origin,[3,3,0],.014));
  w.update=(t,u,b)=>{
    const width=b?.24+4.64*u:.06;
    panel.scale.z=width/2.8;
    paths.forEach((o,j)=>{
      const end=V(2.86,3.06,-.46+width*(j/16-.5));
      const hit=new T.Ray(origin,end.clone().sub(origin).normalize()).intersectBox(new T.Box3(V(-.755,0,-.94),V(.175,1.92,.52)),V());
      o.move(origin,hit||end);o.material.color.set(hit?0xff7254:0x20ffc6);
    });
    w.key.shadow.radius=b?2+u*9:1;
  };
  return w;
}
function smallPeaks(){
  const w=studio(0xf0aa77,{yaw:.62,pitch:.41,target:[0,.41,0],dist:7.58},{pos:[-7,2.4,2],fill:1.24});
  const peaks=instances(w.root,new T.ConeGeometry(.25,.71,6),mat(0xfb9162),225,(p,i)=>{
    p.position.set((i%15-7)*.487,.35,(Math.floor(i/15)-7)*.476);p.scale.y=.6+.3*cos(i*.36);
    p.position.y=.35*p.scale.y;
  });
  w.update=(t,u,b)=>{peaks.scale.y=.1+u*1.82;peaks.castShadow=b};
  return w;
}
function angle(){
  const w=studio(0xf5d79c,{pitch:.31,dist:9.58,yaw:.41,target:[0,1.53,0]},{pos:[-4,6,4]});
  const o=box(w.root,0x454789,.46,1,3,-1.4,.5,0,.027),origin=V(1.64,.05,.16);
  ball(w.root,solid(0x08eb91),.105,...origin.toArray());
  const tips=link(w.root,0xef4823,origin,[-1,1,.16]);
  const arc=mesh(w.root,new T.CircleGeometry(2.31,60,0,1.28),solid(0xff5533,{side:T.DoubleSide,transparent:true,opacity:.5}),...origin.toArray());
  arc.rotation.y=PI;arc.castShadow=false;
  w.update=(t,u,b)=>{
    const h=b?.48+3.2*u:.49;o.scale.y=h;o.position.y=h/2;
    tips.move(origin,[-1.17,h,.16]);
    const fraction=Math.atan2(h-.05,2.81)/1.28;
    arc.geometry.setDrawRange(0,3*Math.round(60*fraction));
    w.hemi.intensity=1.86-h*.29;
  };
  return w;
}

export const shadows=chapter(
  [plaza,
    ['Inspect the red column’s shadow. Finer cells make its edge smoother.',false,92],
    ['The near tower gets a finer shadow. The far one can still get away with big steps.',false,89],
    ['The dashed orange line marks the change in detail. Widen the blend to hide the seam.'],
    ['Slide the green square along the shadow. Only the cells inside get sharper.'],
    ['The same filter softens the shadow near the base and out at the tip.'],
    ['Follow the edge from the column to its tip. A wider light spreads it out more at the far end.'],
    ['Look at the bases of the figures. Darkening just the ground around them makes them feel less floaty.',false,81],
    ['The white lines mark the view. Narrow it until the towers leave the view and their shadows disappear.',false,29]
  ],
  [steps,['Raise the line above the ball. Each bubble shows how far the next step can travel safely.',false,82]],
  [figure,['The wire shapes stand in for moving arms and legs. Follow the dark patches as the figure walks.',true]],
  [rays,['The block stops red rays. Green rays make it to the panel. Widen the panel to let some light through.',false,87]],
  [plaza,
    ['Follow the cloud’s shadow as it drifts past the houses.',true,87],
    ['Move past the stripes. Too much offset opens a bright gap under each column.',false,73]
  ],
  [contact,
    ['Look where the steps meet the wall. Less sky reaches the corners, so they darken.',false,57,'Even light','Occlusion','Reach'],
    ['Check the orange ball’s base. Scattered depth samples add contact shade and a little grain.',false,63,'No occlusion','SSAO','Search radius',1.25,'A small screen-space shader reads the depth of neighboring pixels. Turn on Sample dots for a sketch of the search.'],
    ['Follow the steps. Looking for the tallest obstruction in each direction gives their corners a more continuous shadow.',false,63,'No occlusion','Horizon search','Search radius',1.25,'A simplified horizon search along eight directions, inspired by HBAO. This is an independent example, without NVIDIA’s HBAO+ implementation.'],
    ['Look at the gap between the balls. Each slice estimates how much sky can still reach the gap.',false,63,'No occlusion','GTAO example','Search radius',1.25,'A simplified screen-space integral combines both horizons of six slices. Sample counts and filtering differ across renderers.'],
    ['Follow the blue rays from the floor. A ray turns red when it hits a ball. Longer rays find more blockers.',false,94],
    ['Widen each search cone. Red cones touch a ball and blue ones pass it.',false,78],
    ['The baked patch stays where the ball started. Orbit the scene to see the gap.',true,72],
    ['Watch the bright reflection along the lower edge. Nearby geometry blocks some of that shine.',false,77]
  ],
  [smallPeaks,['Tilt the view down toward the peaks. In B each bump casts its own tiny shadow.']],
  [angle,['The red slice marks the part of the sky hidden by the wall. A taller wall blocks a wider angle.']]
);
