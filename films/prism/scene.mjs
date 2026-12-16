import {T,V,PI,TAU,sin,cos,mix,clamp,environment,mesh,group,put,box,ball,mat,solid,lights,softbox,batch,updateInstances,rand,dispose} from '../../src/space/kit.mjs';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {pearl} from '../../src/space/sculptures.mjs';
import {chapters} from '../../src/space/catalog.mjs';
import {titles,ramp,settle} from './type.mjs';

// A 60 fps edit. All title passes use orthographic 3D cameras. The opening and
// comparison passes are composited over native Blender, WebGL and C++ frames.
const reel=[
  ['Shadows & occlusion',16],['Reflections',3],['Ray tracing',9],['Materials',20],
  ['Geometry',12],['Atmosphere',9],['Water',2],['Foliage',1],
  ['Camera effects',14],['Anti-aliasing & upscaling',11],['Animation',3],
  ['VFX & physics',8],['Game feel',8],['Audio',1],['World building',14],['Performance',11]
];
function vault(w,offset){
  const a=mesh(w.scene,new T.SphereGeometry(120,52,32),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{center:{value:offset}},
    vertexShader:'varying vec3 v;void main(){v=normalMatrix*position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+cameraPosition,1.);}',
    fragmentShader:[
      'varying vec3 v;uniform float center;',
      'void main(){vec3 p=normalize(v);float d=length(vec2(p.x-center,p.y*1.35-.005));',
      'vec3 c=vec3(.035,.027,.072)+vec3(.31,.196,.54)*exp(-19.*d*d);',
      'c+=.045*vec3(1.,.37,1.)*exp(-abs(p.y+.38)*10.);',
      'gl_FragColor=vec4(c,1.);}'
    ].join('\n')}));
  a.renderOrder=-1;a.frustumCulled=false;
}
function sku(p,x,y,z,s){
  const o=group(p,x,y,z);o.scale.setScalar(s);o.rotation.set(.52,-PI/4,0);
  for(let j=0;j<3;j++)box(o,mat([0x8765dc,0xc7adff,0xece2ff][j],{roughness:.22,metalness:.35}),.76,.149,.76,0,(j-1)*.222,0,.042);
  return o;
}
function intro(faces){
  const w=pearl(),labels=titles(faces),obj=w.root.children[0];
  vault(w,.231);
  labels.line('Render Atlas',-736,388,64,{tracking:-.047,span:.4});
  const icon=sku(labels.root,-811,386,0,62);
  labels.line('Graphics',-850,99,263,{span:.54,tracking:-.067,maxWidth:893,enter:62});
  labels.line('in motion.',-852,-114,263,{ink:1,span:.62,tracking:-.064,reveal:.3,maxWidth:962,enter:68});
  labels.line('Explore 345 interactive 3D lessons.',-838,-313,57,{weight:535,reveal:.86,span:.48,enter:39,maxWidth:930});
  // One continuous material reveal across the actual curved surface.
  const sh=obj.material;
  sh.uniforms.edge={value:0};
  sh.fragmentShader='uniform float edge;\n'+sh.fragmentShader.replace('gl_FragColor=vec4(color,1.);}',
    'vec3 chrome=(vec3(.14,.148,.19)+hemi*.87)*(1.-.8*strip(angle,-.15,.32))+spec;'+
    'float gap=p.x-edge;vec3 c=mix(chrome,color,smoothstep(-.047,.047,gap));'+
    'gl_FragColor=vec4(c+.45*vec3(1.,.8,.98)*(1.-smoothstep(.011,.052,abs(gap))),1.);}');
  return {w,labels,render(r,t){
    const e=settle(t,0,1.14);
    w.frame(.43+t*1.71,.43+.055*sin(t*1.15),true,16/9,.29-.27*e,.056*sin(1.61*t));
    icon.rotation.y=-PI/4-.59*(1-e)+.12*sin(t*2.4);
    w.root.position.set(2.396+.45*(1-e),.04,.062);
    w.root.rotation.z=.17+.53*(1-e);
    w.root.scale.setScalar(.744+.124*(1-e)+.014*t);
    sh.uniforms.edge.value=4.95-5.31*ramp(t,.06,1.67);
    r.render(w.scene,w.camera);labels.draw(r,t);
  }};
}
function ending(faces){
  const labels=titles(faces),w=environment({dist:9,pitch:.45,yaw:-.77,fov:33});
  vault(w,-.28);softbox(w,1);w.scene.environmentIntensity=.62;
  lights(w,{sun:0xffc9ee,sky:0xefeeff,ground:0xa888f9,fill:1.67,power:2.74});
  const random=rand(29293);
  const tiles=batch(w.root,new RoundedBoxGeometry(1,1,1,2,.113),mat(0xffffff,{metalness:.55,roughness:.205}),345);
  const orbits=Array.from({length:345},(_,i)=>({
    phase:TAU*i/34+.73*random(),r:.36+random()*3.11,y:(random()-.5)*6.21,
    color:[0x8450fa,0xca9aff,0xf1d7ff][Math.floor(i/115)]
  }));
  labels.line('Render Atlas',-306,64,212,{maxWidth:1142,angle:.06,tracking:-.059,ink:1,reveal:2.02,enter:56,span:.57});
  labels.line('ratlas.shrikaranhanda.com',-293,-131,78,{maxWidth:1134,weight:535,reveal:2.35,enter:39,span:.49});
  return {w,labels,render(r,t){
    const align=ramp(t,.21,1.89),shift=ramp(t,.95,2.01);
    w.frame(t,1,true,16/9,-1.63*(1-align)+.052*sin(t*1.73),.32*(1-align));
    const towards=V(-3.028*shift,.041,0).applyQuaternion(w.camera.quaternion);
    w.root.position.copy(towards);
    w.root.scale.setScalar(1.06-.388*shift+.018*sin(t*2.019));
    updateInstances(tiles,345,(m,i)=>{
      const {phase,r,y,color}=orbits[i],layer=Math.floor(i/115),cell=i%115,angle=phase+t*2.79;
      const s=ramp(t,.16+.003*cell,1.61+.0028*cell);
      const cellSize=2.51;
      m.position.set(mix(r*cos(angle),((cell%23)-11)*cellSize/23,s),mix(y,(layer-1)*(.84+.051*sin(t*3)),s),
        mix(r*sin(angle),(Math.floor(cell/23)-2)*cellSize/5,s));
      m.rotation.set((1-s)*(t+phase),(1-s)*(angle*2.2),(1-s)*1.37*phase);
      m.scale.set(mix(.14,cellSize/23,s),mix(.17,.459,s),mix(.345,cellSize/5,s));
      return color;
    });
    r.render(w.scene,w.camera);labels.draw(r,t);
  }};
}
function chapterTitle(labels,c,title){
  const item=String(c).padStart(2,'0');
  labels.line(item+'   /   '+title,-849,-390,80,{maxWidth:1180,plate:true,ink:1,span:0,angle:.085,z:110});
}
function lesson(faces,c){
  const [title,which]=reel[c-2],labels=titles(faces);
  const w=chapters[c][which-1].make();
  // The browser's sample markers, labels, faux contact patches and sprite
  // glints are omitted. Every visible prop is geometry with a camera and depth.
  w.scene.traverse(o=>{
    if(o.isSprite||o.material?.uniforms?.shade&&o.geometry?.type==='PlaneGeometry')o.layers.disableAll();
  });
  if(c===5)vault(w,0);
  chapterTitle(labels,c,title);
  return {w,labels,render(r,t){
    const f=t/.75,u=ramp(f),slide=.4*(f-.5);
    let amount=.49+.42*u,clock=.91+f*.83;
    if(c===3)amount=.3+.44*u;
    if(c===5)amount=.27+.4*u;
    if(c===6)amount=.09+.85*u;
    if(c===12)amount=.26+.62*u;
    if(c===13)clock=.58+1.08*f;
    if(c===14)clock=.94+.81*f;
    if(c===15){clock=1.027+1.949*f;amount=.94}
    if(c===16){clock=1.681*f+.03;amount=.86}
    w.frame(clock,amount,true,16/9,slide*(c===7?.57:1),.036*cos(f*PI));
    if(w.render)w.render(r,1920,1080);else r.render(w.scene,w.camera);
    labels.draw(r,t);
  }};
}
// The rule stays behind the entire depth of each rotating title and its plinth.
const dividerZ=-210;
function softboxes(faces){
  const labels=titles(faces);
  chapterTitle(labels,1,'Lighting');
  labels.line('One light',-847,391,61,{plate:true,weight:535,reveal:0,span:0,exit:1.81});
  labels.line('Studio lighting',616,391,61,{plate:true,weight:535,align:'center',reveal:.56,span:.26,exit:2.42});
  const bar=box(labels.root,mat(0xefd7ff,{emissive:0xa987ff}),8,1190,6,0,0,dividerZ,2);
  return {labels,render(r,t){
    bar.position.x=961-1922*ramp(t,.2,2.6);bar.visible=t>.2&&t<2.6;
    r.clear();labels.draw(r,t);
  }};
}
function trio(faces){
  const labels=titles(faces);
  labels.line('One scene. Three renderers.',0,391,71,{align:'center',plate:true,ink:1,reveal:.21,enter:55,span:.5});
  ['Blender','Three.js','C++'].forEach((s,i)=>{
    labels.line(s,640*(i-1),-370,78,{plate:true,align:'center',reveal:.06+.14*i,span:.4,enter:251});
  });
  for(const d of [-1,1])box(labels.root,mat(0x1e0b34),7,1090,6,320*d,0,dividerZ,2);
  return {labels,render(r,t){r.clear();labels.draw(r,t)}};
}
window.prismMovie=faces=>{
  const r=new T.WebGLRenderer({alpha:true,preserveDrawingBuffer:true,antialias:true,powerPreference:'high-performance'});
  r.setSize(1920,1080,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;
  r.setClearColor(0x000000,0);
  let prev,shot;
  return f=>{
    if(f<0||f>=1680)throw Error('Outside film');
    const j=f<180?0:f<360?1:f<1080?2+Math.floor((f-360)/45):f<1380?18:19;
    if(prev!==j){
      if(shot){dispose(shot.w);dispose(shot.labels)}
      shot=j===0?softboxes(faces):j===1?intro(faces):j===18?trio(faces):j===19?ending(faces):lesson(faces,j);
      prev=j;
    }
    const start=j===0?0:j===1?180:j===18?1080:j===19?1380:360+(j-2)*45;
    shot.render(r,(f-start)/60);
    const alpha=j===0||j===18;
    return r.domElement.toDataURL(alpha?'image/png':'image/jpeg',.981).split(',')[1];
  };
};
