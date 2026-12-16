const Atlas={
  groups:[],pictures:new Map(),assetRoot:document.currentScript?.dataset.root||'',
  add(c,rows,draw){
    if(rows.length!==terms[c].length-1)throw new Error('Lesson count mismatch in '+terms[c][0]);
    this.groups[c]={rows,draw}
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
