const Atlas={
  groups:[],pictures:new Map(),assetRoot:document.currentScript?.dataset.root||'',
  add(c,rows,draw){
    if(rows.length!==terms[c].length-1)throw new Error('Lesson count mismatch in '+terms[c][0]);
    this.groups[c]={rows,draw}
  },
  src(id){return window.photos?.[id]||this.assetRoot+'media/'+id+'.jpg'},
  photo(id){
    if(!this.pictures.has(id)){
      const img=new Image();img.src=this.src(id);img.onload=()=>this.invalidate?.();
      this.pictures.set(id,img);
    }
    return this.pictures.get(id);
  }
};
