// One continuous atlas. Only nearby cards own images and drawing buffers.
;Atlas.library=function({groups,flat,saved,bookmark,openLive,ico,pad,studies,renderer,photoStudy,
  enginesFor,firstStudy,staticScene,startingValue,momentIn,navTo}){
  const root=document.querySelector('#atlas'),$=s=>root.querySelector(s);
  const space=window.Atlas3D;
  let previews;
  const lessons=new Map(),near=new Set(),sections=[],tabs=[];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const title=document.title;
  let active=false,built=false,savedOnly=false,fromEngines=false,filter,rail,bar,jump;
  let returning=null,sound=null,animation=0,previous=0,activeSection=-1;
  let scrollTimer=0;
  // These buttons already have fixed dimensions and accessible names. Keep
  // all labels searchable, but only instantiate the SVGs as cards approach.
  const label=(name,icon,action)=>'<button data-action="'+action+'" title="'+name+'" aria-label="'+name+'" data-symbol="'+icon+'"></button>';
  function fillIcons(card){
    for(const node of card.querySelectorAll('[data-symbol]')){
      node.innerHTML=ico(node.dataset.symbol);
      delete node.dataset.symbol;
    }
  }
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      const lesson=lessons.get(target.dataset.lesson);
      if(active&&isIntersecting&&!target.hidden){
        if(!near.has(lesson)){near.add(lesson);mount(lesson)}
      }else release(lesson);
    }
    schedule();
  },{rootMargin:'320px 0px'});
  // Start fetching before a card needs its canvases. A direct jump or a
  // search can skip this margin, so mount() also checks readiness.
  const approaching=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!active||!isIntersecting||target.hidden)continue;
      const c=sections.indexOf(target);
      const request=space.prepare(c);
      if(request)request.then(()=>approaching.unobserve(target),()=>{});
      else approaching.unobserve(target);
    }
  },{rootMargin:'1600px 0px'});

  function renderCards(g,c){
    return '<section id="section-'+(c+1)+'" class="chapter">'+
      '<div class="chapter-title">'+ico(categoryIcons[c])+'<h2>'+g.title+'</h2><span></span></div>'+
      '<div class="lesson-grid">'+g.lessons.map(item=>{
        const engine=firstStudy(item)?'blender':'';
        const entry={item,engine,view:{},camera:{yaw:0,tilt:0},moving:!staticScene(item),search:(item.name+' '+g.title+' '+item.row[0]).toLowerCase()};
        lessons.set(item.id,entry);
        return '<div role="article" aria-labelledby="name-'+item.id+'" class="tile" data-lesson="'+item.id+'">'+
          '<div class="tile-heading"><h3 id="name-'+item.id+'"><a href="#'+item.id+'">'+item.name+'</a></h3>'+
          label('Save topic','bookmark','save')+'<a class="expand-lesson" href="#'+item.id+'" title="Open lesson" aria-label="Open '+item.name+'" data-symbol="maximize"></a></div>'+
          '<p class="definition">'+item.row[0]+'</p>'+
          '<div class="tile-stage"><div class="pictures"></div><div class="names"></div></div>'+
          '<div class="tile-tools"></div><div class="clue">'+ico(item.c===14?'volume-2':'eye')+'<p></p></div></div>';
      }).join('')+'</div></section>';
  }
  function prepareIntro(){
    const button=$('#tryScenes');
    button.disabled=false;
    if(!space?.active){
      $('.hero-text p').textContent='Live 3D couldn’t start. You can still explore all '+flat.length+' lessons with illustrations.';
      button.id='retryScenes';
      button.innerHTML=ico('rotate-ccw')+' Try 3D again';
      button.onclick=()=>location.reload();
      return;
    }
    $('.sculpture').insertAdjacentHTML('beforeend',
      '<canvas tabindex="0" aria-label="Iridescent sculpture. Drag or use arrow keys to orbit."></canvas>'+
      '<span class="orbit-hint">'+ico('orbit')+' Drag to orbit</span><div class="swatches">'+
      ['Opal','Chrome','Clay'].map((s,j)=>'<button data-finish="'+j+'" aria-pressed="'+!j+'"><i></i>'+s+'</button>').join('')+
      '<button id="turntable" aria-label="Pause rotation"></button></div>');
    const features=['Highlights','Surfaces','Motion','Worlds','Occlusion'];
    $('.showcase-hero').insertAdjacentHTML('afterend',
      '<div id="spotlight"><div class="highlights"><h2>Explore in 3D</h2><div role="group" aria-label="Featured scenes">'+
      features.map((label,i)=>'<button data-feature="'+i+'" aria-pressed="'+!i+'">'+label+'</button>').join('')+
      '</div></div><div class="ao-controls" hidden></div><div class="samples"></div></div>');
  }
  function build(){
    root.classList.toggle('spatial',!!space?.active);
    prepareIntro();
    root.insertAdjacentHTML('beforeend',
      '<div class="wrap atlas-index"><h2>All lessons</h2><div><button id="browse3d">'+ico('orbit')+'<span>3D courtyard</span></button>'+
      '<a href="#engines">'+ico('layers-3')+'Compare engines</a></div></div>'+
      '<div class="browse-toolbar"><div class="wrap toolbar-row">'+
      '<label class="chapter-picker" title="Jump to a section">'+ico('grid-2x2')+'<select id="jump" aria-label="Jump to a section">'+
        '<option value="">All sections</option>'+groups.map((g,c)=>'<option value="'+(c+1)+'">'+pad(c+1)+' · '+g.title+'</option>').join('')+'</select>'+ico('chevron-down')+'</label>'+
      '<nav id="chapterNav" aria-label="Sections">'+groups.map((g,c)=>'<a href="#section-'+(c+1)+'">'+g.title+'</a>').join('')+'</nav>'+
      '<label class="search">'+ico('search')+'<input id="findLesson" type="search" autocomplete="off" placeholder="Search '+flat.length+' topics" aria-label="Search all lessons"><kbd>/</kbd></label>'+
      '<button id="onlySaved" aria-pressed="false">'+ico('bookmark')+'<span>Saved</span><small></small></button></div></div>'+
      '<div class="wrap feed"><div class="filter-status" hidden><span role="status"></span><button id="clearFeed">'+ico('x')+'Clear filters</button></div>'+
      '<p id="noResults" hidden></p>'+groups.map(renderCards).join('')+
      '<a class="return-top" href="#all">Back to top '+ico('arrow-right')+'</a></div>');
    previews=space?.spotlights(root,ico);
    root.removeAttribute('aria-busy');
    filter=$('#findLesson');rail=$('#chapterNav');bar=$('.browse-toolbar');jump=$('#jump');
    for(const [i,section] of root.querySelectorAll('.chapter').entries()){
      sections.push(section);tabs.push(rail.children[i]);
    }
    for(const card of root.querySelectorAll('.tile')){
      const lesson=lessons.get(card.dataset.lesson);
      lesson.card=card;lesson.stage=card.querySelector('.tile-stage');
      lesson.pictures=card.querySelector('.pictures');lesson.tools=card.querySelector('.tile-tools');
      defaults(lesson);controls(lesson);
    }
    $('#browse3d').onclick=()=>{silence();openLive($('#browse3d'),$('#browse3d span'))};
    $('#onlySaved').onclick=()=>{savedOnly=!savedOnly;applyFilter(true)};
    $('#clearFeed').onclick=()=>{reset();applyFilter(true);filter.focus({preventScroll:true})};
    filter.oninput=()=>applyFilter(true);
    filter.onkeydown=e=>{
      if(e.isComposing)return;
      if(e.key==='Escape'){e.preventDefault();filter.value='';applyFilter(true);filter.blur()}
      if(e.key==='Enter')$('.tile:not([hidden]) h3 a')?.click();
    };
    jump.onchange=()=>{const n=jump.value;jump.value='';navTo(n?'section-'+n:'all')};
    document.addEventListener('keydown',e=>{
      if(active&&e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.matches('input,select')&&!document.querySelector('dialog[open]')){
        e.preventDefault();filter.focus();filter.select();
      }
    });
    root.addEventListener('click',handleClicks);
    root.addEventListener('input',handleSliders);
    root.addEventListener('focusin',e=>{
      const card=e.target.closest('.tile');
      if(card&&!near.has(lessons.get(card.dataset.lesson)))fillIcons(card);
    });
    window.addEventListener('beforeprint',()=>fillIcons(root));
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',schedule);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();else schedule()});
    document.querySelector('#explore').addEventListener('close',schedule);
    built=true;
  }
  function defaults(lesson){
    const {item,engine,moving}=lesson;
    lesson.value=startingValue(item);
    lesson.playing=moving&&!reduced.matches;
    lesson.time=Number(momentIn(item.row[1])?.[1]||item.spec?.start||1.06);
    lesson.camera.yaw=lesson.camera.tilt=0;lesson.which=1;lesson.wipe=false;
    lesson.pair=!engine&&!item.spec&&item.id!=='1-2';
    lesson.split=engine&&['gi','tone','film'].includes(studies[item.id])?28:50;
    lesson.dirty=true;
  }
  function mark(lesson){
    const button=lesson.card.querySelector('[data-action=save]'),on=saved.has(lesson.item.id);
    button.setAttribute('aria-pressed',String(on));
    button.title=on?'Remove from saved':'Save topic';
    button.setAttribute('aria-label',button.title);
  }
  function controls(lesson){
    const {card,stage,item,engine,tools,pair,moving,playing}=lesson;
    const image=engine?photoStudy(item,engine):null;
    const labels=image?.labels||item.row.slice(2,4);
    const orbitable=!!item.spec&&!image&&!lesson.wipe;
    stage.classList.toggle('orbit-view',orbitable);
    stage.classList.toggle('show-b',lesson.which===1);
    for(const [i,canvas] of stage.querySelectorAll('canvas').entries())canvas.tabIndex=orbitable&&lesson.which===i?0:-1;
    stage.querySelector('.names').innerHTML=labels.map((s,j)=>orbitable?
      '<button data-action="side" data-select="'+j+'" aria-pressed="'+(j===lesson.which)+'"><b>'+('AB'[j])+'</b>'+s+'</button>':
      '<span><b>'+('AB'[j])+'</b>'+s+'</span>').join('');
    stage.classList.toggle('pair-view',pair);
    // A split slider has no role in orbit or side-by-side mode.
    if(!pair&&!orbitable){
      if(!lesson.divider){
        stage.insertAdjacentHTML('beforeend','<div class="handle" aria-hidden="true">'+ico('chevrons-left-right')+'</div>'+
          '<input class="split-point" type="range" min="0" max="100" aria-label="Comparison split for '+item.name+'">');
        lesson.divider=stage.querySelector('.split-point');
      }
      lesson.divider.disabled=false;
      lesson.divider.value=lesson.split;
      stage.style.setProperty('--cut',lesson.split+'%');
    }else if(lesson.divider)lesson.divider.disabled=true;
    let content='';
    if(studies[item.id]){
      content+='<div class="engine-select">'+(item.spec?['',...enginesFor(item)]:[...enginesFor(item),'']).map(k=>'<button data-action="engine" data-render="'+k+'" aria-pressed="'+(engine===k)+'">'+(renderer[k]||(item.spec?'Live 3D':'Illustration'))+'</button>').join('')+'</div>';
    }
    if(!image){
      content+='<div class="lesson-adjust">'+(moving?label(playing?'Pause':'Play',playing?'pause':'play','play'):'')+
        '<label>'+item.row[4]+'<input class="adjust-value" type="range" min="0" max="100" value="'+lesson.value+'"></label>'+
        label('Reset scene','rotate-ccw','reset')+'</div>';
    }
    content+=item.spec&&!image?label(orbitable?'Drag to compare':'Return to 3D orbit',orbitable?'split':'orbit','mode'):label(pair?'Drag to compare':'Side by side',pair?'split':'columns-2','mode');
    if(item.c===14)content+='<div class="listen-buttons">'+labels.map((str,i)=>'<button data-action="audio" data-side="'+i+'">'+ico('play')+'Listen '+('AB'[i])+'</button>').join('')+'<small>4 s each</small></div>';
    tools.innerHTML=content;
    if(near.has(lesson))fillIcons(tools);
    const text=image?.watch||item.row[1],clue=card.querySelector('.clue p');
    const at=!image&&moving&&momentIn(text);
    clue.textContent=text;
    if(at){
      const btn=document.createElement('button');
      btn.dataset.action='time';btn.dataset.time=at[1];btn.textContent=at[0];
      btn.title='Pause both views at '+at[1]+' seconds';
      clue.replaceChildren(text.slice(0,at.index),btn,text.slice(at.index+at[0].length));
    }
  }
  function handleClicks(e){
    const link=e.target.closest('a[href^="#"]');
    if(link&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){
      e.preventDefault();
      const target=link.hash.slice(1);
      if(target==='all')reset();
      navTo(target);return;
    }
    const button=e.target.closest('button[data-action]');
    if(!button)return;
    const lesson=lessons.get(button.closest('.tile').dataset.lesson);
    const {item}=lesson,action=button.dataset.action;
    if(action==='save'){
      bookmark(item);mark(lesson);updateCount();
      if(savedOnly)applyFilter(false);
      return;
    }
    if(action==='audio'){startSound(lesson,button);return}
    if(sound?.lesson===lesson)silence();
    if(action==='mode'){
      if(item.spec&&!lesson.engine)lesson.wipe=!lesson.wipe;
      else lesson.pair=!lesson.pair;
    }
    if(action==='side')lesson.which=+button.dataset.select;
    if(action==='time'){lesson.playing=false;lesson.time=+button.dataset.time}
    if(action==='play')lesson.playing=!lesson.playing;
    if(action==='engine'){
      lesson.engine=button.dataset.render;
      defaults(lesson);if(near.has(lesson))mount(lesson);
    }
    if(action==='reset')defaults(lesson);
    const focused=button.matches(':focus-visible');
    controls(lesson);
    if(focused){
      const selector=action==='side'?'[data-select="'+lesson.which+'"]':action==='engine'?'[data-render="'+lesson.engine+'"]':'[data-action="'+action+'"]';
      lesson.card.querySelector(selector)?.focus({preventScroll:true});
    }
    lesson.dirty=true;schedule();
  }
  function handleSliders(e){
    const card=e.target.closest('.tile');if(!card)return;
    const lesson=lessons.get(card.dataset.lesson);
    if(e.target.matches('.split-point')){
      lesson.split=+e.target.value;
      lesson.stage.style.setProperty('--cut',lesson.split+'%');
    }else{
      if(sound?.lesson===lesson)silence();
      lesson.value=+e.target.value;lesson.dirty=true;schedule();
    }
  }
  function silence(){
    if(!sound)return;
    clearTimeout(sound.timer);sound.off?.();sound.button.setAttribute('aria-pressed','false');
    sound.button.querySelector('svg').outerHTML=ico('play');
    sound=null;
  }
  function startSound(lesson,button){
    const wasPlaying=sound?.button===button;
    silence();if(wasPlaying)return;
    if(lesson.item.spec&&(lesson.wipe||lesson.which!==+button.dataset.side)){
      const focus=button.matches(':focus-visible');
      lesson.wipe=false;lesson.which=+button.dataset.side;
      controls(lesson);
      button=lesson.tools.querySelector('[data-action=audio][data-side="'+lesson.which+'"]');
      if(focus)button.focus({preventScroll:true});
    }
    try{
      const off=window.playExample(lesson.item.i,!!+button.dataset.side,lesson.value/100);
      sound={lesson,button,off,timer:setTimeout(silence,4050)};
      button.setAttribute('aria-pressed','true');
      button.querySelector('svg').outerHTML=ico('square');
      lesson.time=0;lesson.playing=true;lesson.dirty=true;
      const play=lesson.tools.querySelector('[data-action=play]');
      play.innerHTML=ico('pause');play.title='Pause';play.setAttribute('aria-label',play.title);
      schedule();
    }catch{silence();lesson.tools.querySelector('small').textContent='Audio unavailable'}
  }
  function mount(lesson){
    const {pictures,item,engine}=lesson;
    fillIcons(lesson.card);
    space?.release(lesson.view);
    pictures.replaceChildren();
    lesson.contexts=[];
    if(!engine&&item.spec&&!item.spec.make){
      Atlas.waitForScene(pictures,space.prepare(item.c),()=>{mount(lesson);schedule()});
      return;
    }
    if(engine){
      const {paths,labels}=photoStudy(item,engine);
      paths.forEach((id,i)=>{
        const img=new Image();img.src=Atlas.src(id);img.alt=labels[i]+' courtyard render';pictures.append(img);
      });
    }else{
      for(let j=0;j<2;j++){
        const canvas=document.createElement('canvas');canvas.width=item.spec?704:960;canvas.height=canvas.width*9/16;
        canvas.setAttribute('aria-label',item.row[j+2]+(item.spec?'. Drag or use arrow keys to rotate.':''));
        if(item.spec){
          space.orbit(canvas,lesson.camera,()=>{lesson.dirty=true;schedule()});
          canvas.tabIndex=!lesson.wipe&&j===lesson.which?0:-1;
        }
        pictures.append(canvas);
        lesson.contexts.push(canvas.getContext('2d',{alpha:false}));
      }
      lesson.dirty=true;
    }
  }
  function release(lesson){
    if(!near.delete(lesson))return;
    if(sound?.lesson===lesson)silence();
    space?.release(lesson.view);lesson.pictures.replaceChildren();lesson.contexts=null;
  }
  function updateCount(){
    $('#onlySaved small').textContent=saved.size;
    $('#onlySaved').setAttribute('aria-pressed',String(savedOnly));
    $('#onlySaved').setAttribute('aria-label','Saved topics ('+saved.size+')');
  }
  function applyFilter(rewind){
    const q=filter.value.trim().toLowerCase(),words=q.split(/\s+/);
    const counts=groups.map(()=>0);
    let count=0;
    for(const lesson of lessons.values()){
      const visible=(!savedOnly||saved.has(lesson.item.id))&&words.every(w=>lesson.search.includes(w));
      if(lesson.card.hidden===visible){
        lesson.card.hidden=!visible;
        if(visible)observer.observe(lesson.card);
        else observer.unobserve(lesson.card);
      }
      if(visible){count++;counts[lesson.item.c]++}
      else release(lesson);
    }
    sections.forEach((section,c)=>{
      const n=counts[c];section.hidden=tabs[c].hidden=jump.options[c+1].disabled=!n;
      section.querySelector('.chapter-title span').textContent=n+(n===1?' lesson':' lessons');
    });
    updateCount();activeSection=-1;
    $('.filter-status').hidden=!q&&!savedOnly;
    $('.filter-status span').textContent=count+(savedOnly?' saved':'')+(count===1?' lesson':' lessons');
    $('#noResults').hidden=!!count;
    $('#noResults').textContent=savedOnly&&!saved.size?'Use the bookmark on a lesson to save it here.':'No matching lessons. Try a shorter search.';
    $('.return-top').hidden=!count;
    if(rewind){
      if(location.hash.startsWith('#section-'))history.replaceState(null,'','#all');
      const index=$('.atlas-index');
      window.scrollTo(0,index.offsetTop+index.offsetHeight);
    }
    schedule();
  }
  function highlight(height){
    let current=-1;
    sections.forEach((section,c)=>{
      if(!section.hidden&&(current<0||section.getBoundingClientRect().top<=height+50))current=c;
    });
    if(activeSection===current)return;
    activeSection=current;
    tabs.forEach((tab,c)=>{if(c===current)tab.setAttribute('aria-current','location');else tab.removeAttribute('aria-current')});
    if(current<0)return;
    const tab=tabs[current],x=tab.offsetLeft-rail.scrollLeft;
    if(x<8||x+tab.offsetWidth>rail.clientWidth-10)rail.scrollLeft=tab.offsetLeft-(rail.clientWidth-tab.offsetWidth)/2;
  }
  function schedule(){
    if(active&&!animation&&!document.hidden)animation=requestAnimationFrame(frame);
  }
  // Hold the current frame during a scroll without changing any play buttons.
  // A short quiet period also covers momentum scrolling and older Safari.
  function onScroll(){
    if(!active)return;
    if(!scrollTimer)previews?.setScrolling(true);
    clearTimeout(scrollTimer);
    scrollTimer=setTimeout(()=>{
      scrollTimer=0;
      if(!sound)previous=performance.now();
      previews?.setScrolling(false);
      schedule();
    },120);
    schedule();
  }
  function frame(now){
    animation=0;
    if(!active||document.hidden||document.querySelector('#explore').open)return;
    const height=bar.offsetHeight,elapsed=now-previous;
    highlight(height);
    const moving=[];
    for(const lesson of near){
      if(!lesson.contexts.length||lesson.card.hidden||(scrollTimer&&sound?.lesson!==lesson))continue;
      const rect=lesson.stage.getBoundingClientRect();
      const visible=rect.top<innerHeight&&rect.bottom>height;
      if(!visible&&sound?.lesson===lesson)silence();
      if(visible&&lesson.playing)moving.push({lesson,distance:Math.abs(rect.top+rect.height/2-(innerHeight+height)/2)});
    }
    moving.sort((a,b)=>a.distance-b.distance);
    if(elapsed>=33){
      for(const {lesson} of moving.slice(0,3)){
        if(!lesson.dirty)lesson.time=(lesson.time+Math.min(.1,elapsed/1000))%12;
        lesson.dirty=true;
      }
      previous=now;
    }
    for(const lesson of near){
      if(!lesson.contexts.length||!lesson.dirty)continue;
      const {item,time,value}=lesson;
      lesson.contexts.forEach((ctx,j)=>{
        if(item.spec){
          if(lesson.wipe||lesson.which===j)space.draw(lesson.view,item,ctx.canvas,!!j,time,value/100,lesson.camera);
          return;
        }
        ctx.save();ctx.clearRect(0,0,960,540);
        try{Atlas.groups[item.c].draw(ctx,item.i,!!j,time,value/100)}finally{ctx.restore()}
      });
      lesson.dirty=false;
    }
    if(moving.length)schedule();
  }
  function reset(){
    if(built)filter.value='';
    savedOnly=false;returning=null;
  }
  function show(id){
    if(!built)build();
    const justOpened=!active;
    active=true;document.title=title;
    root.hidden=false;document.body.classList.add('browsing');previews?.refresh();
    if(justOpened){
      for(const lesson of lessons.values()){mark(lesson);if(!lesson.card.hidden)observer.observe(lesson.card)}
      if(space?.active)sections.forEach((section,c)=>{
        if(!space.spec(c,0)?.make)approaching.observe(section);
      });
      applyFilter(false);
    }else if(id==='all'&&!filter.value&&!savedOnly)applyFilter(false);
    const target=id.startsWith('section-')?sections[Number(id.slice(8))-1]:null;
    if(target?.hidden){reset();applyFilter(false)}
    if(id==='occlusion'){
      returning=null;
      if(previews)previews.occlusion();else sections[1].scrollIntoView({block:'start'});
    }else if(justOpened&&returning){
      const {y,card=innerWidth!==returning.width?returning.anchor:null}=returning;
      if(card&&!card.hidden)card.scrollIntoView({block:'start'});else window.scrollTo(0,y);
      returning=null;
    }else if(target)target.scrollIntoView({block:'start'});
    else window.scrollTo(0,0);
    schedule();
  }
  function hide(){
    if(!active){
      root.hidden=true;document.body.classList.remove('browsing');
      fromEngines=false;return;
    }
    active=false;fromEngines=location.hash==='#engines';
    clearTimeout(scrollTimer);scrollTimer=0;
    const anchor=[...near].find(lesson=>lesson.card.getBoundingClientRect().bottom>bar.offsetHeight);
    returning={y:scrollY,width:innerWidth,anchor:anchor?.card};
    observer.disconnect();approaching.disconnect();silence();previews?.hide();
    for(const lesson of near)release(lesson);
    root.hidden=true;document.body.classList.remove('browsing');
  }
  function back(item){
    if(!returning){
      if(!built)build();
      returning={y:0,card:lessons.get(item.id).card};
    }
    navTo('all');
  }
  function invalidate(all=false){for(const lesson of near)if(all||lesson.item.c===9)lesson.dirty=true;schedule()}
  return {get active(){return active},get fromEngines(){return fromEngines},show,hide,reset,back,invalidate};
};
