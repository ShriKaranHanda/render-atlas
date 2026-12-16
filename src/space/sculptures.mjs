import * as T from 'three';
import {V,TAU,PI,sin,cos,abs,max,min,rand,environment,mesh,solid,mat,put,group,ball,box,cyl,blob,tube,instances,lights} from './core.mjs';

// A depth-writing surface hides the points on the far side of every peak.
export function terrain(){
  const w=environment({bg:0x0a0c09,pitch:.23,dist:8,fov:34,yaw:0,target:[0,.39,0],range:[.1,1.1],limit:1.2});
  const rnd=rand(314),g=new T.PlaneGeometry(22,16,252,160);g.rotateX(-PI/2);
  const uniforms={clock:{value:0},gain:{value:1},pointsize:{value:1}};
  const shape=[
    'uniform float clock,gain,pointsize;',
    'varying float h;varying vec2 grid;varying float faint;',
    'float hill(vec2 q,vec2 o,float a){vec2 d=q-o;return exp(-a*dot(d,d));}',
    'void main(){vec3 p=position; vec2 q=p.xz;',
    'q.x+=0.34*sin(clock*.19+q.y*1.4);q.y+=.31*cos(clock*.25+q.x*.73);',
    'float b=1.27*hill(q,vec2(2.7,-1.1),.3)+1.62*hill(q,vec2(-2.75,-1.6),.41)+.8*hill(q,vec2(-1.3,2.),.52);',
    'float a=.25*sin(q.x*1.7+q.y*.68+clock*.45)+.16*sin(q.y*2.28+q.x*.85)+.07*cos(q.x*3.98+q.y*2.+clock*.48);',
    'float r=.08*sin(q.x*5.2+sin(q.y*3.1))+.056*cos(q.y*6.4+3.*sin(q.x))+.022*sin(q.x*14.+q.y*4.);',
    'p.y=-.63+gain*(b+a+r+.18*sin(q.x+.5*clock)); h=p.y;grid=uv*vec2(252.,160.);',
    'vec4 view=modelViewMatrix*vec4(p,1.);faint=smoothstep(1.0,5.,-view.z)*(1.-smoothstep(9.,15.,-view.z));',
    'gl_Position=projectionMatrix*view;gl_PointSize=clamp(pointsize*11./(-view.z),1.,7.);}'
  ].join('\n');
  const skin=mesh(w.root,g,new T.ShaderMaterial({uniforms,vertexShader:shape,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:4,
    fragmentShader:'varying float h;varying vec2 grid;varying float faint;void main(){float f=abs(fract(grid.y/3.)-.5)/max(fwidth(grid.y)/3.,.001);float line=1.-smoothstep(.04,.63,f);vec3 v=vec3(.039,.047,.035)+vec3(.52,.72,.17)*faint*(.018+h*.016+line*(.11+max(0.,h)*.15));gl_FragColor=vec4(v,1.);}' }));
  const dots=new T.Points(g,new T.ShaderMaterial({uniforms,vertexShader:shape,
    fragmentShader:'varying float h;varying float faint;void main(){if(length(gl_PointCoord-.5)>.49)discard;gl_FragColor=vec4(mix(vec3(.12,.158,.05),vec3(.89,1.,.32),faint*clamp(.74+h*.37,.21,1.)),1.);}' }));
  dots.renderOrder=2;w.root.add(dots);
  const stars=new T.BufferGeometry();const positions=[];
  for(let i=0;i<1100;i++)positions.push(22*rnd()-11,rnd()*8,-6-rnd()*4);
  stars.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  put(w.scene,new T.Points(stars,new T.PointsMaterial({color:0xd3f788,size:.022,opacity:.6,transparent:true})));
  const sun=mesh(w.scene,new T.CircleGeometry(1.95,128),new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;void main(){float d=length(fract(v*90.)-.5);float a=smoothstep(.02,1.,v.y);float z=1.-smoothstep(.1+a*.57,.18+a*.57,d);gl_FragColor=vec4(.84,1.,.29,z*clamp(a*2.+.06,0.,1.));}'}),.95,.68,-4.5);
  w.update=(t,u,on,aspect)=>{
    uniforms.clock.value=t;uniforms.gain.value=on?.5+.98*u:.02;
    w.pitch=.235+.025*sin(.27*t);w.yaw=.075*sin(t*.23);w.dist=aspect<1.2?9.9:8;
    sun.position.y=.72+.2*sin(t*.32);sun.position.x=.9+.38*sin(.2*t);
    skin.frustumCulled=dots.frustumCulled=false;
  };
  w.cameraReady=()=>sun.quaternion.copy(w.camera.quaternion);
  w.render=(r,width,height)=>{uniforms.pointsize.value=Math.max(1.25,height/225);r.render(w.scene,w.camera)};
  return w;
}

// Sculpted continuous cross section with a small spiral flute. All the bands
// are evaluated in reflection space so moving around it changes the highlights.
export function pearl(){
  const w=environment({pitch:.1,yaw:0,dist:7.9,fov:33});
  const slices=480,rings=88,geo=new T.BufferGeometry(),ps=[],uv=[],ix=[];
  const curve=new T.Curve();
  curve.getPoint=(u,v=V())=>{
    const a=u*TAU,l=1.26+.39*cos(3*a+.52);
    return v.set(l*cos(a),l*sin(a),.58*sin(3*a+.52)+.17*cos(a*2));
  };
  const frame=curve.computeFrenetFrames(slices,true);
  for(let k=0;k<=slices;k++){
    const s=k/slices,p=curve.getPointAt(s),n=frame.normals[k],b=frame.binormals[k];
    for(let j=0;j<=rings;j++){
      const v=j/rings,a=TAU*v,r=(.62+.115*sin(s*TAU*3+.62))*(1+.047*cos(6*a+s*TAU*12)+.011*cos(48*s*TAU+3*a));
      const pt=p.clone().addScaledVector(n,cos(a)*r).addScaledVector(b,sin(a)*r);
      ps.push(...pt.toArray());uv.push(s,v);
      if(j<rings&&k<slices){
        const l=k*(rings+1)+j,r=l+rings+1;
        ix.push(l,l+1,r,r,l+1,r+1);
      }
    }
  }
  geo.setIndex(ix);geo.setAttribute('position',new T.Float32BufferAttribute(ps,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  // Smooth the duplicated UV seam in both directions.
  const normal=geo.attributes.normal;
  function join(a,b){
    const n=V().fromBufferAttribute(normal,a).add(V().fromBufferAttribute(normal,b)).normalize();
    normal.setXYZ(a,n.x,n.y,n.z);normal.setXYZ(b,n.x,n.y,n.z);
  }
  for(let k=0;k<=slices;k++)join(k*(rings+1),(k+1)*(rings+1)-1);
  for(let j=0;j<=rings;j++)join(j,slices*(rings+1)+j);
  const uniforms={clock:{value:0},amount:{value:.5},surface:{value:0},enabled:{value:1}};
  const o=mesh(w.root,geo,new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:[
    'varying vec3 n,p;varying vec2 v;',
    'void main(){n=normalMatrix*normal;vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;v=uv;gl_Position=projectionMatrix*q;}'
  ].join('\n'),fragmentShader:[
    'varying vec3 n,p;varying vec2 v;uniform float clock,amount,surface,enabled;',
    'float lobe(vec3 a, vec3 s, float power){return pow(max(0.,dot(a,normalize(s))),power);}',
    'float strip(float v,float c,float w){return 1.-smoothstep(w*.43,w,abs(v-c));}',
    'void main(){vec3 N=normalize(n),V=normalize(-p);if(dot(V,N)<0.)N=-N;',
    'vec3 R=reflect(-V,N);float m=dot(N,V);float ed=pow(1.-m,2.2);',
    'float ridges=sin(6.283185*(v.x*48.+v.y*3.));',
    'float light=dot(N,normalize(vec3(-.55,.74,.4)));',
    'float angle=R.y+.3*R.x+.11*sin(6.*R.z+.47*clock);',
    'float phase=amount*7.+1.18*R.x+2.8*R.y+2.4*sin(N.x*1.96+N.y*1.28)+1.9*m+.18*sin(clock*.6);',
    'vec3 film=.49+.48*cos(phase+vec3(.3,2.92,4.68));',
    'vec3 hemi=mix(vec3(.116,.042,.218),vec3(.83,.82,1.),smoothstep(-.94,.97,angle));',
    'vec3 color=vec3(.07,.026,.14)+film*vec3(.87,.76,.91)*(.4+.57*pow(m,.4))+.16*hemi;',
    'color=mix(hemi,color,enabled);',
    'color*=.66+.38*smoothstep(-.45,.5,light);',
    'color+=vec3(.12,.72,1.)*.54*lobe(R,vec3(.4,-.31,.7),4.)+vec3(1.,.18,.37)*.68*lobe(R,vec3(-.56,.16,.82),6.);',
    'color+=vec3(.16,.085,.22)*ridges*.36; color*=1.-.29*strip(angle,-.12,.24);',
    'if(surface>.5&&surface<1.5){color=vec3(.14,.148,.19)+hemi*.87; color*=1.-.8*strip(angle,-.15,.32);}',
    'vec3 spec=vec3(.72,.95,1.)*strip(angle,.73,.108)*.73+vec3(1.,.62,.96)*strip(R.x+.43*R.y,.61,.068)*.6;',
    'spec+=vec3(.94,.99,1.)*(lobe(R,vec3(-.68,.45,.72),13.)+lobe(R,vec3(.53,.52,.56),37.));',
    'spec+=vec3(1.,.71,.49)*strip(angle,-.7,.10)*.72;spec+=ed*vec3(.52,.54,.71);',
    'color+=spec;if(surface>1.5){color=mix(vec3(.32,.035,.044),vec3(1.,.53,.313),light*.48+.51)+spec*.068+ed*.095;}',
    'gl_FragColor=vec4(color,1.);}'
  ].join('\n')}));
  w.update=(t,u,on,aspect)=>{
    uniforms.clock.value=t;uniforms.amount.value=u;uniforms.enabled.value=on?1:0;
    uniforms.surface.value=w.finish||0;
    o.rotation.set(-.32+.18*cos(t*.35),-.47+.42*sin(t*.29),t*.155+.12);
    w.dist=aspect<1.15?9.72:8.49;
  };
  return w;
}

export function construct(){
  const w=environment({ortho:5.45,dist:10,yaw:-.53,pitch:.34,target:[0,.34,0],range:[.08,1.2]});
  const root=w.root;
  const red=mat(0xff4019),blue=mat(0x1945d7),black=mat(0x201f1d),gold=mat(0xffb323),ivory=mat(0xffefcd);
  const floor=mesh(root,new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.21}),0,-1.6,0);
  floor.rotation.x=-PI/2;floor.castShadow=false;
  lights(w,{shadows:true,sky:0xfffdf3,ground:0xffc592,power:2.85,fill:1.51,pos:[-4,8,5]});
  const arch=group(root,-.95,-.27,-.1);
  const path=new T.Shape();
  path.moveTo(-1.27,-1.32);path.lineTo(-1.27,0);
  path.absarc(0,0,1.27,PI,0,true);path.lineTo(1.27,-1.32);path.lineTo(.6,-1.32);
  path.lineTo(.6,0);path.absarc(0,0,.6,0,PI,false);path.lineTo(-.6,-1.32);path.closePath();
  mesh(arch,new T.ExtrudeGeometry(path,{depth:.96,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.014,bevelThickness:.015,curveSegments:54}),blue,0,0,-.48);
  const stack=group(root,1.12,-1.6,-.6),discs=[];
  for(let j=0;j<12;j++){
    const piece=cyl(stack,j===11?black:ivory,.84,.154,0,j*.21+.08,0,64);discs.push(piece);
  }
  const sphere=ball(root,red,1.012,-.95,2.025,-.1,72);
  ball(root,black,.42,-.91,-1.18,.78);
  const orb=ball(root,gold,.59,1.23,1.61,-.6,54);
  const twist=group(root,1.38,-.95,1.2);
  const pts=[];
  for(let i=0;i<=170;i++){
    const a=i/170;
    pts.push([-1.23+2.35*a,.46*cos(a*TAU*5.5),.46*sin(a*TAU*5.5)]);
  }
  tube(twist,red,pts,.118,282);
  blob(root,0,-1.598,0,7.6,4.2,.4,0x6c4c2f);
  blob(root,-1,-1.594,-.1,3.7,2.05,.42,0x553f25);
  w.update=(t,u,on,aspect)=>{
    const off=on?u:0;
    w.ortho=aspect<1.18?6.98:6.25;w.yaw=-.55+.16*sin(t*.36);
    twist.rotation.x=t*.82;
    sphere.position.y=2.03+(.53+.47*sin(t*1.59))*.46*off;
    discs.forEach((o,i)=>{o.position.y=.079+i*(.179+off*.074);o.position.x=off*.34*sin(.77*t+i*.5)});
    orb.position.y=1.185+off*.82+.08*sin(t*1.6);
    orb.position.x=1.13+discs.at(-1).position.x;
  };
  return w;
}
