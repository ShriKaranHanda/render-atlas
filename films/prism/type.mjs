// Inter outlines become individual three-dimensional, beveled solids. No text
// is drawn into an image. All distances are in the title camera's world units.
import {T,put,group,mat,box,lights,PI,clamp,mix,cos,sin} from '../../src/space/kit.mjs';

export const ramp=(x,a=0,b=1)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const settle=(x,a=0,b=1)=>1-(1-clamp((x-a)/(b-a)))**4;

// Optical spacing for solid letters. Check horizontal slices, so angled
// neighbours like "At" stay close while "ry", "ff" and "rf" cannot touch.
function silhouette(shape){
  const rows=new Map();
  for(const path of shape.subPaths){
    const pts=path.getPoints(12);
    for(let j=1;j<pts.length;j++){
      const a=pts[j-1],b=pts[j];
      for(let y=Math.ceil(128*Math.min(a.y,b.y));y<128*Math.max(a.y,b.y);y++){
        const x=a.x+(b.x-a.x)*(y/128-a.y)/(b.y-a.y);
        const [left,right]=rows.get(y)||[x,x];
        rows.set(y,[Math.min(left,x),Math.max(right,x)]);
      }
    }
  }
  return rows;
}

function lettering(faces,weight,s,tracking){
  const letters=[],face=faces[weight];
  let x=0,previous;
  for(const c of s){
    if(!(c in face))throw Error('No mesh for '+c);
    const [width,edges]=face[c];
    if(edges.length){
      const shape=new T.ShapePath();
      for(const [key,...v] of edges){
        if(key==='close')shape.currentPath.closePath();
        else shape[key](...v);
      }
      const rows=silhouette(shape);
      if(previous)for(const [y,[left]] of rows){
        const last=previous.rows.get(y);
        if(last)x=Math.max(x,previous.x+last[1]+.043-left);
      }
      previous={x,rows};
      const geo=new T.ExtrudeGeometry(shape.toShapes(),{curveSegments:12,depth:.118,
        bevelEnabled:true,bevelSegments:3,bevelSize:.003,bevelThickness:.005});
      geo.translate(-width*.5,-.361,-.118);
      letters.push({geo,offset:x+width*.5});
    }else previous=null;
    x+=width+tracking;
  }
  return {letters,width:x-tracking};
}

function alloy(mode,time){
  return new T.ShaderMaterial({
    uniforms:{clock:time,finish:{value:mode}},
    vertexShader:[
      'varying vec3 n;varying float progress;attribute float fraction;',
      'void main(){n=normalMatrix*normal;progress=fraction;',
      'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
    ].join('\n'),
    fragmentShader:[
      'varying vec3 n;varying float progress;uniform float clock,finish;',
      'void main(){vec3 N=normalize(n);float a=progress;',
      'vec3 base=mix(vec3(.71,.93,1.),vec3(.69,.53,1.),smoothstep(.07,.46,a));',
      'base=mix(base,vec3(1.,.63,.91),smoothstep(.425,.805,a));',
      'base=mix(base,vec3(1.,.82,.69),smoothstep(.815,1.,a));',
      'if(finish<.5)base=vec3(.98,.967,1.);if(finish>1.5)base=vec3(.77,.688,1.);',
      'vec3 l=normalize(vec3(-.6,.78,.54));float d=max(0.,dot(N,l));',
      'vec3 R=reflect(vec3(0.,0.,-1.),N); float strip=pow(max(0.,1.-abs(.55-R.y-.14*sin(clock*2.1+a))),5.);',
      'vec3 side=mix(vec3(.16,.093,.36),vec3(.73,.36,.88),.55+.45*R.x);',
      'side+=.36*strip+vec3(.13,.46,.62)*max(0.,R.y);',
      'float edge=smoothstep(.55,.985,N.z);',
      'vec3 color=mix(side,base,edge)*(.84+.31*d);',
      'color+=vec3(.83,.96,1.)*pow(max(0.,dot(R,l)),13.)*.48;',
      'gl_FragColor=vec4(color,1.);}'
    ].join('\n')
  });
}

export function titles(faces){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-960,960,540,-540,1,3000);
  camera.position.z=1500;
  const w={scene};lights(w,{sky:0xfbfaff,ground:0xc0a3ed,fill:1.68,power:3.21,pos:[-4,5,6]});
  const clock={value:0},inks=[0,1,2].map(v=>alloy(v,clock));
  const root=group(scene),lines=[];
  function line(s,x,y,size,{weight=680,tracking=weight===680?-.023:-.014,ink=0,align='left',plate=false,
    maxWidth=1810,angle=.055,z=10,reveal=0,span=.6,stagger=.16,enter=0,exit=null,drift=0}={}){
    const {letters,width}=lettering(faces,weight,s,tracking);
    const k=Math.min(size,maxWidth/width);
    const o=group(root,x,y,z);o.scale.setScalar(k);o.rotation.y=angle;
    const left=align==='left'?0:-width/2;
    if(plate){
      const m=mat(0x130c2a,{metalness:.28,roughness:.32});
      box(o,m,width+.94,1.45,.274,left+width*.5,-.061,-.235,.132);
      box(o,mat(0x54389e,{metalness:.47}),width+.91,1.45,.136,left+width*.5,-.105,-.396,.067);
    }
    const glyphs=letters.map(({geo,offset})=>{
      const a=geo.attributes.position,percent=new Float32Array(a.count);
      for(let j=0;j<a.count;j++)percent[j]=(a.getX(j)+offset)/width;
      geo.setAttribute('fraction',new T.BufferAttribute(percent,1));
      return put(o,new T.Mesh(geo,inks[ink]),left+offset,0,0);
    });
    lines.push(t=>{
      const out=exit===null?0:ramp(t,exit,exit+.24);
      o.visible=t>=reveal&&out<1;
      if(!o.visible)return;
      const u=span?settle(t,reveal,reveal+span):1;
      o.position.x=x+drift*t;
      o.position.y=y-enter*(1-u)-out*175;
      o.rotation.x=.068+.021*cos(t*1.62+reveal)+.24*(1-u);
      o.rotation.y=angle+.012*sin(.96*t);
      o.scale.setScalar(k*(1-.17*(1-u)));
      for(let j=0;j<glyphs.length;j++){
        const g=glyphs[j],a=reveal+stagger*j/glyphs.length;
        const v=span?settle(t,a,a+span*.85):1;
        g.visible=v>0;
        g.position.y=-.115*(1-v);
        g.rotation.x=-(1-v)*1.36;
        // Keep the rotating face in front of a raised label during its entrance.
        g.position.z=(plate ? .55 : -.21)*(1-v);
      }
    });
    return o;
  }
  return {scene,camera,root,line,draw(r,t){
    clock.value=t;for(const fn of lines)fn(t);
    r.autoClear=false;r.clearDepth();r.render(scene,camera);r.autoClear=true;
  }};
}
