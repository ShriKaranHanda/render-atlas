// Left: a replay of samples in the C++ render. Right: a schematic side view.
// The cross-section uses a single flat obstacle to isolate the weighting rule.
;(()=>{
 const shadow=Atlas.groups[1],original=shadow.draw,desk=Atlas.desk;
 const modes={
   13:['Ambient occlusion (AO) estimates how much surrounding light a surface loses to nearby objects. Under the radio, the foot blocks part of the sky.',
       'Move the marker away from the foot. More directions open up and the desk receives more light. The left view uses the GTAO render.', 'Light at the desk','Blocked directions'],
   14:['Screen-space ambient occlusion (SSAO) checks points above the desk against the camera’s depth image. A point behind a visible surface can count as blocked.',
       'The left view shows 16 actual depth checks. Orange marks the ones that add occlusion. Slide toward the radio to see why a small sample set can produce a mottled shadow.', '16 depth checks','Test nearby points'],
   15:['HBAO+ is an optimized screen-space AO technique. This independent example checks several distances along eight directions and gives nearby, facing surfaces more weight.',
       'Follow the eight spokes on the left. Orange marks the samples that contribute. The diagram shows why a close blocker can make a stronger mark. This is an illustration of HBAO+ style sampling.', '8 directions','Weight by distance'],
   16:['Ground-truth ambient occlusion (GTAO) estimates which arcs remain open, then gives more weight to light arriving straight onto the surface.',
       'The depth lookups on the left match HBAO. On the right, longer mint strokes mean more light. Blocking a low angle can have a smaller effect than blocking a direction overhead.', 'Search the depth image','Weight the open arc'],
   17:['Ray-traced ambient occlusion (RTAO) sends short rays into the 3D scene. A ray can hit a surface that the camera cannot see.',
       'Orange marks a hit and mint marks an escape. The left view projects the 48 ray endpoints onto the image. The diagram shows why rays ending at the foot reduce the light.', '3D ray endpoints','Trace to the first hit'],
   22:['Horizon-based ambient occlusion (HBAO) looks outward in several directions. In each direction, the highest nearby edge determines how much of the sky is hidden.',
       'Orange dots on the left raised the estimated horizon as the search moved outward. Watch the orange wedge on the right shrink as you move away from the foot.', '12 horizon searches','Find the highest edge']
 };
 for(const [i,row] of Object.entries(modes))shadow.rows[i]=[...row,'Distance from foot'];
 desk.plate='scene';
 desk.theory={'2-14':'AO','2-15':'SSAO','2-23':'HBAO','2-17':'GTAO','2-16':'HBAO+ style','2-18':'Ray-traced AO'};
 const identifiers=['ssao','hbao','gtao','plus','rtao'];
 const {cos,sin,PI,max,min,acos}=Math;
 const mint='#92ffce',red='#ff9a66',base='#101c28',white='#f6fbff',gold='#ffda91';
 function dot(c,x,y,r,color,edge=base){
   c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=color;c.fill();
   if(edge){c.lineWidth=2.8;c.strokeStyle=edge;c.stroke()}
 }
 function segment(c,x,y,x1,y1,color,size){
   c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.lineWidth=size;c.strokeStyle=color;c.stroke()
 }
 function bar(c,x,y,w,h,col,r=0){
   c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function type(c,words,x,y,color=white,size=26,align='left'){
   c.font='580 '+size+'px Inter, sans-serif';c.textAlign=align;c.fillStyle=color;c.fillText(words,x,y)
 }
 function replay(c,index,step){
   const name=desk.names[index],model=identifiers.indexOf(name);
   const capture=desk.plate==='depth'?'desk-depth':(desk.plate==='scene'?'desk-':'ao-')+name;
   const im=Atlas.photo(capture),{width:w,height:h}=Atlas.radio;
   const x0=.349,y0=.385,d=.604;
   const atX=x=>960*(x/w-x0)/d,atY=y=>540*(y/h-y0)/d;
   if(im.naturalWidth)c.drawImage(im,x0*w,y0*h,w*d,h*d,0,0,960,540);
   const x=atX(step.x),y=atY(step.y),s=step.taps[[0,1,1,2,3][model]];
   if(index!==13){
     for(let n=0;n<s.length;n+=3){
       const a=atX(s[n]),b=atY(s[n+1]),hit=s[n+2];
       if(index===17||index===15||(index===16||index===22)&&n%24===21){
         segment(c,x,y,a,b,index===17?(hit?'#852f207f':'#1368588a'):'#12253788',2.5)
       }
     }
     for(let n=0;n<s.length;n+=3){
       const a=atX(s[n]),b=atY(s[n+1]),hit=s[n+2];
       dot(c,a,b,index===14?9:hit?6.6:5.3,hit?red:mint);
     }
   }
   dot(c,x,y,15,white);dot(c,x,y,8,base,null);dot(c,x,y,3,white,null);
   bar(c,0,457,960,83,'#0c1826f2');
   type(c,'Ambient light removed',30,508,white,27);
   const loss=step.loss[model];
   bar(c,373,491,406,13,'#4a5665',6);if(loss>0)bar(c,373,491,406*loss/100,13,red,6);
   type(c,loss+'%',918,512,red,40,'right');
 }
 function section(c,index,u){
   const wall=245,ground=408,r=282,px=wall+22+363*u;
   const bg=c.createLinearGradient(0,0,0,460);bg.addColorStop(0,'#172636');bg.addColorStop(1,'#243447');
   bar(c,0,0,960,540,bg);
   for(let j=0;j<=960;j+=50)segment(c,j,0,j,408,'#ffffff08',1.5);
   for(let j=8;j<408;j+=50)segment(c,0,j,960,j,'#ffffff08',1.5);
   const block=acos(min(1,(px-wall)/r));
   const paint=(start,stop,color)=>{
     c.beginPath();c.moveTo(px,ground);c.arc(px,ground,r,PI+start,PI+stop);c.closePath();c.fillStyle=color;c.fill();
   };
   paint(0,block,'#f77f4743');paint(block,PI,'#63d9bd1f');
   // The radio edge stands in for the nearest raised surface in this slice.
   bar(c,-44,98,wall+44,256,'#8c5043',21);
   bar(c,-47,105,wall+37,239,'#d7b58c',19);
   bar(c,-30,126,243,191,'#293541',9);
   for(let j=5;j<203;j+=25)bar(c,j,121,12,202,'#f2dfc0',5);
   bar(c,94,347,151,61,'#79503f',10);bar(c,98,351,134,47,'#4b3c35',8);
   bar(c,0,ground,960,49,'#936f57');bar(c,0,ground,960,8,'#dab88f');
   c.lineCap='round';
   const pt=(a,d=r)=>[px-d*cos(a),ground-d*sin(a)];
   const tip=pt(block);
   if(index===14){
     for(let n=0;n<16;n++){
       const a=PI*(.03+.94*((n*.618+.02)%1)),len=(.21+.75*((n*.431+.57)%1))*r;
       const [x,y]=pt(a,len),hit=x<wall;
       segment(c,x,y,x+42,y-61,hit?'#ff936865':'#98fdd139',3);
       dot(c,x,y,10,hit?red:mint)
     }
   }else if(index===15){
     for(let n=0;n<7;n++){
       const a=PI*(n+.5)/7;
       segment(c,px,ground,...pt(a),'#c6fcdc49',3);
       for(let j=1;j<=4;j++){
         const [x,y]=pt(a,j*r/4),hit=x<wall;
         dot(c,x,y,hit?15-j*1.8:6,hit?red:mint)
       }
     }
   }else if(index===16||index===22){
     for(let n=0;n<37;n++){
       const a=PI*(n+.5)/37,hit=a<block,len=index===16?8+105*sin(a):40;
       segment(c,...pt(a,r-len),...pt(a,r-8),hit?red:mint,9)
     }
     if(index===16){
       c.setLineDash([8,10]);segment(c,px,ground-5,px,105,'#eafaff9c',3);c.setLineDash([]);
       segment(c,px,106,753,106,'#bee4ec7f',2);type(c,'Straight on',767,114,white,26)
     }else if(block>0){
       segment(c,tip[0],tip[1],646,104,'#ffda919c',2);type(c,'Horizon',662,113,gold,27);
     }
   }else{
     for(let n=0;n<19;n++){
       const a=PI*(n+.5)/19,hit=a<block,len=hit?(px-wall)/cos(a):r;
       segment(c,px,ground,...pt(a,len),hit?red:mint,index===17?3.5:5);
       if(index===17)dot(c,...pt(a,len),6,hit?red:mint)
     }
   }
   c.beginPath();c.arc(px,ground,r,PI+block,2*PI);c.strokeStyle=mint;c.lineWidth=4;c.stroke();
   if(block>0){
     c.beginPath();c.arc(px,ground,r,PI,PI+block);c.strokeStyle=red;c.stroke();
     if(index===16||index===22){
       segment(c,px,ground,...tip,gold,5);dot(c,...tip,9,gold)
     }
   }
   dot(c,px,ground,15,white);dot(c,px,ground,8,base,null);dot(c,px,ground,3,white,null);
   bar(c,0,457,960,83,'#0c1826');
   const [a,b]=index===14?['Behind surface','Clear sample']:index===15?['Contributes','Too far or clear']:index===17?['Hit','Escaped']:['Blocked','Open sky'];
   dot(c,44,498,10,red,null);type(c,a,69,508,white,28);
   dot(c,500,498,10,mint,null);type(c,b,525,508,white,28)
 }
 shadow.draw=(c,index,on,t,u)=>{
   if(!modes[index])return original(c,index,on,t,u);
   const n=Math.round(u*100);
   if(on)section(c,index,n/100);
   else replay(c,index,Atlas.radio.steps[n])
 };
})();
