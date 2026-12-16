import * as T from 'three';
import {V,PI,TAU,sin,cos,abs,max,min,clamp,mix,col,put,group,mesh,box,ball,cyl,blob,ring,knot,mat,solid,environment,lights,lamp,link,segment,arch,studio,softbox,chapter,wire,rand,instances,batch,updateInstances,glow,chalk,sky,texture,cabin,pine,tube} from './kit.mjs';
import {pearl} from './sculptures.mjs';
import {glass} from './rays.mjs';
import {filter} from './filter.mjs';

const porcelain=0xffe9ce;
export function vase(p,m,x=0,y=0,z=0,n=76){
  const outline=[[0,0],[.61,0],[.64,.07],[.7,.22],[.88,.46],[.99,.7],[1.04,1],[1,1.27],[.82,1.61],[.57,1.94],[.44,2.24],[.52,2.47],[.51,2.54],[.44,2.54],[.36,2.19],[.5,1.92],[0,.08]];
  return mesh(p,new T.LatheGeometry(outline.map(a=>new T.Vector2(...a)),n),m,x,y,z);
}
export function normalTexture(type=1,scale=1,n=192){
  const data=new Uint8Array(n*n*4);
  const field=(x,y)=>{
    const a=TAU*x/n,b=TAU*y/n;
    return type===1?sin(12*a)*sin(6*b):type===2?sin(22*a+2*sin(8*b))*.56+sin(b*31+2*cos(a*15))*.57:
       sin(15*a)*cos(8*b)*.84+.071*sin(78*a+b*5)*sin(53*b);
  };
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const k=(x+y*n)*4;
    const d=V(field(x-1,y)-field(x+1,y),field(x,y-1)-field(x,y+1),1/scale).normalize();
    data.set([Math.round(127.5*(1+d.x)),Math.round(127.5*(1+d.y)),Math.round(127.5*(1+d.z)),255],k);
  }
  const tex=new T.DataTexture(data,n,n);
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.wrapT=tex.wrapS=T.RepeatWrapping;tex.generateMipmaps=true;tex.needsUpdate=true;
  return tex;
}
function product(i){
  const w=studio([0x2b2151,0x354366,0x6b362c,0x91a7d3,0x261c38,0x654452,0x183c51][i%7],
    {yaw:.38,pitch:.17,dist:8.32,target:[0,1.56,0]},{power:2.42,fill:.59});
  const {root}=w;
  softbox(w,i===2?1:i===4?2:0);w.scene.environmentIntensity=.79;
  const colored=new T.MeshPhysicalMaterial({color:0xbc77fb,metalness:.25,roughness:.21});
  let model;
  if(i===1){
    model=group(root);
    cyl(root,0x9e77c9,1.47,.36,0,.18,0,72);
    knot(model,colored,1.44,0,1.76,0);
  }else if(i===3){
    model=vase(root,colored);model.scale.setScalar(1.23);
    const ear=ring(root,colored,.66,.15,1.06,1.71,0,false);ear.scale.y=1.27;
    ring(root,colored,.61,.07,0,3.10,0);
  }else if(i===18){
    model=cyl(root,colored,1.87,.386,0,1.756,0,110);
    model.rotation.x=PI*.39;model.rotation.z=-.41;
    for(let j=1;j<16;j++)ring(model,colored,.25+.1*j,.007,0,.19,0);
    cyl(model,0x182434,.19,.39);
  }else if(i===17||i===27){
    model=mesh(root,new T.TorusKnotGeometry(1.07,.424,223,27,i===17?2:3,i===17?5:4),colored,0,1.68,0);
    model.rotation.y=.63;
  }else if(i===19){
    const cushion=group(root,0,.96,0);
    model=box(cushion,colored,3.63,1.31,2.94,0,0,0,.619);
    const p=model.geometry.attributes.position;
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),z=p.getZ(j),y=p.getY(j);
      p.setY(j,y*(1.48-.14*x*x-.22*z*z));
    }
    model.geometry.computeVertexNormals();cushion.rotation.z=-.21;cushion.rotation.y=.37;w.pitch=.42;w.target.y=1;
  }else model=ball(root,colored,1.567,0,1.571,0,72);
  if([4,5,19].includes(i))colored.normalMap=normalTexture(i===4?1:i===5?3:2,i===19?.1:1);
  if(i===6){
    colored.roughnessMap=texture((c,n)=>{
      c.fillStyle='white';c.fillRect(0,0,n,n);
      for(let j=0;j<18;j++){
        c.strokeStyle='#181818';c.lineWidth=4;c.beginPath();
        c.ellipse(128,128,20+6*j,7+4*j,.57,0,TAU);c.stroke();
      }
    },256,true);
    colored.roughnessMap.repeat.set(4,3);
  }
  w.update=(t,u,b)=>{
    if(i===1){
      w.scene.environmentIntensity=b?.79:0;colored.roughness=b?.018+u*.87:.22;
      colored.metalness=b?.79:0;colored.color.set(0xf47440);
    }
    if(i===2){
      colored.color.set(0xe7925c);colored.metalness=b?1:0;colored.roughness=.055+u*.79;
    }
    if(i===3){
      const paint=col(0xffffff).setHSL(u,.8,.57,T.SRGBColorSpace);
      colored.color.copy(paint);colored.emissive.copy(paint).multiplyScalar(b?0:1);
      colored.metalness=0;w.scene.environmentIntensity=b?.39:0;
      w.hemi.intensity=b?.91:0;w.key.intensity=b?2.71:0;
      w.floor.material.emissive.set(b?0:0x899fc9);
    }
    if(i===4||i===5){
      colored.metalness=.48;colored.color.set(i===4?0x17c4ba:0xea8268);
      colored.normalScale.setScalar(b?.31+2.12*u:i===4?0:.356);
    }
    if(i===6){
      colored.color.set(0xceb3aa);colored.metalness=.86;
      colored.roughness=b?.19+.79*u:.32;
      colored.roughnessMap.repeat.set(b?4:0,b?3:0);
    }
    if(i===17){
      colored.color.set(0xbe153e);colored.roughness=.62;colored.metalness=.12;
      colored.clearcoat=b?u:0;colored.clearcoatRoughness=.04;
    }
    if(i===18){
      colored.color.set(0xffcf8d);colored.metalness=.98;colored.roughness=.28;
      const next=b?max(.001,u):0;
      if(!!next!==!!colored.anisotropy)colored.needsUpdate=true;
      colored.anisotropy=next;colored.anisotropyRotation=u*PI;
    }
    if(i===19){
      colored.color.set(0x7d174e);colored.metalness=0;colored.roughness=.94;
      colored.sheen=b?u:0;colored.sheenRoughness=.39;colored.sheenColor.set(0xff93cc);
    }
    if(i===26||i===27){
      colored.color.set(i===26?0xfc974c:0xb58aff);colored.roughness=.05+.91*u;colored.metalness=.89;
      w.scene.environmentIntensity=b?1.38:i===26?1-u*.86:0;
      if(i===26)colored.color.copy(col(0xfc974c)).multiplyScalar(b?1:1-.52*u);
      if(i===27){w.key.intensity=b?3.6:.71;colored.metalness=b?.79:0}
    }
  };return w;
}
const height=(x,z)=>.82*sin(1.58*x+.81*cos(1.66*z))*.67+.43*cos(1.49*z+.63*x)+.23*sin(3*x-1.79*z);
function relief(i){
  const w=studio(0x161e3f,{yaw:.54,pitch:.56,dist:10.35,target:[0,.46,0]},{pos:[-5,4,-1],power:3.42,fill:1.26});
  const {root}=w;
  const land=mesh(root,new T.PlaneGeometry(),mat(0xffffff,{vertexColors:true,side:T.DoubleSide}));
  const grid=mesh(root,land.geometry,solid(0x132d43,{wireframe:true,transparent:true,opacity:.73}));grid.castShadow=false;
  grid.visible=i===10;
  let cached='';
  box(root,0x1b2035,6.26,.24,4.21,0,.11,0,.08);
  w.update=(t,u,b)=>{
    const n=i===10?(b?8+Math.floor(50*u):6):i===11?107:64;
    if(cached===u+'-'+b)return;cached=u+'-'+b;
    const geo=new T.PlaneGeometry(6,4,n,Math.round(n*.67));geo.rotateX(-PI/2);
    const pos=geo.attributes.position,colors=[];
    for(let k=0;k<pos.count;k++){
      const x=pos.getX(k),z=pos.getZ(k),v=height(x,z)*.44+.54;
      const micro=i===11&&b?.161*u*sin(27*x+32*z)*cos(26*z):0;
      pos.setY(k,.411+(i===7||i===9?b?u*1.89:0:1.54)*v+micro);
      const grey=i===7&&!b;
      const color=grey?col(0xffffff).multiplyScalar(clamp(v)):col(i===11?0x743d54:0x144c88)
        .lerp(col(i===11?0xff7543:0x2ae5bc),clamp(v*1.6)).lerp(col(0xffefca),clamp((v-.6)*2.5));
      colors.push(...color.toArray());
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
    land.geometry.dispose();land.geometry=grid.geometry=geo;grid.position.y=.009;
    land.material.flatShading=i===10;land.material.needsUpdate=true;
  };return w;
}
function grooves(){
  const w=studio(0x4a2867,{dist:8.6,pitch:.44,target:[0,.51,0]});
  const r=w.root;
  box(r,0x482d39,5.57,.51,3.64,0,.26,0,.055);
  const uni={mode:{value:0}};
  const top=mesh(r,new T.PlaneGeometry(5.52,3.59),new T.ShaderMaterial({
    uniforms:uni,
    vertexShader:'varying vec3 p;varying vec2 q;void main(){p=(modelMatrix*vec4(position,1.)).xyz;q=uv;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:`
      varying vec3 p;varying vec2 q;uniform float mode;
      float gap(vec2 uv){vec2 edge=abs(fract(uv*vec2(6.,4.))-.5);return smoothstep(.37,.424,max(edge.x,edge.y));}
      void main(){
        vec3 d=normalize(cameraPosition-p);
        vec2 coord=q;float dep=0.;
        if(mode>.5)for(int j=0;j<24;j++){
          if(dep>=gap(coord))break;dep+=1./24.;
          coord-=vec2(d.x,-d.z)/max(.11,d.y)*vec2(.028,.047)/24.;
        }
        float h=gap(coord);float edge=mode>.5?dep:h;
        vec3 c=mix(vec3(.95,.65,.36),vec3(.081,.034,.068),edge);
        if(mode>.5&&dep>.0&&dep<.96)c=mix(vec3(.46,.14,.068),vec3(.091,.022,.056),dep);
        c+=vec3(.082,.02,.011)*sin(45.*coord.x+9.*cos(18.*coord.y));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }),0,.521,0);
  top.rotation.x=-PI/2;
  w.update=(t,u,b)=>{uni.mode.value=+b;w.yaw=(u-.5)*1.84;w.pitch=.12+.54*u};
  return w;
}
function surfaceMix(i){
  const w=studio(i===13?0x1d243d:0x463352,{pitch:.42,dist:8.92,yaw:.56,target:[0,1.23,0]},{power:3.1});
  const r=w.root;
  const uniforms={a:{value:1},u:{value:.55},kind:{value:i}};
  const material=new T.ShaderMaterial({uniforms,
    vertexShader:'attribute float paint;varying float blend;varying vec3 p,n;void main(){p=position;n=normal;blend=paint;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader:`
      varying float blend;varying vec3 p,n;uniform float a,u;uniform int kind;
      float noise(vec3 q){return .5+.166*(sin(q.x*4.+q.z)*cos(q.y*7.)+sin(q.y*9.+q.z*4.)+sin(q.x*13.+2.*cos(q.z*5.)));}
      float grid(vec2 v){return mod(floor(v.x)+floor(v.y),2.);}
      void main(){
        vec3 N=normalize(n);
        float v=noise(p*1.6);
        vec3 c;
        if(kind==12){
          vec3 f=pow(abs(N),vec3(5.));f/=dot(f,vec3(1.));
          vec3 q=p*(1.5+u*4.);
          float pattern=mix(grid(q.xy),dot(f,vec3(grid(q.zy),grid(q.xz),grid(q.xy))),a);
          c=mix(vec3(.04,.025,.29),vec3(.99,.64,.28),pattern);
        }else if(kind==13){
          float mask=smoothstep(1.-u-.04,1.-u,v)*a;
          c=mix(vec3(.35,.52,.69)*(.35+.65*abs(N.y))+vec3(.85)*pow(max(0.,dot(N,normalize(vec3(.3,.6,1.)))),48.),vec3(.93,.06,.015),mask);
        }else if(kind==15){
          float g=clamp(blend+u-.46,0.,1.);
          c=mix(vec3(.99,.172,.048),vec3(.03,.18,.98),g);
          if(a>.5)c=mix(vec3(.202,.048,.026)*(.61+v),vec3(.19,.71,.24)*(.43+v),g);
        }else{
          float l=kind==16?(a>.5?smoothstep(u-.07,u+.07,v):1.-u):smoothstep(-.01-a*u*2.,.01+a*u*2.,p.x+v*.38);
          c=mix(vec3(.74,.31,.09),vec3(.083,.55,.37),l)*(.57+v);
        }
        c*=.48+.52*max(0.,dot(N,normalize(vec3(-.32,.9,.49))));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
  material.defaultAttributeValues.paint=[0];
  if(i===12)box(r,material,3.33,2.81,2.91,0,1.41,0,.367);
  else if(i===13){
    vase(r,material).scale.setScalar(1.17);
  }else if(i===14)ball(r,material,1.59,0,1.59,0,61);
  else{
    const sheet=new T.PlaneGeometry(5.53,4,72,55);sheet.rotateX(-PI/2);
    const pos=sheet.attributes.position;
    for(let j=0;j<pos.count;j++){
      const x=pos.getX(j),z=pos.getZ(j);
      pos.setY(j,.69+.19*(sin(6.4*x+1.6*z)+sin(9*z+4*x)+sin(16*x+2*cos(8*z))));
    }
    if(i===15){
      const mask=new Float32Array(pos.count);
      for(let j=0;j<pos.count;j++)mask[j]=1-.68*Math.hypot(pos.getX(j),pos.getZ(j));
      sheet.setAttribute('paint',new T.BufferAttribute(mask,1));
    }
    sheet.computeVertexNormals();
    mesh(r,sheet,material);
    box(r,0x282234,5.71,.35,4.19,0,.17,0,.09);
    w.pitch=.66;w.target.y=.63;w.dist=10.11;
  }
  w.update=(t,u,b)=>{uniforms.a.value=+b;uniforms.u.value=u};
  return w;
}

function wax(i){
  const w=studio(0x140f22,{dist:8.74,pitch:.21,yaw:.37,target:[0,1.37,0]},{power:.66,fill:.31});
  const {root}=w;
  const candle=i===21;
  const surface=mat(candle?0xffe0aa:0xf98973,{roughness:.65});
  if(candle){
    cyl(root,0x71454a,1.46,.185,0,.097,0);
    cyl(root,surface,.937,2.22,0,1.31,0,64);
    for(let j=0;j<9;j++){
      const a=TAU*j/9,h=.14+.24*(1+sin(a*7));
      mesh(root,new T.CapsuleGeometry(.11,h,8,9),surface,.891*sin(a),2.31-h*.5,.891*cos(a));
    }
    cyl(root,0x462324,.046,.42,0,2.54,0);
    const flame=ball(root,solid(0xffe596),.187,0,2.88,0);
    flame.scale.y=2.03;glow(root,0xff6d25,2.47,0,2.91,0);
    const shine=lamp(root,0xff6526,2,0,2.944,.07);
    w.update=(t,u,b)=>{
      const v=.92+.08*sin(t*9)*sin(t*7);
      flame.scale.y=2.03*v;flame.rotation.z=.09*sin(t*6);
      shine.intensity=1.58*v;
      surface.emissive.set(0xf55511);surface.emissiveIntensity=b?u*.94*v:0;
    };
  }else{
    const head=group(root);
    ball(head,surface,1.46,0,1.57,0,60).scale.y=1.089;
    for(const d of [-1,1]){
      ball(head,0x36223e,.141,d*.58,1.77,1.324);
      ball(head,surface,.321,1.42*d,1.61,0).scale.set(.83,1.48,.6);
    }
    ball(head,surface,.256,0,1.37,1.46);
    const sun=new T.SpotLight(0xffd270,101,10,.36,.28);sun.position.set(-2.8,3.4,2.6);
    root.add(sun);sun.target=group(root,0,1.43,.29);
    filter(w,`vec3 effect(vec2 q,vec3 c){
      vec3 s=c;float weight=1.;
      for(int i=1;i<21;i++){
        float a=float(i)*2.4;
        vec2 uv=q+vec2(cos(a),sin(a))*sqrt(float(i))*(.004+.016*amount);
        vec3 p=readAt(uv);
        float share=step(p.b*.88,p.r)*step(.056,p.r);
        s+=share*p;weight+=share;
      }
      return mix(c,s/weight,vec3(.95,.43,.23)*step(.038,c.r));
    }`);
  }
  return w;
}
export function leafPlant(i){
  const w=studio(0x253754,{dist:8.63,pitch:.06,yaw:.12,target:[0,1.34,0],range:[-.02,.9]},{power:.78,fill:.57,pos:[-6,4,-6]});
  const r=w.root;
  const bg=sky(w,0xffae57,0x2074bc,0xfff7af);bg.sun.value.set(.22,.12,-1).normalize();
  const surfaces=[];
  const tree=group(r,0,-.056,0);
  const stem=mat(0x4a873d);
  segment(tree,stem,[0,0,0],[0,3.18,0],.044);
  for(let j=0;j<7;j++){
    const leaf=group(tree,0,.31+.37*j,0);
    leaf.rotation.z=(j%2?1:-1)*(1.24-.13*cos(j));leaf.rotation.y=sin(j*7)*.64;
    const s=new T.PlaneGeometry(1,1,12,22),p=s.attributes.position;
    const m=new T.MeshStandardMaterial({color:j%2?0x41bd53:0x8abc30,side:T.DoubleSide,roughness:.67});
    const width=1.29-.079*j,length=2.12-j*.108;
    for(let k=0;k<p.count;k++){
      const a=p.getX(k),b=p.getY(k)+.5;
      p.setXYZ(k,width*a*sin(b*PI)**.69,b*length,.37*sin(PI*b)-.38*abs(a));
    }
    s.computeVertexNormals();mesh(leaf,s,m);
    const points=Array.from({length:12},(_,k)=>[0,k/11*length,.37*sin(PI*k/11)+.014]);
    tube(leaf,0xa7c640,points,.015,24);surfaces.push(m);
  }
  if(i===24)tree.rotation.y=2.47;
  w.update=(t,u,b)=>{
    for(const m of surfaces){
      const side=i===24&&!b?T.FrontSide:T.DoubleSide;
      if(m.side!==side){m.side=side;m.needsUpdate=true}
      m.emissive.set(0xc3fb39);m.emissiveIntensity=(i===24||b)?u*.75:0;
    }
    tree.rotation.z=.085*sin(t*1.65);
  };return w;
}
function printing(i){
  const w=studio(i===28?0x3c243b:0x39396e,{pitch:.49,dist:9.27,target:[0,.98,0],yaw:.31});
  const r=w.root,rnd=rand(934);
  if(i===28){
    w.dist=7.13;w.pitch=.733;w.target.y=1.309;
    const cloth=mat(0x9b50ce,{roughness:.49});
    const g=new T.TorusGeometry(1.39,.623,38,84,TAU);
    const tube=mesh(r,g,cloth,0,1.29,0);tube.rotation.x=.43;
    cloth.normalMap=normalTexture(1,.68,184);
    w.update=(t,u,b)=>{
      cloth.normalScale.setScalar(b?1.82:0);
      cloth.normalMap.repeat.set(6-4.9*u,5-4*u);
    };
  }else if(i===29){
    const labels=[];
    for(let j=0;j<6;j++){
      const tile=group(r);
      box(tile,[0x3d57ca,0xff7644,0x65c285,0xf33c75,0x7532df,0xffae35][j],1.39,.17,1.39,0,0,0,.061);
      const oct=cyl(tile,porcelain,.469,.106,0,.113,0,j+3);oct.rotation.y=.08*j;
      labels.push(tile);
    }
    w.pitch=.86;w.target.y=.18;w.dist=10.18;
    w.update=(t,u,b)=>labels.forEach((o,j)=>{
      const d=b?1.391+.256*u:1.769+u*.63;
      o.position.set((j%3-1)*d,.175,(j<3?-.5:.5)*d);
      o.rotation.y=b?0:.295*sin(j+43);
    });
  }else if(i===30){
    box(r,0x8e4872,5.55,2.41,.21,0,1.264,.09,.044);
    const bands=group(r);
    for(let j=0;j<4;j++)box(bands,j%2?0xdb7c38:0xffca7a,5.56,.071,.331,0,2.12+j*.112,.091,.018);
    for(let j=-4;j<=4;j++)box(bands,0xd2944c,.046,1.66,.33,j*.601,1.14,.085,.016);
    w.update=(t,u,b)=>{bands.visible=b;bands.scale.y=.82+u*.27};
  }else{
    const tile=cyl(r,0xffd9a9,3.17,.46,0,.23,0,64);
    w.pitch=.813;w.target.y=.4;w.dist=10.39;
    if(i===31){
      const mat=tile.material;
      mat.map=texture((c,n)=>{
        c.fillStyle='#b7f3f6';c.fillRect(0,0,n,n);c.strokeStyle='#1735aa';c.lineWidth=19;
        for(const x of [0,n])for(const y of [0,n]){
          c.beginPath();c.arc(x,y,n*.34,0,TAU);c.stroke();
        }
      });
      w.update=(t,u,b)=>{
        const k=Math.round(2+8*u);
        mat.map.repeat.set(k,k);mat.map.offset.x=b?0:.38;
        mat.map.wrapS=b?T.RepeatWrapping:T.MirroredRepeatWrapping;
        // Make the unaligned seam visible without changing the mesh.
        const c=mat.map.image.getContext('2d');
        if(!mat.userData.original)mat.userData.original=c.getImageData(0,0,256,256);
        c.putImageData(mat.userData.original,0,0);
        if(!b){c.fillStyle='#ffbb85';c.fillRect(0,0,51,256)}
        mat.map.needsUpdate=true;
      };
    }else{
      const shapes=[];
      for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){
        if(x*x+z*z>21)continue;
        const el=group(r,x*.61,.474,z*.61);
        const petal=cyl(el,0x0f777e,.203,.045,0,0,0,14);petal.scale.z=.54;
        cyl(el,0xc63258,.083,.078,.114,.013,.023,10);
        shapes.push([el,x,z,rnd(),rnd(),rnd()]);
      }
      w.update=(t,u,b)=>shapes.forEach(([o,x,z,a,d,k])=>{
        const gain=b?u:0;
        o.position.set(x*.61+.49*(a-.5)*gain,.485,z*.61+.49*(d-.5)*gain);
        o.rotation.y=gain*k*TAU;
        if(i===33){
          o.scale.setScalar(1+gain*(sin(1.54*x+.43*z)+d)*.58);
          o.children[0].material.color.copy(col(0x0f777e)).lerp(col(0xc35e88),gain*a);
        }
      });
    }
  }
  return w;
}
function decals(i){
  const w=studio(i===35?0x353350:0xa7cee7,{yaw:i===36?.82:.27,pitch:.32,dist:9.19,target:[0,1.13,0]});
  const r=w.root;
  const color=i===35?0x4559d8:i===36?0xfd6649:0x168383;
  const width=i===35?2.45:3.12;
  for(const d of i===35?[-1,1]:[0]){
    const o=group(r,d*1.27,0,0);
    box(o,color,width,2.72,2.35,0,1.36,0,.081);
    for(const x of [-1,1]){
      for(let k=0;k<3;k++)box(o,0x242848,.127,.045,.39,width*.501*x,.46+k*.245,0,.017);
      box(o,0x303556,.133,2.81,2.44,x*width*.42,1.39,0,.038);
      for(const h of [.26,2.46])ball(o,0xf9c47f,.061,x*width*.42,h,1.222);
    }
  }
  const mark=group(r,0,1.38,1.211);
  if(i===34){
    ring(mark,porcelain,.74,.088,0,0,0,false);
    for(let j=0;j<3;j++)box(mark,porcelain,.19,.761,.057,(j-1)*.355,0,0).rotation.z=-.3;
  }else if(i===35){
    for(const d of [-1,1]){
      box(mark,0xffc841,2.45,.31,.113,d*1.27,0,0);
      box(mark,porcelain,2.45,.068,.123,d*1.27,.242,0);
    }
  }else{
    box(mark,porcelain,3.128,.51,.098,0,0,0,.034);
    box(mark,porcelain,.11,.51,2.41,1.56,0,-1.19,.042);
  }
  w.update=(t,u,b)=>{mark.visible=b;
    if(i===34)mark.scale.setScalar(.23+u);else mark.scale.y=.26+u*1.94;
  };return w;
}
function patina(i){
  const w=studio([0x322246,0x9cd4eb,0x192536,0x372143][i%4],{dist:9.04,pitch:.32,yaw:.43,target:[0,1.38,0]});
  const {root}=w;
  softbox(w,1);w.scene.environmentIntensity=.41;
  const material=mat(0xffffff,{vertexColors:true,roughness:.46,metalness:i===38?.86:.18});
  let item;
  if(i===37||i===39){
    item=box(root,material,3.41,2.7,2.86,0,1.351,0,.185);
    item.geometry.dispose();
    item.geometry=new T.BoxGeometry(3.41,2.7,2.86,61,45,53);
    for(let j=-2;j<=2;j++)box(root,0x784839,.051,2.67,.075,j*.51,1.362,1.442);
  }else if(i===38){
    item=mesh(root,new T.TorusKnotGeometry(1.02,.423,265,48),material,0,1.683,0);
    item.rotation.y=.67;
  }else if(i===40){
    item=cyl(root,material,1.56,2.76,0,1.397,0,158);
    const g=item.geometry;g.dispose();item.geometry=new T.CylinderGeometry(1.51,1.51,2.76,199,12);
  }else if(i===41){
    item=mesh(root,new T.PlaneGeometry(6.12,4.41,111,89),material,0,.371,0);
    item.geometry.rotateX(-PI/2);w.pitch=.69;w.dist=10.26;w.target.y=.51;
    box(root,0x282841,6.19,.32,4.47,0,.15,0,.04);
    material.side=T.DoubleSide;
  }else if(i===42||i===43){
    item=mesh(root,new T.IcosahedronGeometry(1.64,21),material,0,1.21,0);
    const p=item.geometry.attributes.position,noise=rand(710);
    for(let j=0;j<p.count;j++){
      const v=V().fromBufferAttribute(p,j);v.multiplyScalar(1+.083*sin(6*v.x+5*v.z)*cos(5.7*v.y)+.076*cos(4*v.z));
      v.y*=.894;p.setXYZ(j,...v.toArray());
    }
    item.geometry.computeVertexNormals();
  }else item=ball(root,material,1.62,0,1.63,0,96);
  const g=item.geometry,attr=g.attributes.position,colors=new T.Float32BufferAttribute(new Float32Array(attr.count*3),3);
  g.setAttribute('color',colors);
  const origin=attr.clone(),normal=g.attributes.normal.clone();
  let previous;
  w.update=(t,u,b)=>{
    if(previous===u+2*b)return;previous=u+2*b;
    for(let k=0;k<attr.count;k++){
      const x=origin.getX(k),y=origin.getY(k),z=origin.getZ(k);
      const v=.52+.16*(sin(x*5.1+3*z)*cos(y*7.1)+sin(y*9.2+4*z)+sin(x*13+2*cos(z*5.3)));
      const n=.5+.5*sin(100*x+54*y+17*z);
      let paint=col(0x685954),coat=col(0xffffff),m=0;
      if(i===37||i===39){
        const [d,e]=[1.705-abs(x),1.35-abs(y),1.43-abs(z)].sort((a,b)=>a-b);
        paint.set(i===37?0xe64027:0xe9ae57);coat.set(i===37?0xedcf9e:0x402c25);
        m=i===37?clamp((.41*u*(.42*v+.58*n)-e)*24):clamp(1.77*u*(1-sin(x*6.16)**2)*(.49+.51*n)*v*2.21);
      }else if(i===38){
        paint.set(0xf37c42);coat.set(0x1dc4a8);m=clamp((u+.19-v-.18*n)*13);
      }else if(i===40){
        const phase=Math.atan2(z,x)*Math.round(5+19*u),r=1+.081*cos(phase);
        if(abs(x)+abs(z)>.03)attr.setXYZ(k,x*r,y,z*r);
        m=.5+.5*cos(phase);paint.set(b?0x16171b:0xb8645b);coat.set(0xffffff);
      }else if(i===41){
        paint.set(0x91849e);coat.set(0x27305a);m=clamp((u-v)*18);attr.setY(k,.144*v);
      }else if(i===42||i===43){
        const up=normal.getY(k);
        paint.set(i===42?0x59445d:0x554339).multiplyScalar(.69+.61*v);
        coat.set(i===42?0xffffff:0x6aa323);
        m=i===42?clamp((up+.23*y+.29*v-1.41+u*1.56)*9):clamp((v+.23*up+u-1.14)*15);
      }else{
        paint.set(0xede2d8);coat.set(0x363155);m=powVein(cos(x*13+y*(10+18*u)+z*6+v*6));
      }
      paint.lerp(coat,b?m:0);colors.setXYZ(k,...paint.toArray());
    }
    if(i===38||i===41)material.roughness=b?.81-.71*u:.83;
    attr.needsUpdate=colors.needsUpdate=true;
    if(i===40||i===41)g.computeVertexNormals();
  };
  return w;
}
const powVein=v=>Math.pow(.5+.5*v,5);

export const materials=chapter(
  [product,
    ['Move the roughness slider. A polished surface reflects the studio in sharp streaks. A rough surface spreads the same light.'],
    ['The plastic reflects a white light. Copper tints the reflection orange. Make both rougher to soften the edges.',false,36],
    ['Pick a paint color. The same paint appears lighter or darker as the vase turns away from the light.',false,91],
    ['The light breaks into spots. Tilt the view and notice that the outside edge is still perfectly round.',false,38],
    ['Look inside the large highlights. A finer pattern breaks them into flecks.',false,69],
    ['Look at the bright window on the ball. Patches with different roughness blur the window by different amounts.']
  ],
  [relief,['Bright patches stand for high ground. Tilt the view and lift the peaks.',false,79]],
  [grooves,['Look along the near edge. The gaps seem deep, but the outer edge of the slab stays flat.',false,24]],
  [relief,
    ['Tilt the landscape. The front edge actually rises and falls with the height map.',false,89],
    ['Add triangles. Smaller triangles can follow the shape of a hill more closely.',false,58],
    ['Look at the ridges. Even from the side the small peaks change the outline.',false,88]
  ],
  [surfaceMix,
    ['Turn the block. A front projection stretches into stripes at the sides. Three projections keep the squares.'],
    ['Move the slider to cover the exposed metal with red paint.'],
    ['Look where teal meets orange. Widen the blend to hide the hard join.'],
    ['The blue paint acts as a guide. Wherever it spreads, grass replaces earth.',false,58,'Color guide','Grass and earth','Blue coverage'],
    ['Watch the orange material collect first in the low areas.',false,51]
  ],
  [product,
    ['The red paint stays rough. A second, smooth layer gives it a sharp reflection.',false,97],
    ['Rotate the disk. The highlight on brushed metal stretches along one direction.',false,94],
    ['Look around the cushion’s rim. The fibers catch a soft pink light at a shallow angle.',false,93]
  ],
  [pearl,['Rotate the sculpture and change the film thickness. The same point flashes different colors depending on your view.',true,62]],
  [wax,
    ['A translucent wax candle glows inside as well as on its surface. Turn up that inner glow.',true,83],
    ['The boundary of the light softens across the cheek. The red channel spreads farther than the blue one.']
  ],
  [leafPlant,
    ['The sun sits behind the leaves. Light passing through them makes the green glow.',true,84],
    ['Turn the plant. Leaves with a front face only vanish from the back. Two-sided leaves stay visible.',true,81]
  ],
  [()=>glass(8),['Look at the stripes through the ball. They bend as light changes direction at each surface.',false,66,null,null,'Glass tint']],
  [product,
    ['On a rough surface some light reflects several times between small facets. Recovering that energy brightens the ball.',false,85,null,null,null,1.25,'The slider adjusts roughness and the example models energy loss by reducing reflected environment light.'],
    ['Watch the window reflection on the knot. Increasing roughness spreads it over more of the metal.',false,27,'Diffuse shading','GGX highlights']
  ],
  [printing,
    ['Orbit the purple ring. A second texture adds a fine weave that catches the light.'],
    ['Arrange six designs on one sheet. Narrow the gaps to waste less space between them.',false,68,'Loose tiles','Packed sheet','Tile spacing'],
    ['The decorative trim is used over and over on the same panel. Look at the gold bands along the top.'],
    ['Watch the rings where neighboring copies meet. Matching the edges hides the joins.'],
    ['Look for straight rows. Move and rotate the same stamp to break up the pattern.',false,88],
    ['Change the mix. Nearby stamps borrow different sizes and colors to hide the repeating patch.',false,89]
  ],
  [decals,
    ['A printed symbol sits on top of the finished paint. Try changing its size.'],
    ['A single stripe crosses both parts. It stays aligned even at the seam.'],
    ['Rotate the box. The white band follows the corner around to the next face.']
  ],
  [patina,
    ['The corners lose paint first. Turn the box to see the lighter material beneath.'],
    ['Fresh copper turns green in patches as it ages.',false,49],
    ['Dirt builds up in the small channels between raised parts.',false,88],
    ['The outer ridges show up bright. The inner grooves turn dark. Try adding more ridges.'],
    ['Water gathers in the low spots. The surface darkens and starts to reflect the sky.',false,57],
    ['Look at the top of the rock. Snow builds up where it can rest, leaving steep sides exposed.',false,61],
    ['Small patches of moss spread and merge across the rock.',false,63],
    ['Follow a vein as you rotate the stone. Changing a formula changes the spacing of the veins.']
  ]
);
