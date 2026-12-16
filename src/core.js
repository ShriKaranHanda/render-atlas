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

// Pause on a useful frame for brief events. Times are shared by both panes.
const keyMoments={
  '2-19':4.5,'2-20':1.45,'6-23':.61,'9-10':.15,
  '10-8':1.06,'12-9':1.63,'12-14':1.63,'12-15':2.06,
  '13-8':1.63,'13-9':1.06,'13-10':1.45,'13-12':.83,'13-13':1.06,'13-14':1.06,
  '14-1':1.45,'14-2':1.26,'14-5':1.72,'14-6':1.63,'14-7':1.63,'14-8':1.3,
  '14-9':1.31,'14-10':1.45,'14-12':1.21,'14-13':1.06,'14-14':2.06,
  '15-4':2.24,'15-8':2.7,'15-10':2.65,'16-14':3,'17-5':1.06
};
Atlas.moment=id=>keyMoments[id]??1.45;
