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
  photo(id){
    if(!this.pictures.has(id)){
      const img=new Image();img.src=this.src(id);img.onload=()=>this.invalidate?.();
      this.pictures.set(id,img);
    }
    return this.pictures.get(id);
  }
};
