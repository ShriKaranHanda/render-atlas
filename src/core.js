const Atlas={
  groups:[],pictures:new Map(),
  add(c,rows,draw){
    if(rows.length!==terms[c].length-1)throw new Error('Lesson count mismatch in '+terms[c][0]);
    this.groups[c]={rows,draw}
  },
  practice(c,rows,draw){
    const group=this.groups[c];
    if(rows.length!==group.rows.length)throw new Error('Practical lesson count mismatch in '+terms[c][0]);
    group.examples??=[];
    rows.forEach((row,i)=>{
      if(!row)return;
      if(group.examples[i])throw new Error('Duplicate example '+terms[c][i+1]);
      const [tip,left,right,control,fixed,note]=row;
      group.examples[i]={tip,left,right,control,fixed,note,draw};
    });
  },
  src(id){return window.photos?.[id]||'media/'+id+'.jpg'},
  photo(id){
    if(!this.pictures.has(id)){
      const img=new Image();img.src=this.src(id);img.onload=()=>this.invalidate?.();
      this.pictures.set(id,img);
    }
    return this.pictures.get(id);
  }
};
