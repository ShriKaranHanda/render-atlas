const Atlas={
  groups:[],pictures:new Map(),assetRoot:document.currentScript?.dataset.root||'',
  add(c,rows,draw){
    if(rows.length!==terms[c].length-1)throw new Error('Lesson count mismatch in '+terms[c][0]);
    this.groups[c]={rows,draw}
  },
  // A section jump can arrive ahead of its 3D code. Keep the scene's space
  // reserved, and ignore late results after a filter, route or engine change.
  waitForScene(host,request,ready){
    host.querySelector('.scene-status')?.remove();
    if(!request)return;
    const status=document.createElement('div');
    status.className='scene-status';status.setAttribute('role','status');
    status.textContent='Loading 3D…';
    host.append(status);
    request.then(()=>{
      if(!status.isConnected)return;
      status.remove();ready();
    },()=>{
      if(!status.isConnected)return;
      status.textContent='Couldn’t load this scene.';
      const retry=document.createElement('button');
      retry.textContent='Reload page';
      retry.onclick=()=>location.reload();
      status.append(retry);
    });
  },
  src(id){
    if(window.photos?.[id])return window.photos[id];
    const version=typeof MEDIA_VERSIONS==='undefined'?null:MEDIA_VERSIONS[id];
    return this.assetRoot+'media/'+id+'.jpg'+(version?'?v='+version:'');
  },
  setRender(img,id,label){
    img.alt=label+' courtyard render';
    // Changing one side of a comparison needn't restart the other download.
    if(img.dataset.renderId===id&&(!img.complete||img.naturalWidth))return;
    img.dataset.renderId=id;
    const src=this.src(id);
    img.onerror=null;
    if(/^https?:$/.test(location.protocol)&&!src.startsWith('data:')){
      img.onerror=()=>{
        img.onerror=null;
        if(!img.isConnected||img.closest('[hidden],#studio:not(.still)')||img.getAttribute('src')!==src)return;
        // A dropped transfer can leave a broken image in the browser cache.
        // Retry once with a new cache key, keeping the same content revision.
        const retry=new URL(src,document.baseURI);
        retry.searchParams.set('retry','1');
        img.src=retry.href;
      };
    }
    img.src=src;
  },
  photo(id){
    if(!this.pictures.has(id)){
      const img=new Image();img.src=this.src(id);img.onload=()=>this.invalidate?.();
      this.pictures.set(id,img);
    }
    return this.pictures.get(id);
  }
};
