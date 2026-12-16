;(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const ico=n=>'<svg class="icon" aria-hidden="true"><use href="#i-'+n+'"/></svg>';
const pad=n=>String(n).padStart(2,'0');
$('#sprite').innerHTML='<svg>'+symbols+'</svg>';
for(const e of all('[data-ico]'))e.innerHTML=ico(e.dataset.ico);
const groups=terms.map(([title,...names],c)=>({title,lessons:names.map((name,i)=>({c,i,name,id:(c+1)+'-'+(i+1),row:Atlas.groups[c].rows[i],demo:Atlas.groups[c].examples?.[i]}))}));
const flat=groups.flatMap(g=>g.lessons);
const renderer={blender:'Blender',three:'Three.js',cpp:'C++'};
const info={
  blender:'Blender Cycles traces light paths. The plaster has a fine bump texture and the image uses AgX unless a different transform is shown.',
  three:'Three.js rasterizes the scene in WebGL. Shadow maps and local cube captures supply shadows and reflections. Warm fill lights approximate indirect light.',
  cpp:'The standalone C++ tracer uses a triangle BVH, diffuse bounces, a simplified metal reflection model and a small edge-aware filter. Some grain remains.'
};
const sets={
  gi:['direct','gi','Direct only','With GI','Look at the underside of the white knot and the wall above the steps. Light reflecting from the floor and red wall warms both shaded areas.'],
  bounce:['once','gi','One bounce','Five bounces','Look deep into the stairwell. Extra bounces carry light farther around the corner.'],
  sun:['sky','gi','Sky only','Sky + sun','Look for the window frame on the wall and floor. The sun adds crisp directional shadows over soft sky light.'],
  shadow:['hard','soft','Hard shadows','Soft shadows','Follow the shadow of the window frame across the floor. A wider light source gives the shadow a softer edge.'],
  metal:['matte','gi','Dielectric','Metal','The center ball changes from a pale nonmetal to polished metal. Its surface color gives way to a clear reflection of the room.'],
  gloss:['gi','rough','Polished','Rough','Find the reflected window in the center sphere. Rougher metal spreads one clear reflection into a wide patch of light.'],
  noise:['noisy','denoised','2 samples','Denoised','Compare the dark wall and thin pedestal grooves. Denoising removes grain, but the fine grooves can get smoothed away.'],
  tone:['standard','gi','Standard','AgX','The wall and sunlit grooves retain brighter detail under the AgX transform and contrast look.'],
  film:['standard','filmic','Standard','Filmic','Look for the gradual transition into white on the bright sculpture and the reduced contrast in the room.'],
  focus:['gi','dof','Deep focus','Shallow focus','The steps behind the center sphere soften as the aperture opens. The sphere stays near the focus distance.'],
  ev:['gi','bright','Reference','+1.5 stops','The whole frame gets brighter, including the shadows. The location and shape of the sun patch stay fixed.']
};
const studies={'1-1':'gi','1-13':'bounce','1-22':'sun','2-11':'shadow','3-7':'metal','3-10':'gloss','4-5':'gi','4-6':'metal','4-7':'shadow','4-10':'gi','4-11':'noise','5-2':'metal','5-27':'gloss','10-2':'tone','10-4':'film','10-5':'tone','10-9':'ev','10-14':'focus'};
const standard=['gi','sun','shadow','metal','gloss','bounce'];
const views={gi:'Full lighting',direct:'Direct lighting',once:'Single bounce',sky:'Sky light',hard:'Hard shadows',soft:'Soft shadows',matte:'Pale dielectric',rough:'Rough metal'};
const mobile=()=>matchMedia('(max-width: 860px)').matches;
const sidebar=$('#sidebar'),list=$('#list'),query=$('#query'),stage=$('#stage'),studio=$('#studio');
let saved=new Set();try{saved=new Set(JSON.parse(localStorage.getItem('atlasSaved')||'[]'))}catch{}
// Do not show playback controls when the drawing only depends on a parameter.
const fixed={
  0:[0,2,3,9,13,14,15,17,18,19,20,22,23,24,26,27,28,29,30,31,40,41],
  1:[0,1,2,3,4,5,6,7,9,12,13,16,20],2:[4,5,9],3:[3,7,8,14],
  6:[0,1,2,3,4,5,12,13,14],7:[3,8,10],
  8:[3,5,6,7,8,9,10,11,12,13,14,15],9:[0,1,2,3,4,5,6,8,9,10,13,17,18,20,21,22,24,26],
  11:[4],15:[2,3,4,5,6,7]
};
function staticScene({c,i}){return c===4||(c===1&&Object.hasOwn(Atlas.desk.names,i))|| (c===5?i!==25:!!fixed[c]?.includes(i))}
let peer=null,animated=true,previousEngine='';
let lessonURL='1-1',deskEngines=false;
let explanation=false,feature=false,desk=false,mask=false,measure=false,zoom=false,crop='Desk',leftAO='ssao',rightAO='gtao',extraAO='hbao';
let lensX=480,lensY=270,peerStrength=.55;
const ao=Atlas.desk;
const example=o=>o.demo;
const view=o=>explanation?{
   left:o.row[2], right:o.row[3], control:o.row[4]||'Intensity', fixed:staticScene(o),
   draw:Atlas.groups[o.c].draw, tip:o.row[1]
 }:example(o);
let topic,study,mode='wipe',lib='home',engine='',t=0,u=.55,split=50,compare=false;
let a='blender',b='three',shot='gi',last=0,dirty=true,playing=true,stopSound,timeout;
const canv=all('.pane canvas').map(x=>x.getContext('2d',{alpha:false})),imgs=all('.pane img');
const setPlay=v=>{
  playing=v;$('#play').innerHTML=ico(v?'pause':'play');
  $('#play').setAttribute('aria-label',v?'Pause':'Play');
};
function navTo(id){
  if(location.hash!=='#'+id)location.hash=id;
  else route();
}
function move(dir){navTo(flat[(flat.indexOf(topic)+dir+flat.length)%flat.length].id)}
function openNav(on){
  if(mobile())document.body.classList.toggle('open',on);
  else document.body.classList.toggle('fold',!on);
}
function showGroup(cat){
  query.value='';lib=cat;openNav(true);renderList(true);
}
function renderList(reset=false){
  const old=list.scrollTop,q=query.value.trim().toLowerCase(),home=lib==='home'&&!q;
  let title='',items;
  if(q){
    items=flat.filter(x=>q.split(/\s+/).every(w=>(x.name+' '+groups[x.c].title+' '+({'2-23':'HBAO','2-15':'Screen Space Ambient Occlusion','2-17':'Ground Truth Ambient Occlusion','2-16':'Horizon Based Ambient Occlusion Plus'}[x.id]||'')).toLowerCase().includes(w)));
    if(q==='hbao')items.sort((a,b)=>Number(b.id==='2-23')-Number(a.id==='2-23'));
    title=items.length+(items.length===1?' result':' results');
  }else if(home)title='Categories';
  else if(lib==='saved'){items=flat.filter(x=>saved.has(x.id));title='Saved topics'}
  else{items=groups[lib].lessons;title=groups[lib].title}
  $('#listhead').innerHTML=home||q?'<span>'+title+'</span><small>'+(home?groups.length:'')+'</small>':'<button>'+ico('arrow-left')+title+'</button>';
  if($('#listhead button'))$('#listhead button').onclick=()=>showGroup('home');
  $('#savedN').textContent=saved.size;
  $('#saved').classList.toggle('selected',lib==='saved'&&!q);
  list.classList.toggle('topics',!home);
  list.innerHTML=home?groups.map((g,k)=>'<button data-cat="'+k+'" class="'+(topic.c===k&&!compare?'current':'')+'">'+ico(categoryIcons[k])+'<span>'+g.title+'</span><small>'+g.lessons.length+'</small></button>').join(''):
    items.map(item=>'<button data-id="'+item.id+'" class="'+(topic===item&&!compare?'current':'')+'"><small>'+pad(item.i+1)+'</small><span>'+item.name+(q||lib==='saved'?'<em>'+groups[item.c].title+'</em>':'')+'</span></button>').join('')||
    '<p class="empty">'+(q?'No matches. Try a shorter term.':'Use the bookmark button to save a lesson here.')+'</p>';
  list.scrollTop=reset?0:old;
  if(!q&&!home&&$('#list .current'))$('#list .current').scrollIntoView({block:'nearest'});
}
list.onclick=e=>{
  const el=e.target.closest('button');if(!el)return;
  if(el.dataset.cat!=null){
    lib=+el.dataset.cat;renderList(true);navTo(groups[lib].lessons[0].id);
    if(mobile())openNav(true);
  }else{if(query.value){query.value='';lib=flat.find(o=>o.id===el.dataset.id).c}navTo(el.dataset.id);if(mobile())openNav(false)}
};
$('#library').onclick=()=>showGroup('home');
$('#saved').onclick=()=>showGroup('saved');
$('#close').onclick=$('#veil').onclick=()=>openNav(false);
$('#toggle').onclick=()=>openNav(mobile()?!document.body.classList.contains('open'):document.body.classList.contains('fold'));
$('#crumb').onclick=()=>showGroup(topic.c);
$('#logo').onclick=()=>{lib='home';query.value='';if(mobile())openNav(false)};
query.oninput=()=>renderList(true);
query.onkeydown=e=>{
  if(e.key==='Enter')$('#list button')?.click();
  if(e.key==='Escape'){query.value='';query.blur();renderList(true)}
};
$('#quickAO').onclick=()=>{lib=1;query.value='';navTo('ao');if(mobile())openNav(false)};
$('#engines').onclick=()=>{navTo('engines');if(mobile())openNav(false)};
$('#prev').onclick=()=>move(-1);$('#next').onclick=()=>move(1);
$('#random').onclick=()=>move(1+Math.floor(Math.random()*(flat.length-1)));
$('#mark').onclick=()=>{
  if(saved.has(topic.id))saved.delete(topic.id);else saved.add(topic.id);
  try{localStorage.setItem('atlasSaved',JSON.stringify([...saved]))}catch{}
  updateMark();renderList();
};
function updateMark(){
  $('#mark').classList.toggle('selected',saved.has(topic.id));
  $('#mark').title=saved.has(topic.id)?'Remove from saved':'Save topic';$('#mark').setAttribute('aria-label',$('#mark').title)
}
$('#help').onclick=()=>$('#how').showModal();$('#dismiss').onclick=()=>$('#how').close();
const modeList={grid:['grid-2x2','All four'],wipe:['split','Wipe'],pair:['columns-2','Side by side'],a:['','A'],b:['','B']};
$('#modes').innerHTML=Object.entries(modeList).map(([id,[icon,label]])=>'<button data-mode="'+id+'" title="'+label+'" aria-label="'+label+'">'+(icon?ico(icon):'')+'<span>'+label+'</span></button>').join('');
$('#modes').onclick=e=>{let m=e.target.closest('button')?.dataset.mode;if(m){setMode(m);if(desk)showDesk()}};
function setMode(m){
  if(m==='wipe'&&zoom){zoom=false;$('#zoomLens')?.setAttribute('aria-pressed','false')}
  if(desk&&!['pair','grid'].includes(m))measure=false;
  mode=m;stage.className=m;stage.classList.toggle('lens',zoom);dirty=true;
  all('[data-mode]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.mode===m));
  $('#tip').textContent=m==='wipe'?'Drag the divider to compare':m==='pair'?'Same camera, two views':'Showing '+m.toUpperCase()+' only';
}
function setSplit(value){
  split=Math.min(100,Math.max(0,value));
  stage.style.setProperty('--split',split+'%');$('#grip').setAttribute('aria-valuenow',Math.round(split))
}
function drag(e){const box=stage.getBoundingClientRect();setSplit(100*(e.clientX-box.left)/box.width)}
function moveLens(e){
  if(!zoom)return;
  let pane=e.target.closest('.pane')||$('#left'), box=pane.getBoundingClientRect();
  if(!box.width)return;
  lensX=Math.max(0,Math.min(960,(e.clientX-box.left)*960/box.width));
  lensY=Math.max(0,Math.min(540,(e.clientY-box.top)*540/box.height));
  dirty=true;
}
stage.onpointerdown=e=>{if(mode==='wipe'){stage.setPointerCapture(e.pointerId);drag(e)}else moveLens(e)};
stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))drag(e);else moveLens(e)};
$('#grip').onkeydown=e=>{if(e.key.startsWith('Arrow')){e.stopPropagation();e.preventDefault();setSplit(split+(['ArrowRight','ArrowUp'].includes(e.key)?3:-3))}};
async function full(){
  if(document.fullscreenElement)return document.exitFullscreen();
  if(studio.classList.contains('expanded')){studio.classList.remove('expanded');return}
  try{await studio.requestFullscreen()}catch{studio.classList.add('expanded')}
}
$('#full').onclick=full;
document.onfullscreenchange=()=>{$('#full').innerHTML=ico(document.fullscreenElement?'minimize':'maximize')};
$('#play').onclick=()=>setPlay(!playing);
$('#moment').onclick=()=>{
  t=Atlas.moment(topic.id);setPlay(false);dirty=true
};
$('#time').oninput=e=>{setPlay(false);t=+e.target.value;dirty=true};
$('#strength').oninput=e=>{u=+e.target.value/100;dirty=true};
function startingValue(){return explanation&&ao.theory[topic.id] ? .20 : .55}
$('#reset').onclick=()=>{u=startingValue();t=0;dirty=true;$('#strength').value=u*100;if(peer){peerStrength=u;$('#peerStrength').value=Math.round(100*u)}lensX=480;lensY=270;setSplit(50)};
function stop(){
  clearTimeout(timeout);stopSound?.();stopSound=null;
  all('#listen button').forEach(el=>{el.classList.remove('selected');el.firstElementChild.innerHTML=ico('play')})
}
function audio(){
  $('#listen').innerHTML=topic.c===14&&!compare?[0,1].map(j=>{
    const o=peer&&j?peer:topic, label=view(o)[peer||j?'right':'left'];
    return '<button data-play="'+j+'"><span>'+ico('play')+'</span>'+String.fromCharCode(65+j)+' · '+label+'</button>'
  }).join('')+'<small>4 s each · Try headphones</small>':'';
  for(const btn of all('#listen button'))btn.onclick=()=>{
    const active=btn.classList.contains('selected');stop();if(active)return;
    t=0;dirty=true;setPlay(true);btn.classList.add('selected');btn.firstElementChild.innerHTML=ico('square');
    const second=!!+btn.dataset.play;
    stopSound=window.playExample(peer&&second?peer.i:topic.i,!!peer||second,peer&&second?peerStrength:u);
    timeout=setTimeout(stop,4050)
  }
}
function select(id,label,options,value){
  return '<label>'+label+'<select id="'+id+'">'+Object.entries(options).map(([k,name])=>'<option value="'+k+'" '+(k===value?'selected':'')+'>'+name+'</option>').join('')+'</select></label>'
}
function comparison(){
  $('#choices').innerHTML=select('scene','Scene',views,shot)+select('first','A',renderer,a)+select('second','B',renderer,b);
  $('#scene').onchange=e=>{shot=e.target.value;show()};
  $('#first').onchange=e=>{if(b===e.target.value)b=a;a=e.target.value;show()};
  $('#second').onchange=e=>{if(a===e.target.value)a=b;b=e.target.value;show()};
}
function changePeer(item){
  stop();if(!peer)previousEngine=engine;peer=item;
  engine=peer?'':previousEngine;peerStrength=explanation&&ao.theory[topic.id]?u:.55;
  t=0;zoom=false;updateDesk();setMode(desk?'grid':peer||!engine?'pair':'wipe');setSplit(50);show();audio()
}
function topicChoice(){
  const choices=Object.fromEntries(groups[topic.c].lessons.filter(x=>x!==topic).map(o=>[o.id,o.name]));
  $('#choices').innerHTML=select('other','Compare with',choices,peer.id)+'<button id="backPair">'+ico('x')+'End comparison</button>';
  $('#other').onchange=e=>changePeer(flat.find(x=>x.id===e.target.value));
  $('#backPair').onclick=()=>changePeer(null);
}
function updateDesk(){
  desk=deskEngines||(!peer&&!compare&&!explanation&&topic.c===1&&Object.hasOwn(ao.names,topic.i));
  studio.classList.toggle('aoMode',desk);$('#quickAO').classList.toggle('selected',!compare&&(desk||feature))
}
function labelViews(labels){
  all('#stage .pane label').forEach((el,j)=>{
    el.innerHTML='<b>'+('AB'[j])+'</b>'+labels[j];
    canv[j].canvas.setAttribute('aria-label',labels[j]+' · '+(peer&&j?peer:topic).name);
  })
}
function showDesk(){
  const grid=mode==='grid',names=deskEngines?ao.backends:ao.methods;
  const choose=(id,value)=>select(id,id==='aoA'?'A':'B',names,value);
  const third=deskEngines?engineSelector():feature?'<button id="goDesk">'+ico('layers-3')+'Compare AO engines</button>':select('aoExtra','Third view',{hbao:'HBAO',plus:'HBAO+ style',rtao:'Ray-traced AO'},extraAO);
  const [cx,cy,z]=ao.crops[crop];
  const transform='translate('+((.5-cx*z+(z-1)/2)*100)+'%, '+((.5-cy*z+(z-1)/2)*100)+'%) scale('+z+')';
  $('#tabs').innerHTML='<span class="aoFocus" title="Matched close-ups">'+ico('search')+'</span>'+Object.keys(ao.crops).map(k=>'<button data-crop="'+k+'" aria-pressed="'+(k===crop)+'">'+k+'</button>').join('');
  $('#choices').innerHTML=(grid?third:choose('aoA',leftAO)+choose('aoB',rightAO))+
    '<button id="meterToggle" aria-pressed="'+measure+'">'+ico('scan-eye')+'Measure</button>'+
    '<button id="maskToggle" aria-pressed="'+mask+'">'+ico('eclipse')+'AO only</button>';
  $('#meterToggle').onclick=()=>{
    measure=!measure;
    if(measure){Atlas.meter.reset();if(!grid&&mode!=='pair')setMode('pair')}
    showDesk();$('#meterToggle').focus({preventScroll:true})
  };
  $('#maskToggle').onclick=()=>{mask=!mask;showDesk();$('#maskToggle').focus({preventScroll:true})};
  const refresh=id=>{showDesk();$('#'+id)?.focus({preventScroll:true})};
  if(grid){
    if(feature)$('#goDesk').onclick=()=>navTo('engines/ao');
    if(!feature&&!deskEngines)$('#aoExtra').onchange=e=>{extraAO=e.target.value;refresh('aoExtra')};
  }else{
    $('#aoA').onchange=e=>{if(rightAO===e.target.value)rightAO=leftAO;leftAO=e.target.value;refresh('aoA')};
    $('#aoB').onchange=e=>{if(leftAO===e.target.value)leftAO=rightAO;rightAO=e.target.value;refresh('aoB')};
  }
  const ids=grid?(deskEngines?['blender','three-ssao','rtao','three-gtao']:['off','ssao',extraAO,'gtao']):[leftAO,rightAO];
  const gallery=$('#aoGrid');
  if(grid&&gallery.children.length!==4)gallery.innerHTML=ids.map(()=>'<button class="pane"><img alt=""><label></label></button>').join('');
  if(!grid){gallery.replaceChildren();labelViews(ids.map(id=>names[id]))}
  ids.forEach((id,index)=>{
    const pane=grid?gallery.children[index]:imgs[index].parentElement;
    const img=pane.querySelector('img'),key=id+mask;
    if(img.dataset.picture!==key){img.src=ao.image(id,mask);img.dataset.picture=key}
    img.alt=names[id]+' · '+crop+(mask?' ambient visibility':' desk render');img.style.transform=transform;
    if(grid){
      const vs=id==='off'?ao.names[topic.i]:'off';
      pane.classList.toggle('chosen',!compare&&!feature&&topic.i!==13&&id===ao.names[topic.i]);
      pane.title=measure?'Move over the picture or use the arrow keys':'Wipe between '+names[vs]+' and '+names[id];
      pane.querySelector('label').innerHTML=names[id]+(measure?'':ico('move-horizontal'));
      pane.onclick=()=>{
        if(measure)return;
        leftAO='off';rightAO=id==='off'?ao.names[topic.i]:id;
        setMode('wipe');setSplit(50);showDesk()
      }
    }
  });
  Atlas.meter.attach(grid?[...gallery.children]:imgs.map(img=>img.parentElement),ids,crop,measure);
  const specific={
    Desk:'Look under the radio and between the keys. With AO off the desk looks flat. Here SSAO adds soft shading, while HBAO and GTAO bring out the narrow gaps.',
    Keys:'Look between the keycaps. Ambient occlusion (AO) makes the gaps look deeper. Here SSAO leaves lighter seams than HBAO or GTAO. Try Mug to see where that changes.',
    Mug:'Compare the patch inside the handle and the contact at the base. The small mottled patch in SSAO becomes more concentrated in GTAO.',
    Radio:'Look through the slats and under both feet. Each method estimates how much light reaches those recesses. Watch how far the shadow spreads.',
    Books:'Look at the thin seams under the covers. The darkest bands sit where two books almost touch.',
    Plant:'Compare the pockets between leaves and the narrow grooves in the pot. Each leaf shields part of the next one from ambient light.'
  };
  const text=mask?'Dark areas lose more ambient light. White areas keep it all. ':'';
  const tip=grid?deskEngines?ao.engineCues[crop]:(crop==='Desk'&&extraAO!=='hbao'?ao.notes[extraAO]:crop==='Desk'&&[16,22].includes(topic.i)?ao.notes[ao.names[topic.i]]:specific[crop]):mode==='a'?ao.notes[leftAO]:mode==='b'?ao.notes[rightAO]:[leftAO,rightAO].map(id=>ao.notes[id]).join(' ');
  $('#def').textContent=text+tip;
  $('#tip').textContent=measure?'Point at a surface or focus a picture and use the arrow keys':grid?'Select an image to compare it with AO off':mode==='wipe'?'Drag across the contact shadows':mode==='pair'?'Same camera, same lighting':'Showing '+mode.toUpperCase()+' only';
  $('#credit').textContent=(deskEngines?'Matched camera · ':'C++ · ')+(mask?'Ambient visibility':'Lit scene');
  $('#watch').textContent=deskEngines?(measure?'The percentages show ambient light removed at the marked pixel. ':'')+'Each engine produced an occlusion mask. The C++ renderer applied the same light, materials and display settings to every mask.':measure?'Each percentage is the ambient light removed at the marked pixel. Direct light stays the same. Values come from the C++ renders before tone mapping.':ids.includes('plus')?'HBAO+ style is an independent approximation. The other panels use the named sampling methods.':'One lighting setup, one sampling radius. These are example settings, so the relative darkness can change in other scenes.'
}
const engineTips={
  gi:'Check the shadows under the pedestals, then the tint on the stairs. The path tracers collect bounce light. The WebGL version uses placed fill lights.',
  rough:'Look at how much detail survives in the reflection. Roughness models and environment filtering vary by renderer.',
  sky:'No sun reaches the room. Compare how each renderer handles ambient fill in the corners.',
  soft:'Look along the floor. The tracers sample a wider sun, while the WebGL renderer widens the shadow filter.',
  hard:'Check shadow edges on the pedestal and floor. A shadow map has finite resolution. The ray tracers test visibility along individual rays.',
  direct:'Compare the cool shadows and window reflection. The path tracers allow sky and sun lighting with no diffuse bounces. Three.js uses a cool hemisphere fill.',
  once:'The path tracers allow one bounce. Three.js uses a reduced warm fill as a visual proxy.',
  matte:'Compare the bright spot on the white sphere. The C++ tracer simplifies nonmetals to perfectly diffuse surfaces.'
};
function lensButton(){
  return '<button id="zoomLens" aria-pressed="'+zoom+'" title="Move over either view to inspect both">'+ico('search')+'Inspect 3×</button>'
}
function engineSelector(){
  return '<div class="engineScenes"><button data-lab="engines" aria-pressed="'+!deskEngines+'">Courtyard</button><button data-lab="engines/ao" aria-pressed="'+deskEngines+'">AO desk</button></div>'
}
studio.addEventListener('click',e=>{
  const lab=e.target.closest('[data-lab]');if(lab)navTo(lab.dataset.lab)
});
function engineTabs(){
  const available=study?(topic.id==='4-10'?['blender','cpp']:standard.includes(study)?['blender','three','cpp']:['blender']):[];
  if(explanation)return lensButton();
  if(!available.length){
    const tag=topic.c===14?'Audio example':topic.c===16?'Simulated workload':topic.c===10?'Sampling demo':'Scene comparison';
    return '<strong class="resultTag">'+ico(topic.c===14?'volume-2':'eye')+tag+'</strong>'+lensButton()
  }
  return [...available,''].map(k=>'<button data-engine="'+k+'" aria-pressed="'+(engine===k)+'">'+(k?'<i class="'+k+'"></i>':ico('sliders-horizontal'))+(renderer[k]||'Adjustable')+'</button>').join('')+(!engine?lensButton():'')
}
function aoMethods(){
  const plate='<div id="aoPlate" role="group" aria-label="Sample overlay background"></div>';
  if(feature){
    $('#tabs').innerHTML=plate;
  }else{
    $('#choices').innerHTML=select('aoLesson','Method',ao.theory,topic.id)+plate;
    $('#aoLesson').onchange=e=>navTo(e.target.value+'/explain');
  }
  const bar=$('#aoPlate');
  bar.innerHTML=[['scene','Scene'],['depth','Depth'],['mask','AO only']].map(([id,title])=>'<button data-plate="'+id+'" aria-pressed="'+(id===ao.plate)+'">'+title+'</button>').join('');
  bar.onclick=e=>{
    const el=e.target.closest('[data-plate]');if(!el)return;
    ao.plate=el.dataset.plate;dirty=true;
    for(let b of bar.children)b.setAttribute('aria-pressed',el===b);
  }
}
const methods=[
  [14,'SSAO','Checks scattered points. A point behind a visible surface can count as blocked.'],
  [22,'HBAO','Searches outward for the highest edge in each direction. That edge sets the blocked angle.'],
  [16,'GTAO','Uses the same horizon search here. It gives light from overhead more weight than light from low angles.']
];
function buildTrio(){
  $('#def').textContent='Move the white dot away from the radio. The dots show where each method checks the scene. The side views show what it counts.';
  $('#watch').textContent='Orange marks a sample that adds occlusion or raises a horizon. Mint marks the other samples. The percentages include filtering, so nearby pixels also affect the result.';
  $('#adjust span').textContent='Distance from foot';
  $('#controls').insertAdjacentHTML('afterbegin','<output id="fromFoot"></output>');
  $('#aoMethods').innerHTML=methods.map(([i,name,tip])=>'<section><h2><a href="#2-'+(i+1)+'/explain">'+name+ico('arrow-right')+'</a></h2>'+
    '<canvas width="960" height="540" aria-label="'+name+' samples"></canvas>'+
    '<canvas width="960" height="540" aria-label="'+name+' schematic side view"></canvas>'+
    '<p>'+tip+'</p></section>').join('');
  aoMethods()
}
function drawTrio(){
  $('#fromFoot').textContent='About '+Math.round(1.45+47*u)+' cm from the foot';
  all('#aoMethods canvas').forEach((cv,n)=>{
    const c=cv.getContext('2d');c.save();c.clearRect(0,0,960,540);
    Atlas.groups[1].draw(c,methods[n>>1][0],n%2===1,0,u);c.restore()
  })
}
function show(){
  const still=compare||!!engine||desk,s=sets[study],active=view(topic);
  studio.classList.toggle('still',still);studio.classList.toggle('lab',compare);
  studio.classList.toggle('explaining',explanation);
  studio.classList.toggle('trio',feature&&explanation);
  $('#aoMethods').replaceChildren();$('#fromFoot')?.remove();
  animated=!still&&(!active.fixed||!!peer&&!view(peer).fixed);
  $('#moment').hidden=!animated||explanation||!!peer||topic.c===14;
  studio.classList.toggle('fixed',!still&&!animated);
  $('#practical').setAttribute('aria-pressed',!explanation);
  $('#explain').setAttribute('aria-pressed',explanation);
  $('#switchView').innerHTML=explanation?ico('arrow-left')+'Practical difference':'See visual explanation'+ico('arrow-right');
  $('#guide').classList.toggle('action',!explanation&&!compare&&!peer);
  $('#guide h2').textContent=peer?'Compare the two concepts':'What to look for';
  $('#choices').replaceChildren();$('#aoGrid').replaceChildren();$('#bAdjust')?.remove();
  if(!desk)Atlas.meter.attach(imgs.map(img=>img.parentElement),[],'Desk',false);
  $('#credit').textContent='';$('#watch').textContent='';
  imgs.forEach(e=>{delete e.dataset.picture;e.style.transform=''});
  let labels=[active.left,active.right],paths=[],note='',tip=active.tip;
  if(peer){
    topicChoice();
    labels=[active.right,view(peer).right];
    $('#tabs').innerHTML=lensButton();
    $('#adjust span').textContent='A · '+active.control;
    note='Both panels show the B state of the selected lessons. The clock is shared and each slider changes only one view.';
    $('#def').textContent='A · '+topic.name+'    /    B · '+peer.name;
    $('#watch').innerHTML=[topic,peer].map((o,j)=>'<span><strong>'+('AB'[j])+' · '+o.name+'</strong> '+(explanation?o.row[0]:view(o).tip)+'</span>').join('');
    $('#controls').insertAdjacentHTML('beforeend','<label id="bAdjust">B · '+view(peer).control+'<input id="peerStrength" aria-label="Second topic setting" type="range" min="0" max="100" value="'+Math.round(peerStrength*100)+'"></label>');
    $('#peerStrength').oninput=()=>{peerStrength=$('#peerStrength').value/100;dirty=true}
  }else if(compare&&!deskEngines){
    comparison();
    paths=[a+'-'+shot,b+'-'+shot];labels=[renderer[a],renderer[b]];
    $('#watch').textContent=engineTips[shot];note=info[a]+' '+info[b];
    $('#tabs').innerHTML=engineSelector();
    $('#def').textContent='Same courtyard, same camera. Change the scene or either renderer to inspect the differences.'
  }else if(feature&&explanation){
    buildTrio();note='The first pictures replay C++ samples from one desk. Depth shows nearby surfaces in lighter gray. Each side view simplifies the radio to one upright edge. Select a method name to explore it separately.'
  }else if(desk){
    showDesk();note=deskEngines?ao.engineInfo:ao.about
  }else{
    $('#tabs').innerHTML=engineTabs();
    if(still){
      paths=s.slice(0,2).map(v=>engine+'-'+v);labels=s.slice(2,4);tip=s[4];note=info[engine];
      if(engine==='three'&&(study==='gi'||study==='bounce')){
        labels=study==='gi'?['Cool fill','Warm bounce proxy']:['Reduced fill','Full fill'];
        tip='Warm fill lights mimic the bounce in this WebGL version. Compare the flat shading around the steps with the traced versions in Blender and C++.'
      }
      if(engine==='three'&&study==='shadow'){labels=['Narrow filter','Wide filter'];tip='Here the WebGL shadow map uses a wider filter to blur the edges. Compare with the larger sun used by the tracers.'}
      if(engine==='three'&&study==='sun')labels=['Sky fill','Sky + sun'];
      if(topic.id==='4-10')tip='Both images are path traced. Allowing diffuse paths to continue after the first surface adds warmth to the stairs and the knot.';
      if(['3-7','4-6'].includes(topic.id))tip='The central ball switches to metal. Find the window and gold sphere in it. The tracers follow reflected rays, while Three.js samples a cube capture.';
      if(study==='gi'&&engine!=='three')labels=['Direct only','Global illumination'];
    }else{
      $('#adjust span').textContent=active.control;
      if(explanation){
        $('#watch').textContent=tip;
        if(ao.theory[topic.id]){
          aoMethods();
          note='The left panel replays camera samples or ray endpoints from the C++ renders. Its percentage includes filtering and the chosen AO strength. The right panel uses one simplified vertical edge to explain the principle. Depth shows nearer surfaces in lighter gray.'
        }
      }
      else $('#watch').textContent=active.note||'';
      if([10,16].includes(topic.c))note=topic.c===16?'Timing and workload examples are simulated.':'These examples use simplified sampling and filters to explain reconstruction. No vendor SDK is running.'
    }
    $('#def').textContent=explanation?topic.row[0]:tip
  }
  if(!desk){
    labelViews(labels);
    if(still)imgs.forEach((e,j)=>{e.src=Atlas.src(paths[j]);e.alt=labels[j]+' courtyard render'});
    $('#credit').textContent=compare?'Matched geometry and camera':({blender:'Blender · Cycles',three:'Three.js · WebGL',cpp:'C++ · CPU path tracer'})[engine]||''
  }
  $('#detail').innerHTML=note?'<details><summary>How this view was made</summary><p>'+note+'</p></details>':'';
  if(feature){
    $('#detail').insertAdjacentHTML('beforeend','<button id="otherAO">'+ico('layers-3')+'Explore individual methods</button>');
    $('#otherAO').onclick=()=>navTo(explanation?'2-15/explain':'2-15')
  }else if(!compare&&!peer){
    $('#detail').innerHTML+='<button id="topicsCompare">'+ico('columns-2')+'Compare topics</button>';
    $('#topicsCompare').onclick=()=>changePeer(groups[topic.c].lessons[(topic.i+1)%groups[topic.c].lessons.length])
  }
  if((desk||feature||explanation&&ao.theory[topic.id])&&!peer){
    $('#detail').insertAdjacentHTML('beforeend','<button id="aoCross">'+ico('layers-3')+(deskEngines?'Compare AO methods':'Compare AO engines')+ico('arrow-right')+'</button>');
    $('#aoCross').onclick=()=>navTo(deskEngines?'ao':'engines/ao')
  }
  if(study&&!compare&&!peer)$('#detail').insertAdjacentHTML('beforeend','<button id="cross">'+ico('layers-3')+'Compare engines'+ico('arrow-right')+'</button>');
  if($('#cross'))$('#cross').onclick=()=>{shot=standard.includes(study)?s[1]:'gi';a=engine||'blender';b=a==='three'?'cpp':'three';navTo('engines')};
  dirty=true
}
$('#tabs').onclick=e=>{
  const el=e.target.closest('button');if(!el)return;
  if(el.id==='zoomLens'){
    zoom=!zoom;if(zoom&&mode==='wipe')setMode('pair');el.setAttribute('aria-pressed',zoom);stage.classList.toggle('lens',zoom);dirty=true;return
  }
  if(el.dataset.crop){crop=el.dataset.crop;Atlas.meter.reset();showDesk();return}
  if(!el.hasAttribute('data-engine'))return;
  zoom=false;engine=el.dataset.engine;setMode(engine?'wipe':'pair');setSplit(50);show()
};
function switchStep(next){
  if(next===explanation)return;
  const target=(feature?'ao':topic.id)+(next?'/explain':'');
  navTo(target)
}
$('#practical').onclick=()=>switchStep(false);
$('#explain').onclick=()=>switchStep(true);
$('#switchView').onclick=()=>switchStep(!explanation);
function route(){
  stop();
  const [id,step]=location.hash.slice(1).split('/');
  const prev=topic,wasFeature=feature;
  compare=id==='engines';feature=id==='ao';deskEngines=compare&&step==='ao';
  if(!compare)lessonURL=(feature?'ao':id||'1-1')+(step==='explain'?'/explain':'');
  if(!compare)topic=flat.find(item=>item.id===(feature?'2-15':id))||flat[0];
  topic=topic||flat[0];
  const carryPoint=explanation&&step==='explain'&&ao.theory[prev?.id]&&ao.theory[topic.id];
  const same=wasFeature===feature&&prev===topic&&!compare&&explanation!==(step==='explain');
  explanation=!compare&&step==='explain';
  if(!same){peer=null;crop=feature?'Keys':'Desk';mask=false;measure=feature;Atlas.meter.reset()}
  study=compare?null:studies[topic.id];
  engine=!explanation&&study&&!['1-22','3-7','4-6','4-10','5-27'].includes(topic.id)?'blender':'';
  if(peer){previousEngine=engine;engine=''}
  if(topic.c===1&&ao.names[topic.i]&&!same){
    rightAO=ao.names[topic.i];
    leftAO=feature?'ssao':topic.i===13||topic.i===14?'off':'ssao';
    if(feature)rightAO='gtao';
    extraAO=['plus','rtao'].includes(rightAO)?rightAO:'hbao';
  }
  if(deskEngines){leftAO='blender';rightAO='three-gtao';measure=false}
  zoom=false;updateDesk();
  const g=groups[topic.c];
  if(typeof lib==='number')lib=topic.c;
  document.body.classList.toggle('comparing',compare);
  $('#mark').hidden=feature;
  const title=deskEngines?'Ambient occlusion across engines':compare?'Compare engines':feature?'SSAO, HBAO & GTAO':topic.id==='2-23'?'Horizon-Based Occlusion (HBAO)':topic.name;
  $('h1').textContent=title;document.title=title+' · Render Atlas';
  $('#crumb').innerHTML=compare?ico('arrow-left')+'Back to lessons':'<strong>'+g.title+'</strong>'+ico('chevron-right')+'<span>'+(feature?'Compare AO':pad(topic.i+1)+' of '+pad(g.lessons.length))+'</span>'+ico('chevron-down');
  $('#crumb').onclick=()=>compare?navTo(lessonURL):showGroup(topic.c);
  $('#foot').innerHTML=compare?'':'<button>'+ico('arrow-right')+'Next topic <strong>'+flat[(flat.indexOf(topic)+1)%flat.length].name+'</strong></button>';
  if($('#foot button'))$('#foot button').onclick=()=>move(1);
  u=carryPoint?u:startingValue();$('#strength').value=Math.round(100*u);t=0;peerStrength=u;lensX=480;lensY=270;
  setPlay(!matchMedia('(prefers-reduced-motion: reduce)').matches);
  if(!explanation&&!peer&&!compare&&!view(topic).fixed){
    const cue=Atlas.moment(topic.id);
    if(!playing)t=cue;
    else if(topic.c!==14)t=Math.max(0,cue-.48)
  }
  setSplit(50);setMode(desk?'grid':engine?'wipe':'pair');updateMark();renderList();show();audio();
  window.scrollTo(0,0)
}
const lens=document.createElement('canvas');lens.width=lens.height=88;
function inspect(c){
  const g=lens.getContext('2d'),x=Math.max(44,Math.min(916,lensX)),y=Math.max(44,Math.min(496,lensY));
  const cx=Math.max(136,Math.min(824,x)),cy=Math.max(136,Math.min(404,y));
  g.drawImage(c.canvas,x-44,y-44,88,88,0,0,88,88);
  c.save();c.beginPath();c.arc(cx,cy,132,0,2*Math.PI);c.clip();
  c.drawImage(lens,cx-132,cy-132,264,264);c.lineWidth=7;c.strokeStyle='#a6f4ca';c.stroke();c.restore()
}
function frame(now){
  requestAnimationFrame(frame);
  const dt=(now-last)/1000;
  if($('#explore').open||(!dirty&&(!animated||!playing||document.hidden||dt<.032)))return;
  if(feature&&explanation)drawTrio();
  else if(!engine&&!compare&&!desk){
    if(animated&&playing&&!dirty)t=(t+Math.min(.1,dt))%12;
    $('#time').value=t;$('#seconds').textContent=t.toFixed(1)+'s';
    for(let j=0;j<2;j++){
      if((mode==='a'&&j)||(mode==='b'&&!j))continue;
      const c=canv[j];c.save();c.clearRect(0,0,960,540);
      const o=(peer&&j)?peer:topic;
      try{view(o).draw(c,o.i,!!j||!!peer,t,peer&&j?peerStrength:u)}finally{c.restore()}
      if(zoom)inspect(c)
    }
  }
  dirty=false;last=now
}
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,select,textarea')||e.metaKey||e.ctrlKey||e.altKey||$('#how').open||$('#explore').open)return;
  if(e.key==='/'){e.preventDefault();openNav(true);query.focus();query.select()}
  if(e.key==='Escape'){if(mobile())openNav(false);studio.classList.remove('expanded')}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')move(e.key==='ArrowRight'?1:-1);
  if(e.key===' '&&animated&&!e.target.closest('button')){e.preventDefault();setPlay(!playing)}
  if(e.key.toLowerCase()==='f')full();
  if((e.key==='1'||e.key==='2')&&!compare)switchStep(e.key==='2')
});
Atlas.invalidate=()=>dirty=true;
window.addEventListener('hashchange',route);
route();requestAnimationFrame(frame);
})();
