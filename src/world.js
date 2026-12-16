// A small illustrated mountain pass. Map overlays expose the otherwise invisible level data.
;(()=>{
const rows=[
["Partitioning divides the world into cells that can load near the player and unload farther away.","The warm marker travels through the grid. Only the bright tiles need to stay loaded.","All cells","Nearby cells","Load radius"],
["Streaming brings in the next stretch of a large world while play continues.","Follow the traveler. The bright strip extends ahead to prepare the road before they arrive.","Current region","Prefetch ahead","Look-ahead"],
["Procedural generation places content using rules and a seed, so a layout can be repeated.","Change the seed. Trees form new clusters while keeping clear of the road.","Fixed pattern","Generated stands","Seed"],
["Data layers group objects so a level can switch between versions without rebuilding the landscape.","The same road acquires a campsite. The terrain underneath stays in place.","Base layer","Camp layer","Camp size"],
["A level instance reuses a whole group of objects as one placeable unit.","Each orange outline encloses another copy of the same cabin, tree and supply box.","One prefab","Repeated camp","Copies"],
["Sculpting raises or lowers points on a terrain surface to form features like ridges and valleys.","The highlighted contour lines wrap around the newly raised hill.","Flat ground","Raised hill","Elevation"],
["A spline is a smooth path shaped by a small set of control points.","The straight segments turn into a smooth route. Move the middle controls to bend the path.","Polyline","Cubic spline","Bend"],
["A road tool sweeps a cross section along a path to generate pavement, edges and markings.","The center curve stays fixed. Pavement grows on both sides, following the turns.","Centerline","Road mesh","Road width"],
["Set dressing adds objects that make a location feel inhabited.","The woodpile, lanterns and trees suggest someone tends this lookout.","Bare lookout","Dressed","Prop density"],
["Environmental storytelling leaves clues about events so the viewer can infer what happened.","Follow the tracks to the broken fence. The abandoned crate and smoke suggest a recent accident.","Quiet pass","After the slide","Smoke"],
["Composition arranges subjects and empty space to guide attention.","The tower moves toward a third of the frame, leaving space for the valley on the left.","Centered","Thirds","Framing"],
["Leading lines guide the viewer’s gaze along edges or paths toward a subject.","Follow the road from the foreground to the lit tower. Compare where it exits the other view.","Road leads away","Road leads in","Curve"],
["Value hierarchy uses light and dark contrast to make important shapes stand out.","The lit tower is the brightest shape against a dimmer valley. Squint to see where your eye goes.","Similar values","Bright subject","Contrast"],
["A color script plans how a palette changes across the beats of a story.","Watch the same landscape shift from an amber arrival to a cold, dark night.","Fixed palette","Dusk to night","Pace"],
["A readable silhouette lets you identify a subject from its outer contour alone.","The tower is hard to recognize against the trees. The open sky separates its outline.","Merged shapes","Clear outline","Separation"],
["A familiar object gives the eye a way to estimate the size of the surrounding world.","The figure beside the tower suggests its height. A larger figure makes the same tower feel smaller.","No reference","Hiker","Figure height"],
["Props are individual objects. Small groups of clutter can suggest how people use a space.","Crates and tools gather around the supply area, leaving a clear route to the door.","Clear ground","Supplies","Quantity"]
];
const pi=Math.PI;
const rand=n=>{let a=Math.sin(n*13.19+9)*32500;return a-Math.floor(a)};
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function path(c,points,color,stroke=0){
  c.beginPath();for(let p of points)c.lineTo(...p);
  if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke()}else {c.fillStyle=color;c.fill()}
}
function ball(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,pi*2);c.fillStyle=col;c.fill()}
function tree(c,x,y,h,col){
  rect(c,x-h*.018,y-h*.54,h*.036,h*.54,col);
  for(let i=0;i<5;i++){
    let w=h*(.088+i*.028),b=y-h*(.69-.14*i);
    path(c,[[x,b-h*.31],[x+w,b],[x,b-h*.04],[x-w,b]],col)
  }
}
function cabin(c,x,y,k){
  c.save();c.translate(x,y);c.scale(k,k);
  rect(c,-30,-33,62,33,'#bc6a4e');rect(c,4,-33,28,33,'#753e3d');
  path(c,[[-38,-30],[-15,-56],[19,-56],[39,-30]],'#253344');
  path(c,[[-30,-31],[-14,-51],[3,-31]],'#fca069');
  rect(c,-19,-21,10,21,'#492e39');rect(c,12,-22,11,11,'#ffe496');
  c.restore()
}
function crate(c,x,y,r){
  rect(c,x,y-r,r,r,'#b26843');rect(c,x+r,y-r,r*.35,r,'#623b34');
  path(c,[[x,y-r],[x+.33*r,y-1.18*r],[x+r*1.35,y-r*1.18],[x+r,y-r]],'#f2a365');
  path(c,[[x+2,y-2],[x+r-2,y-r+2]],'#613738',2);
}
function map(c,i,b,t,u){
  const mx=480+295*Math.sin(t*pi/6),my=271+60*Math.sin(t*pi/3);
  rect(c,0,0,960,540,'#152329');
  for(let j=0;j<27;j++){
    let pts=[];for(let x=0;x<=960;x+=8)pts.push([x,j*22+Math.sin(x/75+j*.18)*24+12*Math.cos(x/32+j*.2)]);
    path(c,pts,'#334449',1)
  }
  const bend=i===6?30+210*u:153;
  const pts=[[60,378],[340,285-bend],[603,264+bend],[900,140]];
  function curve(col,w,dashed=false){
    c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dashed?[13,12]:[]);
    c.beginPath();c.moveTo(...pts[0]);c.bezierCurveTo(...pts[1],...pts[2],...pts[3]);c.stroke();c.setLineDash([])
  }
  if(i===5){
    for(let j=0;j<18;j++){
      const h=b?u*165:0;
      c.beginPath();c.ellipse(468,331-j*h/17,334-17*j,129-6.7*j,-.15,0,pi*2);c.fillStyle='hsl('+(166-j*6)+' 29% '+(24+j*2)+'%)';c.fill();
      c.strokeStyle='#89ccb6';c.lineWidth=1.5;c.stroke()
    }
    return
  }
  if(i!==6){
    curve('#dcc29b',i===7?b?26+u*72:3:37);
    if(i!==7||b){curve('#59606a',i===7?22+u*72:33);curve('#ffdd9c',2.2,true)}
  }
  const num=i===2&&b?320:125;
  for(let j=0;j<num;j++){
    let x=rand(j*3)*960,y=rand(j*3+1)*540;
    if(i===2){
      if(!b){x=30+60*(j%16);y=65+60*Math.floor(j/16)}
      else{let s=Math.floor(u*100)+j%8;x=rand(s)*960+(rand(j)-.5)*183;y=rand(s+95)*540+(rand(j+3)-.5)*130}
    }
    if(y>205-x*.09&&y<418-x*.09)continue;
    tree(c,x,y,16+rand(j)*30,'#508775')
  }
  if(i<=1){
    for(let j=0;j<12;j++)for(let k=0;k<7;k++){
      let x=80*j,y=80*k,forward=Math.sign(Math.cos(t*pi/6));
      let show=i===0?!b||Math.hypot(x+40-mx,y+40-my)<93+139*u:Math.abs(x+40-mx)<81||(b&&(x+40-mx)*forward>0&&(x+40-mx)*forward<120+230*u);
      rect(c,x,y,79,79,show?'#a6ffce21':'#020610ba');c.strokeStyle=show?'#8fdfbf77':'#4c546944';c.strokeRect(x,y,80,80);
    }
    ball(c,mx,my,22,'#ffab6540');ball(c,mx,my,11,'#ffac59');ball(c,mx,my,5,'#fff9e5')
  }
  if(i===3&&b)for(let j=0;j<2+u*9;j++)cabin(c,102+j*75,165+43*(j%2),.9);
  if(i===4)for(let j=0;j<(b?2+Math.floor(u*3):1);j++){
    let x=155+205*j,y=j%2?400:183;
    cabin(c,x,y,1);tree(c,x-47,y,69,'#8ec59a');crate(c,x+29,y+8,17);
    c.strokeStyle='#ffb483';c.lineWidth=2;c.setLineDash([6,4]);c.strokeRect(x-75,y-82,143,107);c.setLineDash([])
  }
  if(i===6){path(c,pts,b?'#779293':'#f5b37d',b?2:6);if(b)curve('#a6f4ca',6);for(let [x,y] of pts){ball(c,x,y,12,'#ffd597');ball(c,x,y,6,'#253746')}}
}
function landscape(c,i,b,t,u){
  const tx=i===10?(b?548+156*u:480):650,ty=355;
  let g=c.createLinearGradient(0,0,0,300);
  g.addColorStop(0,'#385070');g.addColorStop(.62,'#eb9280');g.addColorStop(1,'#ffda94');rect(c,0,0,960,540,g);
  let sunX=270;ball(c,sunX,194,61,'#ffda9750');ball(c,sunX,194,49,'#fff2bd');
  for(let n=0;n<30;n++)rect(c,rand(n+2)*960+10*Math.sin(t*.52),70+rand(n)*143,32+100*rand(29+n),1+rand(62+n)*4,'#ffddbe43');
  for(let j=0;j<4;j++){
    let pts=[[0,540]];
    for(let x=0;x<=960;x+=6)pts.push([x,226+39*j-95*Math.cos(x*.007+j*.51)+38*Math.sin(x*.018+3*j)-15*Math.cos(x*.038)+rand(x+j)*8]);
    path(c,[...pts,[960,540]],['#bf7b75','#955d63','#60475a','#403952'][j])
  }
  for(let j=0;j<130;j++){let x=j*8;tree(c,x,372+20*Math.sin(x*.013),18+rand(j)*50,'#2c3549')}
  path(c,[[0,410],[tx-162,330],[tx+130,330],[960,398],[960,540],[0,540]],'#273348');
  path(c,[[0,475],[tx-112,353],[tx+78,354],[960,455],[960,540],[0,540]],'#354054');
  const xEnd=i===11&&!b?25:tx;
  c.beginPath();c.moveTo(48,540);c.bezierCurveTo(181,432,924-240*u,467,xEnd-10,ty);
  c.bezierCurveTo(952-240*u,452,409,463,367,540);c.fillStyle='#ce8061';c.fill();
  c.save();c.translate(tx,ty);
  const dark='#202634';
  for(let k of [-1,1])path(c,[[k*32,-146],[k*64,0]],dark,10);
  for(let j=0;j<3;j++){
    let y=-140+46*j,w=33+j*10;
    for(let k of [-1,1])path(c,[[w*k,y],[-(w+10)*k,y+46]],dark,5)
  }
  rect(c,-77,-152,154,10,dark);rect(c,-51,-213,102,62,'#753d3a');
  path(c,[[-71,-211],[0,-241],[71,-211]],dark);
  rect(c,26,-244,8,23,dark);
  for(let k=-2;k<=2;k++)rect(c,k*19-8,-201,15,30,i===12&&!b?'#966964':'#ffda89');
  rect(c,-78,-167,156,3,dark);for(let k=-6;k<=6;k++)rect(c,k*12,-167,2,17,dark);
  c.restore();
  let density=i===8?b?u:0:1;
  for(let j=0;j<26*density;j++){let x=j%2?958-rand(j)*130:rand(j)*160;tree(c,x,476+rand(j+3)*80,100+rand(j+80)*240,'#151e30')}
  if(i===8&&b||i===16&&b)for(let j=0;j<3+u*17;j++)crate(c,697+rand(j)*106,360+rand(j+22)*95,12+rand(j+49)*31);
  if(i===8&&b)for(let k=0;k<5;k++){rect(c,384+k*42,365,5,40,dark);ball(c,386+k*42,363,8,'#ffa868')}
  if(i===9){
    for(let k=0;k<7;k++){c.save();c.translate(310+k*42,430-k*9);if(b&&k>3)c.rotate(1.1);rect(c,-2,-46,7,51,dark);rect(c,-2,-38,42,5,dark);c.restore()}
    if(b){
      crate(c,461,423,35);
      for(let j=0;j<20;j++){let f=(t*.3+j/20)%1;ball(c,461-f*120,380-184*f,(16+f*30)*u,'#50516170')}
      for(let j=0;j<9;j++)rect(c,149+31*j,519-j*11,21,4,'#5f4a4c')
    }
  }
  if(i===10&&b)for(let j of [1,2]){rect(c,320*j,0,2,540,'#ffead26b');rect(c,0,180*j,960,2,'#ffead26b')}
  if(i===12){if(!b)rect(c,0,0,960,540,'#98817a75');else{let g=c.createRadialGradient(tx,170,66,tx,170,430);g.addColorStop(0,'#ffbf5839');g.addColorStop(1,'rgba(3,7,20,'+u+')');rect(c,0,0,960,540,g)}}
  if(i===13&&b){rect(c,0,0,960,540,'rgba(9,23,68,'+(.48-.42*Math.cos(t*pi/6*(1+Math.floor(3*u))))+')');for(let j=-2;j<=2;j++)rect(c,tx+j*19-8,154,15,30,'#ffdc89')}
  if(i===14)for(let j=0;j<7;j++)tree(c,tx-81+j*27+(b?(j<3?-1:1)*(100+122*u):0),364,235+rand(j)*90,dark);
  if(i===15&&b){
    c.save();c.translate(tx-85,361);c.scale(.5+u,.5+u);ball(c,0,-35,5,'#ffd794');rect(c,-6,-30,12,17,'#ff6e32');rect(c,-5,-13,4,14,dark);rect(c,2,-13,4,14,dark);c.restore()
  }
}
Atlas.add(15,rows,(c,i,b,t,u)=>i<8?map(c,i,b,t,u):landscape(c,i,b,t,u));
})();
