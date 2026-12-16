import * as T from 'three';
import {TAU,cos,sin,abs,PI,mat,solid,cyl,ball,box,group,environment,mesh,instances,rand,lights,col} from './core.mjs';
export function waves(lesson=2){
  const w=environment({pitch:.236,yaw:.06,target:[0,.37,0],dist:7.9,fov:38,range:[.05,.92]});
  const {root}=w;
  const uniforms={clock:{value:0},amp:{value:1},small:{value:1},foam:{value:0},sideways:{value:1}};
  const water=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
    vertexShader:[
      'uniform float clock,amp,small,sideways;varying vec3 P,N;varying float h;',
      'void wave(vec2 q, vec2 dir, float l, float s, inout vec3 p, inout vec3 dx, inout vec3 dz){',
      'float k=6.283185/l;float v=sqrt(9.81/k);vec2 d=normalize(dir);float a=amp*s/k;float f=k*(dot(d,q)-v*clock);',
      'float si=sin(f),co=cos(f);p.xz+=d*a*co*sideways;p.y+=a*si;',
      'vec3 g=vec3(-d.x*si,co,-d.y*si)*a*k;dx+=g*d.x;dz+=g*d.y;}',
      'void main(){vec3 p=position;vec2 q=p.xz;vec3 dx=vec3(1.,0.,0.),dz=vec3(0.,0.,1.);',
      'wave(q,vec2(.7,.6),4.7,.31,p,dx,dz);wave(q,vec2(-.55,.91),2.04,.22*small,p,dx,dz);wave(q,vec2(-.49,-.95),1.25,.16*small,p,dx,dz);',
      'wave(q,vec2(.37,-.91),.48,.085*small,p,dx,dz);wave(q,vec2(.05,.97),.33,.054*small,p,dx,dz);',
      'P=p;N=cross(dz,dx);h=p.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}'
    ].join('\n'),
    fragmentShader:[
      'varying vec3 P,N;varying float h;uniform float clock,foam;',
      'void main(){vec3 V=normalize(cameraPosition-P);vec3 n=normalize(N);vec3 r=reflect(-V,n);',
      'vec3 sun=normalize(vec3(.48,.19,-1.));float glint=pow(max(0.,dot(r,sun)),110.);float halo=pow(max(0.,dot(r,sun)),9.);',
      'float fres=pow(1.-abs(dot(n,V)),3.);',
      'vec3 deep=mix(vec3(.014,.11,.26),vec3(.04,.84,.86),smoothstep(-.7,.58,h+n.z*.39));',
      'vec3 sky=mix(vec3(1.,.78,.53),vec3(.26,.73,.88),smoothstep(.05,.88,r.y));',
      'vec3 color=mix(deep,sky,.04+fres*.74)+vec3(1.,.9,.72)*(glint*2.+halo*.21);',
      'float fleck=.04*sin(P.x*44.+P.z*32.)+.021*cos(39.*P.z+P.y*33.);color=mix(color,vec3(.86,1.,1.),foam*smoothstep(.192,.31,h+fleck));',
      'float mist=smoothstep(8.,33.,length(cameraPosition-P));gl_FragColor=vec4(mix(color,vec3(.97,.73,.54),mist*.77),1.);}'
    ].join('\n')});
  const geo=new T.PlaneGeometry(66,66,210,210);geo.rotateX(-PI/2);
  // Concentrate vertices around the viewer, while keeping a distant horizon.
  const attr=geo.attributes.position;
  for(let i=0;i<attr.count;i++){
    const map=v=>v*(.32+.68*(v/33)**2);
    attr.setXYZ(i,map(attr.getX(i)),0,map(attr.getZ(i)));
  }
  mesh(root,geo,water);
  const sky=mesh(root,new T.SphereGeometry(95,48,30),new T.ShaderMaterial({
    side:T.BackSide,vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+cameraPosition,1.);}',
    fragmentShader:'varying vec3 dir;void main(){vec3 d=normalize(dir);float r=length(d-normalize(vec3(.38,.125,-1.)));vec3 c=mix(vec3(1.,.68,.49),vec3(.07,.53,.78),smoothstep(-.04,.32,d.y));c+=vec3(1.,.62,.29)*exp(-7.*r);c+=vec3(.6,.68,.98)*(1.-smoothstep(.063,.065,r));gl_FragColor=vec4(c,1.);}'
  }));
  sky.frustumCulled=false;
  const rnd=rand(901);
  instances(root,new T.ConeGeometry(1,1,7),solid(0xffffff),44,(p,i)=>{
    const a=i*.27,h=.15+rnd()**2*4.3,d=19+rnd()*9;
    p.position.set(sin(a)*d,-.61,cos(a)*d);p.scale.set(3+rnd()*6,h,.91+rnd()*4);
    return col(0x676481).lerp(col(0xf8a88f),.4+rnd()*.5);
  });
  const boat=group(root,-.67,0,1);
  const hull=cyl(boat,0xb74b26,.42,.3,0,.18,0,14,.66);
  hull.scale.set(1.95,1,.65);cyl(boat,0x78351f,.038,2.06,0,1.16,0,8);
  const sail=(verts,c)=>{
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(verts.flat(),3));
    geometry.computeVertexNormals();mesh(boat,geometry,mat(c,{side:T.DoubleSide}));
  };
  sail([[-.97,.53,.055],[-.08,.49,.08],[-.08,2.19,.06]],0xfff2c8);
  sail([[.065,.54,.05],[.99,.56,.05],[.065,1.96,.05]],0xff722f);
  sail([[-.04,2.17,.04],[-.48,2.15,.04],[-.04,2.33,.04]],0xff5337);
  boat.rotation.order='YXZ';
  lights(w,{power:2.45,pos:[3,4,3],fill:1.63});
  w.update=(t,u,on)=>{
    const amp=lesson===1?1.07:lesson===6?1.413:on?.15+u*1.53:.015,clock=t*.65;
    uniforms.small.value=lesson===1?(on?u*1.36:0):1;
    uniforms.foam.value=lesson===6&&on?u:0;
    uniforms.sideways.value=lesson===2&&on?u*1.21:lesson===2?0:1;
    if(lesson===6)boat.visible=false;
    uniforms.clock.value=clock;uniforms.amp.value=amp;
    let x=-.62+.24*sin(.33*t),z=.84,y=0,sx=0,sz=0;
    for(const [a,b,l,s] of [[.7,.6,4.7,.31],[-.55,.91,2.04,.22],[-.49,-.95,1.25,.16]]){
      const k=TAU/l,d=Math.hypot(a,b),f=k*((a*x+b*z)/d-Math.sqrt(9.81/k)*clock);
      const strength=l===4.7?amp:amp*uniforms.small.value;
      y+=sin(f)*strength*s/k;sx+=a/d*strength*cos(f)*s;sz+=b/d*strength*cos(f)*s;
    }
    boat.position.set(x,y+.026,z);boat.rotation.set(-sz*.37,-.26+.16*cos(t*.4),sx*.5);
    w.pitch=lesson===6?.37:lesson===1?.27:.185;if(lesson===1){w.yaw=-.61;w.dist=9.76}
  };
  return w;
}

export function cloth(){
  const w=environment({yaw:.16,pitch:.15,dist:8.6,bg:0xb6d3ff,fov:32,range:[-.8,.99]});
  const p=w.root,cloth=new T.PlaneGeometry(4.52,2.47,90,48);
  const raw=cloth.attributes.position.array.slice();
  const flags=mesh(p,cloth,new T.ShaderMaterial({side:T.DoubleSide,
    vertexShader:'varying vec3 n;varying vec2 tex;void main(){tex=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 n;varying vec2 tex;void main(){vec2 v=tex*vec2(10.,6.);float ok=mod(floor(v.x)+floor(v.y),2.);vec3 color=mix(vec3(.18,.12,.85),vec3(1.,.98,.81),ok);float shade=abs(dot(normalize(n),normalize(vec3(-.7,.9,.71))));color*=.51+.53*shade;float weave=.02*sin(530.*tex.x)+.022*sin(620.*tex.y);gl_FragColor=vec4(color+weave,1.);}'
  }),.2,.52,.12);
  lights(w,{power:2.32});cyl(p,0x303150,.049,6.1,-2.06,-.92,.12);ball(p,0xff5d23,.12,-2.06,2.15,.12);
  const rnd=rand(48);
  instances(p,new T.SphereGeometry(1,15,9),solid(0xffffff),36,(o,i)=>{
    o.position.set(-11+rnd()*22,-3.4+rnd()*2.7,-5.5-rnd()*6);o.scale.set(2.7,.94,1.28);return i%3?0xe1ecfa:0xfffbf1;
  });
  w.update=(t,u,on)=>{
    const speed=on?.3+u*4.2:.05,force=on?.1+u*.9:0;
    const pos=cloth.attributes.position;
    for(let j=0;j<pos.count;j++){
      const i=3*j,a=raw[i]/4.52+.5,b=raw[i+1];
      const phase=TAU*1.62*a-speed*t-.65*b;
      const drape=1-force;
      pos.setXYZ(j,raw[i]-a*a*(.32+.71*drape)+.1*force*a*sin(phase),b-.68*drape*a*a+.24*a*sin(phase*.6+.42*t)*force,
        .03+a*force*(.77*sin(phase)+.19*cos(phase*2.33)+.09*sin(phase*3.1+b))+.057*cos(a*14));
    }
    pos.needsUpdate=true;cloth.computeVertexNormals();flags.rotation.y=-.05;
  };
  return w;
}

export function sparks(){
  const w=environment({yaw:0,pitch:.38,dist:8.6,fov:35,bg:0x080918});
  const N=8400,rnd=rand(9),p=new T.BufferGeometry(),a=new Float32Array(N*3);
  for(let i=0;i<a.length;i++)a[i]=rnd();
  p.setAttribute('position',new T.BufferAttribute(a,3));
  const uniforms={clock:{value:0},amount:{value:.45},dpr:{value:1}};
  const o=new T.Points(p,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:[
      'uniform float clock,amount,dpr;varying vec3 color;',
      'void main(){vec3 a=position;float phase=fract(a.x+.10*clock);float theta=6.28318*(floor(a.y*4.)*.25+phase*.76+.04*clock+.052*a.z)+sin(phase*9.)*.05;',
      'float r=sqrt(phase)*3.81;vec3 p=vec3(cos(theta)*r,(a.z-.5)*(.32+r*.21)+sin(theta*2.)*.95*(1.-phase),sin(theta)*r);',
      'p.y+=sin(phase*18.-clock)*amount*.68;p+=vec3(a.z,a.x,a.y)*.3;',
      'vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=dpr*(1.7+6.*pow(a.z,5.))*8./(-v.z);',
      'color=mix(vec3(1.,.34,.045),vec3(.29,.105,1.),pow(phase,.68))*(.38+.58*pow(a.z,2.));}'
    ].join('\n'),fragmentShader:'varying vec3 color;void main(){float v=max(0.,1.-length(gl_PointCoord-.5)*2.);gl_FragColor=vec4(color,v*v);}'
  }));
  o.frustumCulled=false;w.root.add(o);
  const core=ball(w.root,solid(0xffecbd),.32);
  w.update=(t,u,on)=>{
    p.setDrawRange(0,on?Math.floor(350+8050*u):130);
    uniforms.clock.value=t;uniforms.amount.value=u;
    w.pitch=.43+.19*sin(.24*t);w.root.rotation.z=.21;
    core.scale.setScalar(.5+.1*sin(t*3));
  };
  w.render=(r,width,height)=>{uniforms.dpr.value=height/208;r.render(w.scene,w.camera)};
  return w;
}
