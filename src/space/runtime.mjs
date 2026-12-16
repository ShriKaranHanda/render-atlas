import {display,dispose,orbit} from './core.mjs';
import {chapters} from './catalog.mjs';
import {pearl,construct,terrain} from './sculptures.mjs';
import {cloth,waves,sparks} from './weather.mjs';
import {island} from './island.mjs';

const still=matchMedia('(prefers-reduced-motion: reduce)');
let gpu;
// Only choose a lesson format once. Give a cold GPU a chance to recover
// before the library builds all 345 cards from their scene descriptions.
async function start(){
  let failure;
  // A fresh canvas for each attempt. Drop MSAA only as a last resort.
  for(const [delay,antialias] of [[0,true],[90,true],[350,false]]){
    if(delay)await new Promise(resolve=>setTimeout(resolve,delay));
    try{
      gpu=display({antialias});
    }catch(error){failure=error;continue}
    gpu.r.domElement.addEventListener('webglcontextrestored',()=>{
      document.dispatchEvent(new Event('atlas3drestored'));
    });
    return;
  }
  console.warn('Using the illustrated edition.',failure.message);
}
const ready=start();
const spec=(c,i)=>gpu?chapters[c+1]?.[i]:null;

function release(view){
  dispose(view.world);view.world=null;view.key=null;
}
function draw(view,item,canvas,on,time,value,camera){
  if(view.key!==item.id){
    release(view);
    view.world=item.spec.make();view.key=item.id;
  }
  view.world.showGuide=!!camera.guide;
  gpu.draw(view.world,canvas,{on,time,value,yaw:camera.yaw||0,tilt:camera.tilt||0});
}
const demos={
  island:[island,'1-42','Time of day','Sun height',84],
  waves:[waves,'8-2','Gerstner waves','Wave height',56],
  particles:[sparks,'13-1','Particle systems','Particles',87],
  fabric:[cloth,'12-16','Cloth simulation','Wind speed',73],
  material:[pearl,'5-20','Thin-film iridescence','Film thickness',62],
  building:[construct,'6-18','Modular assets','Spacing',55],
  hills:[terrain,'16-6','Landscape sculpting','Relief',47]
};
const occlusion=[
  ['SSAO','Scattered samples leave grain beneath the orange ball.','The dots are individual checks for nearby surfaces.'],
  ['HBAO+','The shadow follows the line where the steps meet the wall.','Each spoke searches outward for the highest obstacle.'],
  ['GTAO','Look for a smoother patch of shade between the balls.','Each slice checks both sides to estimate how much sky stays open.']
];
const sets=[['island','waves','particles'],['material','fabric','building'],['waves','particles','fabric'],['hills','island','waves']];
function introduction(ico){
  if(!gpu)return '';
  const sections=['Highlights','Surfaces','Motion','Worlds','Occlusion'];
  return '<div class="prism-lead">'+
    '<div class="wrap"><div class="showcase-hero"><div class="hero-text">'+
    '<div class="headline" role="heading" aria-level="1">Graphics<br>in <em>motion.</em></div>'+
    '<p>Explore light, materials and motion through interactive 3D scenes.</p>'+
    '<button id="tryScenes">Try the scenes '+ico('arrow-right')+'</button></div>'+
    '<div class="sculpture"><canvas tabindex="0" aria-label="Iridescent sculpture. Drag or use arrow keys to orbit."></canvas>'+
    '<span class="orbit-hint">'+ico('orbit')+' Drag to orbit</span><div class="swatches">'+
    ['Opal','Chrome','Clay'].map((s,j)=>'<button data-finish="'+j+'" aria-pressed="'+!j+'"><i></i>'+s+'</button>').join('')+
    '<button id="turntable" aria-label="Pause rotation"></button></div></div></div>'+
    '<div id="spotlight"><div class="highlights"><h2>Explore in 3D</h2><div role="group" aria-label="Featured scenes">'+
    sections.map((label,i)=>'<button data-feature="'+i+'" aria-pressed="'+!i+'">'+label+'</button>').join('')+
    '</div></div><div class="ao-controls" hidden></div><div class="samples"></div></div></div></div>';
}
function spotlights(root,ico){
  if(!gpu)return;
  const $=s=>root.querySelector(s);
  const shelf=$('.samples'),hero=$('.sculpture');
  const views=new Map(),visible=new Set();
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries){
      const v=views.get(e.target);if(!v)continue;
      if(e.isIntersecting){visible.add(v);v.dirty=true}
      else visible.delete(v);
    }
    request();
  });
  let handle=0;
  function request(){if(!handle&&!document.hidden&&!root.hidden)handle=requestAnimationFrame(paint)}
  function paint(now){
    handle=0;
    if(root.hidden||document.hidden||document.querySelector('#explore').open)return;
    let keep=false;
    for(const v of visible){
      const {canvas,state}=v;
      if(v.playing)keep=true;
      if(!v.dirty&&(!v.playing||now-v.prev<(v.hero?31:53)))continue;
      const {width,height}=canvas.getBoundingClientRect();
      if(!width||!height)continue;
      const scale=Math.min(devicePixelRatio*1.12,1.92,(v.hero?1250:790)/width);
      if(canvas.width!==Math.round(width*scale)||canvas.height!==Math.round(height*scale)){
        canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
      }
      if(!v.world)v.world=v.make();
      if(v.hero)v.world.finish=v.finish;
      if(v.shared)v.world.showGuide=!!state.guide;
      if(v.playing)state.time+=Math.min(.085,(now-v.prev)*.001);
      v.prev=now;v.dirty=false;
      gpu.draw(v.world,canvas,state);
    }
    if(keep)request();
  }
  function mount(node,demo,isHero=false){
    const [make,,name,param,start]=demos[demo];
    const canvas=node.querySelector('canvas');
    const view={node,make,canvas,hero:isHero,finish:0,playing:!still.matches,prev:0,dirty:true,state:{yaw:0,tilt:0,time:1.23,value:start/100,on:true}};
    views.set(node,view);observer.observe(node);
    const refresh=()=>{view.dirty=true;request()};
    orbit(canvas,view.state,refresh);
    const pause=node.querySelector(isHero?'#turntable':'.sample-play');
    const update=()=>{
      pause.innerHTML=ico(view.playing?'pause':'play');
      pause.title=(view.playing?'Pause ':'Play ')+(isHero?'rotation':name);pause.setAttribute('aria-label',pause.title);
    };
    update();pause.onclick=()=>{view.playing=!view.playing;update();refresh()};
    const input=node.querySelector('input');
    if(input)input.oninput=()=>{view.state.value=+input.value/100;refresh()};
    const reset=node.querySelector('.sample-reset');
    if(reset)reset.onclick=()=>{
      view.state.time=1.23;view.state.yaw=view.state.tilt=0;
      input.value=start;input.oninput();
    };
    node.querySelectorAll('[data-finish]').forEach(btn=>btn.onclick=()=>{
      view.finish=+btn.dataset.finish;refresh();
      node.querySelectorAll('[data-finish]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    });
  }
  function showOcclusion(){
    const controls=$('.ao-controls');
    const state={yaw:0,tilt:0,time:0,value:.63,on:true,guide:false};
    controls.innerHTML='<p>Drag any scene to rotate all three. These simplified models use the same camera and lights.</p>'+
      '<div><button data-shade aria-pressed="true">Shading on</button><button data-guide aria-pressed="false">'+ico('eye')+'Show samples</button>'+
      '<label>Search radius <input aria-label="Occlusion search radius" type="range" min="0" max="100" value="63"></label>'+
      '<button data-zero aria-label="Reset occlusion comparison" title="Reset">'+ico('rotate-ccw')+'</button></div>';
    shelf.innerHTML=occlusion.map(([name,caption],j)=>
      '<div class="sample" data-sample="'+name+'"><div class="sample-view"><canvas tabindex="0" aria-label="Orbit all three views from '+name+'"></canvas></div>'+
      '<a class="sample-title" href="#2-'+(j+15)+'">'+name+ico('arrow-right')+'</a><p>'+caption+'</p></div>').join('');
    const slider=controls.querySelector('input'),guide=$('[data-guide]'),shade=$('[data-shade]');
    const sync=()=>{
      slider.value=Math.round(state.value*100);
      shade.textContent=state.on?'Shading on':'Shading off';
      shade.setAttribute('aria-pressed',String(state.on));guide.setAttribute('aria-pressed',String(state.guide));
      guide.innerHTML=ico('eye')+(state.guide?'Hide samples':'Show samples');
      for(const [j,card] of Array.from(shelf.children).entries()){
        card.querySelector('p').textContent=state.on?occlusion[j][state.guide?2:1]:'Shading is off. Look at how the balls appear to float.';
      }
      refresh();
    };
    for(const [j,node] of Array.from(shelf.children).entries()){
      const canvas=node.querySelector('canvas'),make=chapters[2][14+j].make;
      views.set(node,{node,make,canvas,state,shared:true,prev:0,dirty:true,playing:false});
      observer.observe(node);orbit(canvas,state,refresh);
    }
    shade.onclick=()=>{state.on=!state.on;state.guide=false;sync()};
    guide.onclick=()=>{state.guide=!state.guide;state.on=true;sync()};
    slider.oninput=()=>{state.value=+slider.value/100;state.on=true;sync()};
    $('[data-zero]').onclick=()=>{Object.assign(state,{yaw:0,tilt:0,guide:false,on:true,value:.63});sync()};
  }
  let active=0;
  function choose(n){
    active=n;
    for(const v of views.values())if(!v.hero){
      observer.unobserve(v.node);visible.delete(v);views.delete(v.node);dispose(v.world);
    }
    root.querySelectorAll('[data-feature]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.feature===n)));
    $('.ao-controls').hidden=n!==4;
    if(n===4)return showOcclusion();
    $('.ao-controls').replaceChildren();
    shelf.innerHTML=sets[n].map(d=>{
      const [,id,name,param,start]=demos[d];
      return '<div class="sample" data-sample="'+d+'"><div class="sample-view"><canvas tabindex="0" aria-label="Orbit '+name+'"></canvas>'+
        '<a class="sample-expand" href="#'+id+'" aria-label="Open '+name+'">'+ico('maximize')+'</a></div>'+
        '<div class="sample-control"><button class="sample-play"></button><label>'+param+'<input type="range" aria-label="'+param+'" value="'+start+'"></label>'+
        '<button class="sample-reset" title="Reset" aria-label="Reset '+name+'">'+ico('rotate-ccw')+'</button></div>'+
        '<a class="sample-title" href="#'+id+'">'+name+ico('arrow-right')+'</a></div>';
    }).join('');
    for(const el of shelf.children)mount(el,el.dataset.sample);
  }
  mount(hero,'material',true);choose(0);
  root.querySelectorAll('[data-feature]').forEach(b=>b.onclick=()=>{
    const n=+b.dataset.feature;
    if(active===n)return;
    choose(n);
    if(n===4||location.hash==='#occlusion')history.replaceState(null,'',n===4?'#occlusion':'#all');
    if(n===4)$('#spotlight').scrollIntoView({block:'start'});
  });
  $('#tryScenes').onclick=()=>$('#spotlight').scrollIntoView({behavior:still.matches?'instant':'smooth'});
  function refresh(){for(const v of views.values())v.dirty=true;request()}
  addEventListener('resize',refresh);
  document.addEventListener('visibilitychange',refresh);
  document.addEventListener('atlas3drestored',refresh);
  document.querySelector('#explore').addEventListener('close',refresh);
  return {refresh,occlusion(){
    if(active!==4)choose(4);
    $('#spotlight').scrollIntoView({block:'start'});
  },hide(){for(const v of views.values()){dispose(v.world);v.world=null;v.dirty=true}}};
}
window.Atlas3D={spec,orbit,release,draw,introduction,spotlights,ready,get active(){return !!gpu}};
