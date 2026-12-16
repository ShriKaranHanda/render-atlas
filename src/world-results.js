// The mountain pass from a traveler's perspective. The explanation view
// uses an overhead map for layout tools and a simplified frame for composition.
;(()=>{
const tau=2*Math.PI, {sin,cos,abs,floor,max,min}=Math;
const data=[
 ['Watch the road shoulders as the camera advances. Loading a larger neighborhood keeps trees from suddenly appearing close to you.','Small neighborhood','Wider neighborhood','Load radius'],
 ['Watch the cabins approach. When the next stretch is ready in advance, distant scenery enters gradually instead of popping up beside the road.','Late loading','Prefetch ahead','Look-ahead'],
 ['Look at the tree spacing along the road. Changing the seed rearranges the grove without blocking the road.','Even rows','Seeded grove','Seed'],
 ['The empty valley becomes a camp. Switching the tents and lights together leaves the terrain and road unchanged.','Valley','Camp layer','Camp size'],
 ['Look for the repeated cabin, fence and wood pile. One assembled group can populate several clearings.','One outpost','Repeated outposts','Copies'],
 ['Lift the low hill on the right. It begins to hide the distant tree line and changes the shape of the valley.','Low valley','Raised ridge','Height'],
 ['Follow the road. Sharp changes of direction become broad, continuous turns that are easier to drive.','Sharp bends','Smooth bends','Bend'],
 ['The dirt track becomes a paved route. Its markings and shoulders follow the bends as you change the width.','Dirt path','Paved road','Road width'],
 ['The same cabin feels occupied once a light, fence and supply boxes appear. Notice how the props cluster by the door.','Bare cabin','Set dressed','Prop density'],
 ['Follow the skid marks toward the broken fence. The smoke and abandoned supplies suggest what happened without a line of dialogue.','Quiet road','After the accident','Smoke'],
 ['Moving the tower toward the right third leaves room for the sun and the long bend in the road.','Centered','Off center','Framing'],
 ['Trace the road from the foreground. Changing its direction can guide your eye to the tower or carry it out of the shot.','Road exits','Road leads in','Curve'],
 ['The tower blends into the background until the valley darkens and the lamp burns brighter. Squint to see what still stands out.','Flat values','Bright focal point','Contrast'],
 ['The pass changes from a welcoming sunset into a cold night. The same location now suggests a different moment in the story.','Single palette','Dusk to night','Pace'],
 ['The tower disappears among the trees when their outlines overlap. A narrow opening makes it readable from far away.','Overlapping','Separated','Clearing'],
 ['Use the traveler to estimate the height of the lookout. The larger the person looks, the smaller the same tower feels.','No reference','Traveler','Person height'],
 ['The clustered crates suggest a supply stop. Add more and see how quickly they can compete with the landmark.','Empty lot','Supplies','Crates']
];
const rand=n=>{let val=sin(2.13*n+17.7)*73893.1;return val-floor(val)};
let c;
function fill(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function path(pts,col,w){
 c.beginPath();for(const p of pts)c.lineTo(...p);
 if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function grad(y,h,...cols){const f=c.createLinearGradient(0,y,0,y+h);cols.forEach((v,i)=>f.addColorStop(i/(cols.length-1),v));return f}
function disk(x,y,r,col,b=r){c.beginPath();c.ellipse(x,y,r,b,0,0,tau);c.fillStyle=col;c.fill()}
function shine(x,y,r,col){
 const f=c.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,col);f.addColorStop(1,col.slice(0,7)+'00');disk(x,y,r,f)
}
function spruce(x,y,h,col){
 const pts=[[x,y-h]];
 for(let s of [1,-1])for(let j=0;j<6;j++){
   let k=s>0?j:5-j,v=1-.145*k,a=(.077+k*.022)*s;
   const low=[x+h*a,y-h*(v-.24)],high=[x+h*a*.35,y-h*(v-.057)];
   if(s>0)pts.push(high,low);else pts.push(low,high)
 }
 fill(x-.018*h,y-h*.48,.036*h,h*.48,col);path(pts,col)
}
function supply(x,y,h){
 fill(x,y-h,h,h,'#a25a35');fill(x+h,y-h,h*.42,h,'#4f3440');
 path([[x,y-h],[x+.39*h,y-h*1.26],[x+1.42*h,y-h*1.26],[x+h,y-h]],'#edb064');
 path([[x,y],[x+h,y-h]],'#502a2b',h*.1)
}
function house(x,y,k,dressed=true,amount=.6){
 c.save();c.translate(x,y);c.scale(k,k);
 disk(10,1,116,'#17193265',12);
 fill(-56,-56,68,56,'#ad5642');fill(12,-56,65,56,'#763940');
 path([[-67,-54],[-26,-104],[53,-104],[89,-54]],'#202234');
 path([[-56,-53],[-23,-94],[12,-53]],'#ce7d44');
 fill(-30,-44,19,44,'#33293a');fill(-27,-38,12,10,'#c3967f');
 for(let v of [24,50]){
   fill(v,-43,15,24,'#392332');
   if(dressed){fill(v+1,-42,13,22,'#ffdd95');shine(v+7,-31,55,'#ff9b4a80')}
   fill(v+7,-43,2,24,'#392332')
 }
 fill(37,-122,10,22,'#353149');
 if(dressed){
   for(let j=0;j<3+amount*5;j++){fill(-76-j*19,-18,5,20,'#362b3d');fill(-90-j*19,-13,19,4,'#563a3a')}
   for(let j=0;j<1+amount*8;j++)supply(54+rand(j)*54,rand(j+80)*12,12+13*rand(j+100));
   fill(-49,-50,6,12,'#ffe5a3');shine(-46,-43,41,'#ff8f49cb')
 }
 c.restore()
}
function lookout(x,y,light=true){
 c.save();c.translate(x,y);const black='#151d2e';
 disk(10,2,107,'#11162975',9);
 for(const s of [-1,1]){
  path([[s*28,-123],[s*52,0]],black,8);
  for(let j=0;j<3;j++){
    let d=28+8*j;
    path([[d*s,-123+40*j],[-s*(d+8),-83+40*j]],black,4)
  }
 }
 fill(-69,-132,138,10,black);fill(-45,-186,90,54,'#563344');
 path([[-61,-186],[0,-211],[62,-186]],black);
 fill(31,-216,6,23,black);
 for(let j=-2;j<=2;j++)fill(j*16-6,-176,13,31,light?'#ffda89':'#76505a');
 fill(-66,-143,132,3,black);for(let j=-5;j<=5;j++)fill(j*12,-143,2,11,black);
 if(light)shine(0,-160,104,'#ff99535a');
 c.restore()
}
function pass(ctx,i,on,t,u){
 c=ctx;
 const moving=i<2,dist=moving?t*12:0;
 const towerX=i===10?(on?554+172*u:480):683;
 const winding=i===6||i===11?.24+u:1;
 const center=d=>{
   const bend=d/100;
   const f=i===6&&!on?(1-abs(((bend*3.5+1)%2)-1))*2-1:sin(4.4*bend+.92);
   const end=i===11&&!on?40:towerX-32;
   return 414+(end-414)*min(1,1.6*bend)+winding*f*186*Math.max(0,1-bend*1.2)
 };
 const night=i===13&&on?.5-.5*cos(t*tau/12*(1+floor(3*u))):0;
 fill(0,0,960,540,grad(0,282,'#323e7a','#a66083','#f38c6c','#ffe8b3'));
 shine(271,191,183,'#ffbd7d99');disk(271,191,52,'#fff4cc');
 for(let j=0;j<55;j++)fill(rand(j)*960,52+rand(j+55)*161,2+104*rand(42+j),1+rand(j*2)*2,'#ffd7ad4f');
 for(let k=0;k<4;k++){
   const points=[[0,345]];
   for(let x=0;x<=960;x+=4){
    let y=176+31*k+44*sin(x*.009+k*.5-2)+18*sin(x*.023+5*k)-23*cos(.013*x+k)+rand(x+k)*6;
    points.push([x,y])
   }
   path([...points,[960,345]],['#ce7977','#9e6073','#714d69','#433d60'][k])
 }
 for(let n=0;n<99;n++){
   let x=rand(n)*960;fill(x,272+rand(n+13)*52,2,2,'#ffd990ad')
 }
 for(let j=0;j<155;j++)spruce(j*6.4,320+14*sin(j*.2),14+rand(j)*41,'#33334d');
 fill(0,318,960,223,grad(318,205,'#71536a','#63435a','#282338'));
 path([[0,355],[125,326],[436,350],[749,312],[960,328],[960,475],[479,377],[0,458]],'#57455b');
 const hill=i===5&&on?170*u:0;
 const ridge=[[520,376]];for(let x=520;x<=960;x+=8)ridge.push([x,349-(22+hill)*Math.exp(-(((x-840)/153)**2))]);
 path([...ridge,[960,408]],'#393548');
 for(let j=0;j<24;j++){let x=723+j*10;let y=350-(22+hill)*Math.exp(-(((x-840)/153)**2));spruce(x,y,14+rand(j)*36,'#27283f')}
 // Perspective road mesh. Points further up the road converge at the horizon.
 const paved=(i!==7||on),width=i===7&&on?110+u*210:218;
 const point=(s,half=0)=>[center(100*s)+half*(width*(1-s)**2+9),550-218*(2*s-s*s)];
 for(let d of [1,.94]){
   const pts=[];for(let s=0;s<=100;s++)pts.push(point(s/100,-d));
   for(let s=100;s>=0;s--)pts.push(point(s/100,d));
   path(pts,d===1?'#ee9765':paved?grad(332,208,'#aa6b66','#453a53','#2c2b43'):'#bc7250')
 }
 if(paved)for(let j=0;j<18;j++){
   let f=((j+18-(dist*.15)%1)/18)%1;
   const p=point(f),q=point(f+.026);
   path([p,q],'#ffde9d',1+4*(1-f)**2)
 }
 for(let n=0;n<55;n++){
   let x=rand(n)*960,y=341+rand(99+n)*181;
   if(x<270||x>824)fill(x,y,3+8*rand(n+72),2,'#b5786270')
 }
 if(moving||i===2){
   for(let j=41;j>=1;j--){
     const id=j+floor(dist*.29),s=(j+1-dist*.29%1)/43;
     const [x,y]=point(s),scale=.24+2.25*(1-s)**1.6;
     if(moving){
       const extent=on?.54+u*.4:.36;
       if(s>extent)continue;
       if(on)c.globalAlpha=min(1,(extent-s)*7)
     }
     for(let sign of [-1,1]){
       let seed=i===2&&!on?0:id*3+sign+floor(u*100);
       if(i===2&&on&&rand(seed+152)<.31)continue;
       let side=x+sign*(50+width*(1-s)**2+(i===2&&!on?10:rand(seed)*115));
       if(i===1&&j%4===2)house(side,y,scale*.52);
       else spruce(side,y,scale*(47+rand(seed+72)*99),id%2?'#191f34':'#242840')
     }
     c.globalAlpha=1
   }
 }else if(i===3){
   if(on)for(let j=0;j<1+floor(u*5);j++){
     const x=52+j*86,y=375+27*(j%2);
     path([[x-43,y],[x,y-55],[x+43,y]],'#e1804c');path([[x-22,y],[x,y-41],[x+22,y]],'#663642');
     shine(x,y-11,55,'#ffac57b3');disk(x,y-11,4,'#ffe5a2')
   }
 }else if(i===4){
   for(let j=0;j<(on?2+floor(u*3):1);j++)house(98+j*157,367+(j%2)*21,.73);
 }else if(i===8)house(330,419,1.67,on,u);
 else if(i!==5){
   if(i===12&&on)fill(0,0,960,540,'rgba(13,20,49,'+u*.75+')');
   if(night>0){
    fill(0,0,960,540,'rgba(12,24,58,'+night*.9+')');c.globalAlpha=night;
    for(let j=0;j<130;j++)disk(rand(j*2)*960,rand(j+121)*155,rand(3*j+31)*1.7,'#fff6c9');c.globalAlpha=1
   }
   if(i===15){
     c.save();c.translate(506,425);c.scale(1.82,1.82);lookout(0,0,true);c.restore()
   }else lookout(towerX,347,i!==12||on);
   if(i===9){
    for(let j=0;j<12;j++){
     c.save();c.translate(280+24*j,422-4*j);
     if(on&&j>=6&&j<=9)c.rotate(1.3);
     fill(-4,-49,8,49,'#372d3a');fill(-4,-39,27,6,'#563a3a');c.restore()
    }
    if(on){
      supply(428,404,39);
      for(let j=0;j<15;j++){const f=(t*.33+j/15)%1;c.globalAlpha=.8-f*.73;disk(447-146*f,358-f*235,9+45*f*u,'#403847')}c.globalAlpha=1;
      for(let j of [0,25])path([[535+j,540],[498+j,483],[447+j,402]],'#191421',7)
    }
   }
   if(i===14)for(let j=0;j<7;j++)spruce(towerX-81+j*27+(on?(j<3?-1:1)*(76+115*u):0),368,265+rand(j+77)*63,'#161e32');
   if(i===15&&on){
     c.save();c.translate(331,428);c.scale(.91+1.85*u,.91+1.85*u);
     path([[-4,0],[-50,11],[3,3]],'#211a3288');disk(0,-35,5,'#ffd698');fill(-6,-31,12,18,'#fa661e');fill(-9,-28,6,12,'#262945');fill(-4,-40,8,4,ink);fill(1,-38,6,2,ink);path([[3,-28],[8,-20],[11,-22]],'#ffd972',3);fill(-5,-14,4,14,ink);fill(2,-14,4,14,ink);c.restore()
   }
   if(i===16&&on)for(let j=0;j<2+floor(u*19);j++)supply(643+rand(j)*139,358+rand(j+22)*75,16+rand(j+49)*29)
 }
 if(!moving&&i!==2)for(let j=0;j<12;j++){
   let x=j%2?966-rand(j)*65:rand(j)*72-22;
   spruce(x,497+rand(j+5)*120,150+rand(j+15)*260,'#11172a')
 }
 const g=c.createRadialGradient(480,257,176,480,257,540);g.addColorStop(0,'#0e162b00');g.addColorStop(1,'#0c12264a');fill(0,0,960,540,g)
}
const ink='#13172a';
Atlas.practice(15,data.map((r,j)=>[...r,![0,1,9,13].includes(j),j<2?'A streaming model. Early loading uses more memory to reduce visible pop-in.':'']),pass)
})();
