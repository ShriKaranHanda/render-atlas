// Applied scenes keep the subject and lighting matched across both sides.
// Explanations can then isolate the same technique on a swatch, map or cutaway.
;(()=>{
const {sphere,relief,panels,drawGeometry,atmosphere,water,leaves,drawFoliage,pine,house,leaf,canvas,glow,grad,rect,oval,path,shadow,stops,hash,sat,rock,noise,mix}=Atlas.surfaceTools
const {sin,cos,PI,floor,abs,max,min,hypot,round}=Math,tau=2*PI
const warm='#ffd491',sea='#b9e5da',night='#102430'
const work='This shows an example under a limited work budget. Camera cadence or scene density illustrates a possible result. Actual speed depends on your device and scene.'
const cache=new Map()
function register(group,examples,draw){
  let rows=examples.map(([what,a,b,control,note],i)=>{
    const original=Atlas.groups[group].rows[i]
    let moving=group===5?[3,4,5,7,18,19,20,22,25].includes(i):group===6?[6,7,8,9,10,11,15,16,17,18,19].includes(i):
      group===7?![3,8,10].includes(i):group===8?[0,1,2,4,9].includes(i):false
    return [what,a||original[2],b||original[3],control||original[4],!moving,note]
  })
  Atlas.practice(group,rows,(c,i,b,t,u)=>{
    if(!rows[i][4])return draw(c,i,b,t,u)
    // Keep two comparisons in memory, including when both panels show enabled effects.
    const key=group+'-'+i+'-'+Number(b)+'-'+u
    if(!cache.has(key)){
      if(cache.size>=5)cache.delete(cache.keys().next().value)
      const temp=canvas(960,540);draw(temp,i,b,0,u);cache.set(key,temp.canvas)
    }
    c.drawImage(cache.get(key),0,0)
  })
}
register(4,[
  ['The same ornament can look like plastic or polished enamel. Watch how a large window and a narrow light show up in the finish.','Fixed highlight','Room reflections'],
  ['On plastic the window stays white. On copper the reflection picks up the color of the metal.'],
  ['Change the paint color. The same window reflection and shadow stay in place as the surface underneath changes.','Neutral paint','Tinted paint'],
  ['The stamped pattern catches light even though the round outline stays smooth. It works best when you see the object from a distance.'],
  ['Zoom in on the lit side. A little grain makes the broad pattern look less like smooth molded plastic.'],
  ['Follow the large reflection. It goes from sharp to hazy across the patches, like fingerprints on polished enamel.'],
  ['Both finishes have a printed pattern. On the right the same pattern appears raised because its slopes catch light.','Printed','Embossed'],
  ['Look down the patterned tile at an angle. Its raised spots cover parts of the darker grooves, while the outside edge stays straight.'],
  ['Look at the back edge of the tile. Flat paint can suggest depth, but the raised surface actually breaks the outline.'],
  ['Larger facets turn the waves into kinks. More subdivisions make those crests rounder.'],
  ['Fine ridges interrupt the crest even when seen edge-on. This is where extra surface geometry pays off.'],
  ['Near the edge of the ornament, the checks stretch into broad patches. Wrapping from several directions keeps their size more consistent.'],
  ['Blue paint covers the brass in patches. The exposed areas still reflect the room like metal.'],
  ['A soft transition makes the blue finish fade into the brass instead of ending at a sharp paint line.'],
  ['Turn up the paint weight to grow the blue patch from the center. It fades gradually into the surrounding brass.','Plain brass','Painted weights'],
  ['The blue finish pools in recesses first. Compare the raised brass ridges with the uniform crossfade.'],
  ['A second, crisp glint sits on top of a softer reflection, like lacquer over satin paint.'],
  ['The small glare stretches into a long streak like the one on a brushed metal watch.'],
  ['Look at the grazing edge. The soft, bright band gives the burgundy finish the appearance of velvet.'],
  ['A rainbow wraps around the curved shell like a soap bubble. Change the film thickness to move the bands.'],
  ['The shaded side warms up and the transition out of shadow softens, giving the ornament a waxy appearance.'],
  ['The sharp dark band softens across the lit surface. A very wide blur can wash away small details.'],
  ['The shell glows from within when backlit. You still cannot see a clear image through it.'],
  ['A back-facing leaf vanishes in the first plant. Drawing both sides restores the missing half of the sprig.'],
  ['Follow the orange stripes. They bend inside the glass, unlike the view behind an opaque ornament.'],
  ['Increase roughness. Accounting for light bouncing between tiny facets keeps rough copper from going too dark.'],
  ['The hot center and broad tail of the highlight make the ornament look glossy. More roughness spreads the glare.','Matte','Glossy'],
  ['Up close, fine speckles break up the broad stone patches. The outside shape stays the same.'],
  ['A shared sheet can give a whole row of packages different labels. Look at the colored seams. Padding each image keeps its neighbors from bleeding in.','Tight packing','Padded atlas','Filter reach'],
  ['Repeating one metal strip along several panels adds rivets and polished edges without painting every panel individually.'],
  ['Watch where the grain crosses from one copy to the next. Matching the edges hides the join.'],
  ['The pebble rows give away the repeated stamp. Moving and turning each copy makes the ground look less regular.'],
  ['Look for the same dark knot in every square. Varying the samples hides the repeating grid.'],
  ['A white emblem gives a plain metal door an identity while leaving its paint and bolts visible.'],
  ['One hazard stripe crosses both door panels. It darkens on the shaded side along with the paint.'],
  ['Follow the hazard stripe around the folded corner. It bends with the door and keeps its width.'],
  ['Scuffs along the rim expose bright metal underneath the blue paint. The broad face stays intact.'],
  ['The copper turns blue-green in patches. Watch how the shiny highlights fade where the patina spreads.'],
  ['Dirt catches in the grooves first. At low amounts it makes the pattern easier to read.'],
  ['Brass shows through on the raised tips first. This creates convincing wear without painting every crest by hand.','Intact paint','Worn crests'],
  ['Dark, smooth pools interrupt the rough stone. The bright reflections stand out against the darker wet surface.'],
  ['Snow catches on top first and leaves the steep sides exposed. Raise the depth to bury more of the stone.'],
  ['The irregular green patches soften the stone and make it look like it has stood outside for years.'],
  ['The plain stone gains marble veins. Changing the scale produces thinner or broader patterns without swapping images.']
],product)
function gallery(c){
  rect(c,0,0,960,540,glow(c,337,164,675,'#738591','#345369','#152c3e','#091626'))
  for(let x=0;x<980;x+=104){
    rect(c,x,0,2,384,'#070f1a44');rect(c,x+2,0,1,384,'#effffc31')
  }
  for(const x of [122,838]){
    oval(c,x,193,105,115,glow(c,x,193,105,'#ffe4b95c','#ffcd8e00'))
    rect(c,x-4,85,8,219,'#f9c989');rect(c,x-2,85,4,219,'#fff5d7')
    oval(c,x,369,122,118,glow(c,x,369,122,'#ffc7602b','#fffab800'))
  }
  rect(c,0,368,960,172,grad(c,368,172,'#3a4f5c','#1a2b39','#0d1826'))
  for(let x=0;x<976;x+=88)path(c,'#080c123a',[x,368,480+(x-480)*1.84,540],1.3)
  for(let y of [385,417,490])rect(c,0,y,960,1,'#8eb5bd25')
}
function packing(c,b,u){
  // A miniature sprite atlas. Sample each tile edge with or without a safe margin.
  const w=72,p=b?10:0,s=w+p*2
  const sheet=canvas(s*4,s),palette=['#db6d54','#49c49c','#efbf6e','#6678df']
  for(let j=0;j<4;j++){
    let x=j*s
    rect(sheet,x,0,s,s,palette[j])
    rect(sheet,x+p+9,p+9,w-18,w-18,'#fffae014')
    for(let k=0;k<j+1;k++)oval(sheet,x+s/2+(k-j*.5)*11,s/2,4,16,'#fffbea')
    path(sheet,'#fdf2cdbb',[x+p+13,s*.75,x+s-p-13,s*.75],2)
  }
  for(let row=0;row<2;row++){
    const y=116+row*159
    shadow(c,482,y+147,424,26)
    for(let j=0;j<6;j++){
      const x=81+134*j,id=(j+row)%4,inset=.5+u*9
      rect(c,x,y,125,146,grad(c,y,146,'#f3ebd3','#bdaf99'))
      path(c,'#786452',[x+125,y,x+131,y-7,x+131,y+139,x+125,y+146])
      path(c,'#f2e4d4',[x,y,x+6,y-7,x+131,y-7,x+125,y])
      c.drawImage(sheet.canvas,id*s+p-inset,p,w+2*inset,w,x+9,y+10,107,106)
      for(let k=0;k<27;k++)rect(c,x+17+k*2,y+122,1,5+hash(k)*11,'#0d2132')
      rect(c,x+82,y+125,24,4,'#65594f')
    }
  }
}
function product(c,i,b,t,u){
  gallery(c)
  if(i===23)return sprig(c,i,b,t,u)
  if(i===28)return packing(c,b,u)
  if(i>=7&&i<=10){
    shadow(c,485,473,446,48)
    path(c,'#152b37',[51,440,909,440,909,470,51,470])
    path(c,'#426477',[51,440,211,147,749,147,909,440])
    rect(c,55,445,850,3,'#fcd58f')
    relief(c,i,b,u,true);return
  }
  if(i>=29&&i<=35){
    shadow(c,480,459,424,50)
    if(i===29){
      for(let j=0;j<3;j++){
        const x=103+252*j
        rect(c,x,96,249,346,grad(c,96,346,'#7595a2','#304d60','#112638'))
        rect(c,x+21,125,203,285,'#132735')
        rect(c,x+25,129,196,276,grad(c,129,276,'#527486','#223e52'))
        for(let k=0;k<6;k++)rect(c,x+40,166+k*16,166,8,'#081a28')
        if(b)for(let y of [99,288,435-36*u]){
          let h=6+36*u
          rect(c,x+1,y,246,h,grad(c,y,h,'#976546','#ffe8b5','#9e6438','#b57248','#ffcf91','#65442d'))
          for(let k=0;k<6;k++)oval(c,x+20+k*41,y+h*.5,2,2,'#482717')
        }
      }
    }else{
      if(i<=32){
        rect(c,139,81,682,378,grad(c,80,490,'#b09c81','#482e1a','#ffd697'))
        rect(c,145,87,670,366,'#382e27')
      }else{
        rect(c,155,88,650,366,grad(c,88,366,'#485e67','#304151','#173041'))
        rect(c,149,422,662,31,'#1a2934')
        for(const x of [154,767])rect(c,x,413,38,55,'#131e25')
        for(let j=0;j<19;j++)rect(c,170+j*33,425,28,7,'#081522')
      }
      panels(c,i,b,u,true)
      if(i<=32)rect(c,156,98,648,344,grad(c,98,344,'#fffbe028','#ffe4cc00','#120b054d'))
    }
    return
  }
  // Metal display stand with a pivot on each side of the ornament.
  shadow(c,480,485,324,36)
  rect(c,350,461,260,24,grad(c,461,24,'#ecc88c','#946234','#472816'))
  oval(c,480,485,130,9,'#674322');oval(c,480,461,130,12,'#ffc78b')
  for(let j=0;j<3;j++){
    c.beginPath();c.arc(480,258,211+j*3,-.12,PI+.12)
    c.strokeStyle=['#7e4d2b','#e5a66c','#ffe1a0'][j];c.lineWidth=4;c.stroke()
  }
  for(let x of [249,664]){
    rect(c,x,237,47,41,grad(c,237,41,'#87512e','#ffe2a1','#a86b43','#492715'))
    rect(c,x+9,234,5,47,'#68422d')
  }
  sphere(c,i,b,u,true)
}
register(5,[
  ['As the vase moves away, fewer facets can preserve its overall shape. Watch the lip for a small jump at each switch.'],
  ['Distant windows merge into a simpler silhouette. This can save work across a whole skyline but becomes obvious if the swap happens too close.'],
  ['The nearer ridge keeps the sharp crags that disappear from the simpler version. Look at the outline against the sky.','Coarse terrain','Local detail','Viewpoint'],
  ['Watch the trees as the camera pans. Skipping hidden clusters can keep movement smoother when most of a detailed scene lies outside the frame.','All clusters','Visible clusters','Scene load',work],
  ['The two forests contain the same trees. When the CPU is busy choosing objects, handing that job to the GPU can make a pan smoother.','CPU selects','GPU selects','CPU load',work],
  ['The fountain pulses. Reading particle counts straight from GPU memory can avoid a pause while the CPU waits to hear how many droplets to draw.','CPU waits','GPU count','Wait cost',work],
  ['A hillside can support a denser forest on the same draw budget. Look how many trees fit before the road bends.','Separate draws','Shared mesh','Density',work],
  ['As you turn, large stands of trees pass out of sight together. Skipping work for an entire stand can help keep the turn smooth.','Test each tree','Test each stand','Forest density',work],
  ['Rotate the camera. With a fixed photo, the small tree stays on the same side of the big one even when the background moves.','3D arrangement','One photo','View angle'],
  ['The small tree should move behind the taller tree as you turn. Changing pictures by angle restores much of that movement.'],
  ['Seen from the side, a fixed tree card nearly vanishes. A camera-facing one keeps its full outline.'],
  ['Watch the shoulder and rim of the vase. A lighter mesh can be much cheaper to draw, but strong reduction makes the curve angular.'],
  ['The thin highlight at the corner makes the block look solid and catches your eye even at a distance.'],
  ['The broad face stays flatter and the shiny bevel reads more clearly when the narrow edge has less influence.'],
  ['The vertical strips blend into a continuous surface. The number of corners along the rim stays the same.'],
  ['Extra ridges show up along the sides of the vase. Surface paint alone cannot make that edge change shape.'],
  ['A plain skyline takes on new shapes as vents, tanks and antennas are reused on different roofs.','Bare roofs','Reused parts','Detail'],
  ['Identical window bays turn a single room into a much larger building. Repetition is the tradeoff.'],
  ['Objects beyond the left and right edges should never change the picture. Skipping them can smooth out a fast camera turn.','Whole forest','View only','Scene load',work],
  ['The wall already hides the trees. Avoiding work behind it can keep the pan smooth without changing what you see.','Draw behind wall','Skip hidden trees','Wall width',work],
  ['The towers hide many trees at once. Testing larger covered areas can save time and make a pan smoother.','Fine tests','Grouped tests','Hidden trees',work],
  ['The hillside thins out when distant trees disappear. Move the cutoff closer to see how much scenery you lose.','All distances','Distance limit','Cutoff distance'],
  ['The camera crosses into a new region. Preparing the next stand of trees early prevents it from appearing all at once.','Load on arrival','Load ahead','Travel speed'],
  ['A small image budget leaves the stone lettering blurry. Spending it on just the part in view keeps the nearby wall readable.','Low-res wall','Visible detail','View position',work],
  ['The road takes on the colors and rough edge of the ground beneath it. A cached terrain layer lets the road and ground share the same surface information.','Separate road','Ground blend','Blend width','The blend illustrates one use of a shared terrain texture. Caching alone need not change the final image.'],
  ['Watch the distant squares as the floor moves. Blending their colors together reduces shimmer far away.'],
  ['Bring the sign closer. Loading a sharper image makes the small lettering readable again.','Low resolution','Higher detail','Distance']
],build)
function ridge(c,x,y,h,col,a=.2){
  const p=[x-220,540]
  for(let j=-220;j<=220;j+=4){
    let r=rock((j+x)*.025,15+y),v=sat(1-abs(j)/235)
    p.push(x+j,y-h*v*(1-a*.85+a*r*1.7))
  }
  path(c,col,[...p,x+220,540])
}
function sunset(c,x=646){
  rect(c,0,0,960,540,grad(c,0,380,'#214663','#82aeba','#ffcca1','#fb9268'))
  oval(c,x,143,236,236,glow(c,x,143,236,'#ffdda6a8','#ffdd9f00'))
  oval(c,x,143,42,42,'#fff2be')
  for(let j=0;j<10;j++)ridge(c,164*j-125,326,80+110*hash(j),j<5?'#667f91':'#486077')
}
function town(c,i,b,u){
  sunset(c)
  for(let j=-1;j<25;j++){
    let h=51+hash(j+82)*113
    rect(c,j*44,391-h,49,h,'#263e4e')
  }
  rect(c,0,389,960,151,grad(c,389,151,'#33475a','#091825'))
  const sc=i===1?1.35-.88*u:1,proxy=i===1&&b&&u>.25
  let n=i===17?b?floor(4+u*6):1:8
  c.save();c.translate(480,407);c.scale(sc,sc)
  for(let j=0;j<n;j++){
    let h=i===17?204:118+floor(hash(j+9)*143),x=72*(j-n/2)
    if(proxy){
      rect(c,x,-h,72,h,grad(c,-h,h,'#7695a3','#394c62'))
      for(let k=-h+14;k<-11;k+=22)rect(c,x+4,k,66,9,'#172a3b92')
    }else house(c,x,0,72,h,true)
    if(i===16&&b){
      if(j%3===0||u>.63){rect(c,x+49,-h-53,3,47,night);oval(c,x+51,-h-53,4,4,'#ff6f42')}
      if(j%3!==0||u>.4)house(c,x+4,-h-3,22,j%2?36:20,false)
      if(u>.22)for(let k=0;k<3;k++)rect(c,x+7,-h+5+k*4,49,2,night)
    }
  }
  c.restore()
  rect(c,0,398,960,9,'#243944')
  for(let j=0;j<108;j++)rect(c,hash(j)*978,414+hash(j+521)*127,12+hash(j+8)*72,2,'#afd0cf27')
  for(let j=0;j<50;j++)rect(c,670+hash(j)*75,418+hash(j+672)*122,22,2,'#ffcf854d')
}
function letterpress(c,i,b,u){
  const scale=i===26?1.17-.66*u:1,detail=b&&(i!==26||u<.8)
  const temp=canvas(detail?960:176,detail?540:99)
  temp.scale(temp.canvas.width/960,temp.canvas.height/540)
  for(let j=0;j<9;j++)for(let k=-1;k<11;k++){
    const x=k*96-(j%2)*48,y=j*60,d=floor(46+hash(j*11+k+20)*12)
    rect(temp,x,y,94,57,'hsl(17 37% '+d+'%)');rect(temp,x,y,94,2,'#ffd4b06e');rect(temp,x,y+55,94,3,'#462315')
    for(let n=0;n<30;n++)rect(temp,x+hash(14+n*k+j)*88,y+hash(7+j*4+n)*55,5,1,'#42131144')
  }
  rect(temp,133,103,690,329,'#19313d')
  temp.strokeStyle=warm;temp.lineWidth=4;temp.strokeRect(147,117,662,301)
  temp.fillStyle=warm;temp.textAlign='center'
  for(let [text,size,y] of [['N O R T H   S H O R E',27,180],['ARCADE',118,305],['TICKETS   •   OPEN DAILY',24,376]]){
    temp.font='bold '+size+'px Georgia,serif';temp.fillText(text,480,y)
  }
  sunset(c)
  const x=i===23?(u-.5)*192:0
  rect(c,0,326,960,214,grad(c,326,214,'#4e4b4e','#19252f'))
  shadow(c,480,270+220*scale,470*scale,51*scale)
  c.save();c.translate(480+x,270);c.scale(scale,scale)
  c.fillStyle='#774f44';c.fillRect(-482,-226,964,452)
  c.drawImage(temp.canvas,-480,-223,960,446)
  rect(c,-482,-235,964,12,'#17232f')
  c.restore()
}
function fountain(c,b,t,u){
  t=b?t:floor(t*(18-14*u))/(18-14*u)
  sunset(c)
  for(let j=0;j<27;j++)pine(c,hash(j+2)*960,351,86+176*hash(j+4),true)
  rect(c,0,334,960,206,grad(c,334,206,'#304d5c','#071d26'))
  oval(c,480,404,346,57,'#172633')
  oval(c,480,383,347,58,'#719aa5')
  oval(c,480,383,327,49,'#175464')
  for(let k=-4;k<=4;k++){
    for(let j=0;j<98;j++){
      let p=(t*.8+j/98)%1,v=(.5+.48*abs(sin(t*2.1)))*(1-abs(k)*.155)
      let x=480+k*74*p+(hash(j+17)-.5)*28*p,y=384-(314-16*hash(j))*4*p*(1-p)*v+26*sin(k)*p
      oval(c,x,y,1.5+hash(j)*3,3+hash(k+j+74)*3,(j+k)%3?'#9cdcea9c':'#fff6cda3')
    }
  }
}
function hill(c,i,b,t,u){
  const density=i===7?1+u:1
  // Equal images at equal times. Quantization is a disclosed missed-frame example.
  const cadence=round(13-u*10)
  const timed=[3,4,7,18,19,20].includes(i),time=timed&&!b?floor(t*cadence)/cadence:t
  const speed=i===22?.3+1.1*u:1
  const drift=timed||i===22?sin(time*PI/3*speed)*316:0
  sunset(c,655-drift*.12)
  rect(c,0,266,960,274,grad(c,266,274,'#a0b888','#718d5f','#27483c'))
  if(i===2){
    const points=[-10,421]
    for(let x=-10;x<990;){
      let v=x+u*340
      points.push(x,305-76*sin(v*.007)-129*rock(v*.009,8)-29*noise(v*.066,14))
      x+=b&&abs(x-480)<342?2:35
    }
    path(c,grad(c,86,351,'#ffcf99','#9c685a','#3e4f4e'),[...points,986,460])
    for(let j=0;j<65;j++)pine(c,hash(j+1)*971,425+hash(j+2)*68,42+hash(j)*114,true)
    return
  }
  if(i===24){
    let buf=canvas(480,137),im=buf.createImageData(480,137)
    for(let y=0,k=0;y<137;y++)for(let x=0;x<480;x++,k+=4){
      let z=y/137,r=rock(x/20,y/11),dx=abs(x-240-41*sin(z*6)),w=12+z*92
      let f=b?sat(.5+(w-dx)/(5+127*u)+1.6*(r-.5)): +(dx<w)
      im.data.set([66+45*r+f*113,94+62*r+f*21,43+74*r+f*28,255],k)
    }
    buf.putImageData(im,0,0);c.drawImage(buf.canvas,0,266,960,274)
    for(let j=0;j<25;j++)pine(c,(j%2?854:93)+hash(j)*87,280+hash(111+j)*250,127+hash(j+8)*177,true)
    return
  }
  if(i>=8&&i<=10){
    for(let j=0;j<18;j++)pine(c,((j*99+u*310)%1080)-60,279,42+hash(j)*73,true)
    let a=i===8?b?0:u:i===9?b?round(u*6)/6:0:0
    let width=i===10&&!b?max(.02,cos(u*PI/2)):1
    shadow(c,480,450,257*width,36)
    c.save();c.translate(480,449);c.scale(width,1)
    if(a<.5)pine(c,120*cos(a*PI),-15,196)
    pine(c,0,0,364)
    if(a>=.5)pine(c,120*cos(a*PI),12,196)
    c.restore();return
  }
  for(let j=0;j<10;j++){
    const z=j/10,y=276+z*z*250,h=39+z*z*235
    const count=i===6?(b?6+round(31*u):5):round((26-z*15)*density)
    for(let k=0;k<count;k++){
      const id=k*514+j+4
      let X=hash(id)*1810-432,x=X+drift*(.42+z*.65),Y=y+hash(id+21)*30
      if(i===21&&b&&z<.73*(1-u))continue
      if(i===22&&!b&&abs(X-480)>560&&abs(drift)<251)continue
      if(x< -155||x>1120)continue
      shadow(c,x,Y,h*.51,h*.07);pine(c,x,Y,h*(.6+.72*hash(id+33)),j<3)
    }
  }
  if(i===19||i===20){
    let x=180+drift*.68
    if(i===19){
      let w=143+415*u
      house(c,x,446,w,288,false)
      rect(c,x,164,w,17,'#3e5a67');rect(c,x,423,w,24,'#253a46')
      for(let k=x+19;k<x+w;k+=38)rect(c,k,181,7,242,'#3244525c')
    }else for(let j=0;j<5;j++)house(c,x+j*122,448,124,169+hash(j+77)*144,true)
  }
}
function build(c,i,b,t,u){
  if([0,11,12,13,14,15].includes(i)){gallery(c);drawGeometry(c,i,b,t,u,true);return}
  if([1,16,17].includes(i))return town(c,i,b,u)
  if(i===5)return fountain(c,b,t,u)
  if(i===23||i===26)return letterpress(c,i,b,u)
  if(i===25){gallery(c);drawGeometry(c,i,b,t,u,true);return}
  hill(c,i,b,t,u)
}
register(6,[
  ['Lower the sun. The mountains keep their shape, but the sky shifts from cool blue overhead to peach along the horizon.'],
  ['Air turns the empty dark sky above the ridges blue, even away from the sun.'],
  ['The sun spreads into a pale halo. More haze makes it harder to see the bright disk clearly.'],
  ['Notice how the far peaks lose contrast first. Even overlapping ridges are easier to separate by distance.'],
  ['Raise the mist. Valley floors disappear before the peaks or the nearby lookout.'],
  ['The same fog can obscure the valley floor while leaving the peaks readable. Adjust how quickly it thins with height.'],
  ['The mountain pass gains glowing pockets of mist. Follow the warm patches as they drift between ridges.'],
  ['Make the cells larger. The shafts of light start to break into blocks, especially against the darker slopes.','Fine mist','Coarse lighting','Cell size'],
  ['Bands of light appear through gaps in the cloud cover. The brighter streaks give the mist depth.'],
  ['At dusk the hills gain long amber beams that appear to fan out from the setting sun.'],
  ['Bright tops and shaded undersides turn the flat silhouettes into thick clouds.'],
  ['The sunlit hillside darkens in patches as clouds cross it. Watch the shade sweep past the lookout.'],
  ['Turn the camera. A flat backdrop pins the sun to the screen. A wrapped sky lets it follow the distant landscape.','Screen backdrop','Wrapped sky','Heading'],
  ['Faint points between the bright stars make a clear night feel deeper. Raise the density slowly.'],
  ['The moon reveals the ridge directly under it. The landscape stays dark elsewhere.'],
  ['Build up a storm. The light cools, distant peaks fade, and rain sweeps into the valley.'],
  ['The same mountain pass feels colder as slanted rain streaks give way to slowly falling flakes.'],
  ['Clouds and airborne seeds move with the swaying grass. Their shared direction makes a gust easy to read.'],
  ['Amber haze washes out the distant hills and leaves tiny flecks drifting in the foreground.'],
  ['The image appears to flicker above the hot ridges while the lookout stays steady.']
],valley)
function valley(c,i,b,t,u){
  const slide=i===12?520*(u-.5):0
  atmosphere(c,i,b,t,u,true)
  if(i===12)for(let j=0;j<12;j++){
    let x=(j*189+slide*.99)%1490-247
    ridge(c,x,348,44+hash(j)*83,'#385769')
  }
  let x=226+slide*.41,y=358,col=i===14||i===13?'#061325':'#0c2130'
  path(c,col,[-5,540,-5,347,x-70,y-21,x+94,y+5,x+257,547])
  for(let j=0;j<18;j++)pine(c,hash(j+128)*136-33,421+hash(j+371)*100,49+hash(j+71)*119,true)
  for(let s of [-1,1]){
    path(c,col,[x+28*s,y-107,x+52*s,y+13],7)
    path(c,col,[x+28*s,y-97,x-47*s,y+6],4)
  }
  rect(c,x-61,y-105,122,7,col)
  rect(c,x-43,y-146,86,44,col)
  path(c,col,[x-54,y-146,x,y-168,x+54,y-146])
  for(let k=0;k<5;k++)rect(c,x-37+15*k,y-138,12,22,k%3?'#ffca7e':'#cd824d')
  rect(c,x+23,y-187,2,36,col);oval(c,x+24,y-188,2,2,'#ffa468')
  if(i===15&&b)rect(c,0,0,960,540,'rgba(51,78,98,'+.19*u+')')
}
register(7,[
  ['Follow the sunlight across the ocean. Intersecting swells break a regular stripe into dozens of moving glints.'],
  ['Compare the crests nearest the camera. The rounded swell sharpens at the top and broadens in the trough.'],
  ['The pool floor looks still until bright, moving threads of sunlight sweep across its tiles.'],
  ['The farther posts dissolve into blue-green water. The closest post stays recognizable much longer.'],
  ['Look where each post enters the water. The submerged part appears to shift sideways and wiggles with each wave.'],
  ['White streaks appear on the steepest swells. More foam gives the same waves a rougher, windier feel.'],
  ['Waves run up the sand and recede. White foam makes the moving edge easy to follow.'],
  ['The current curls into an eddy instead of moving in straight lines. Follow the bright streaks near the middle.'],
  ['A pale strip next to the beach suggests shallow water. The darker blue offshore makes the drop in depth visible.'],
  ['The posts gain upside-down images below the surface. A little chop breaks the reflections into moving strips.'],
  ['Wet slabs darken and catch the light in streaks. Look near the right side of the path.'],
  ['Expanding rings overlap and fade. Their changing size makes each disturbance easy to locate.']
],shore)
function shore(c,i,b,t,u){
  water(c,i,b,t,u,true)
  if(i===0||i===1||i===5){
    for(let j=0;j<6;j++){
      const x=70*j-46,h=11+42*hash(j+3)
      path(c,'#4a6874',[x-54,196,x,196-h,x+109,196])
    }
    for(let j=0;j<23;j++){
      const x=hash(j+116)*208,h=9+hash(j)*43
      rect(c,x,165-h,13,h+16,'#3e5766')
    }
    for(const [x,y,k] of [[349,228,.83],[784,213,.42]]){
      c.save();c.translate(x,y+1.6*sin(t*3+x));c.scale(k,k)
      c.rotate(.035*cos(t*2))
      path(c,'#223444',[-35,-12,32,-12,25,0,-27,0])
      rect(c,-2,-92,3,84,night)
      path(c,'#ffe7b7',[-5,-85,-5,-17,-43,-17])
      path(c,'#d9764d',[5,-74,5,-17,31,-17])
      rect(c,-48,3,83,1,'#e7fdffd2');c.restore()
    }
  }
  if([3,4,9].includes(i)){
    if(i!==3){
      for(let j=0;j<6;j++){
        c.beginPath();c.moveTo(121+115*j,89+j*13)
        c.quadraticCurveTo(173+115*j,157+13*j,236+115*j,102+j*13)
        c.lineWidth=5;c.strokeStyle='#49372c';c.stroke()
      }
    }else for(let j=0;j<80;j++){
      let x=hash(j+44)*960,y=hash(j+28)*540,s=1+hash(j)*4
      oval(c,x,y,s,s,'#b3faff62')
    }
  }
  if(i===6||i===8){
    for(let j=0;j<78;j++){
      let x=hash(2+j)*293,y=hash(99+j)*86+456
      oval(c,x,y,2+7*hash(j),2,'#b0774f83',hash(j)*2-1)
    }
    for(let [x,y,k] of [[671,461,.66],[806,442,.79]]){
      c.save();c.translate(x,y);c.scale(k,k)
      oval(c,28,12,57,57,'#7c4e2c66')
      for(let j=0;j<12;j++){
        c.beginPath();c.moveTo(0,0);c.arc(0,0,58,j*PI/6,(j+1)*PI/6)
        c.fillStyle=j%2?'#fff0c6':'#d6664f';c.fill()
      }
      oval(c,0,0,7,7,'#663e36');c.restore()
    }
  }
  if(i===2){
    for(let k=0;k<3;k++){
      const x=103+35*k,y=92+27*k
      path(c,'#183d55',[0,y,x,y,x,540],14)
      path(c,'#8ad7d199',[0,y-7,x-7,y-7,x-7,540],10)
    }
  }
  if(i===7||i===11){
    for(let j=0;j<60;j++){
      const x=hash(j)*150+((j%2)*927-70),y=hash(j+43)*540,r=24+26*hash(j+414)
      oval(c,x,y+7,r*1.16,r*.72,'#0819219c')
      oval(c,x,y,r,r*.64,grad(c,y-r*.63,r*1.33,'#8e9e89','#47574c','#242735'),hash(j+5)-.5)
    }
  }
  if(i===10)rect(c,0,0,960,540,grad(c,0,540,'#e9c29a3c','#e9c29a00','#0a0e1b5a'))
}
register(8,[
  ['The stalk bends in a slow gust. The tips travel much farther than the rooted end.'],
  ['A few flexible points can make a patch sway while every stem stays attached to the soil.'],
  ['The stem sways on both sides. Watch the leaves on the right twist separately around their own stems.','One bend','Branch motion'],
  ['A shared grass model fills the bare gaps in the hillside with thousands of blades under a limited draw budget.','Sparse patch','Dense patch','Density',work],
  ['The grass parts around a rolling stone and closes behind it. Without that response, the stone seems to pass straight through.'],
  ['From far away a picture can stand in for branches. Bring the trees close and look for softened edges on the low-resolution copies.','Tree shapes','Small images','Distance'],
  ['The shaded sides of the leaves glow green when sunlight passes through them.'],
  ['Move the light behind the leaf. The veins stand out in silhouette against the brighter green tissue.'],
  ['Watch the edges against the bright sky. Partial coverage softens small steps along the leaf.','Hard edge','Softer edge','Pixel size'],
  ['When the tree crosses the swap distance, its outline changes suddenly. A short speckled fade makes the switch less obvious.','Hard switch','Dither fade','Camera distance'],
  ['Machines can arrange trees in lines. Uneven spacing and varied height turn the plantation into a more natural woodland.'],
  ['Raise the tree line. Shrubs give way to trees farther up the hillside as the growing conditions change.'],
  ['The open spaces around the trunks fill in with low grass and flowers.'],
  ['Piles of small stones gather around larger rocks and break up the empty ground.'],
  ['A hard stripe between dirt and grass turns into an uneven, mottled trail edge.'],
  ['A bare slope gains several materials. Change the coverage to bring out patches of exposed rock.']
],grove)
function skyBackdrop(c){
  rect(c,0,0,960,540,grad(c,0,540,'#346d88','#dfdec8','#375c4e'))
  oval(c,580,154,284,284,glow(c,580,154,284,'#fff2ad','#ffee9400'))
  for(let i=0;i<53;i++){
    let r=hash(i+1)*74+26
    oval(c,hash(i+21)*960,hash(i+31)*540,r,r,hash(i)>.6?'#8eaf5d29':'#f9eaa533')
  }
}
function sprig(c,i,b,t,u){
  skyBackdrop(c)
  for(let j=0;j<5;j++){
    let right=j%2,k=right?-1:1
    leaf(c,right?960:0,560-65*j,111,223+j*34,.51*k,false,.2)
  }
  if(i<=2){
    for(let s of [-1,1]){
      c.save();c.translate(s*231,124);c.translate(480,453);c.scale(.82,.82);c.translate(-480,-453)
      drawFoliage(c,i,b,t+s*.1,u,true);c.restore()
    }
    drawFoliage(c,i,b,t,u,true)
    rect(c,0,413,960,127,grad(c,413,127,'#1c342700','#102c20'))
    for(let j=0;j<238;j++){
      let x=960*hash(j),y=470+hash(j+2)*74
      path(c,j%3?'#3a6a46':'#69994a',[x,545,x+19,y-22,x+9,545])
    }
  }else if(i===8){
    const w=round(260-183*u),h=round(w*9/16)
    const temp=canvas(w,h),img=temp.createImageData(w,h)
    for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4){
      const fx=x/w,fy=y/h
      let count=0
      const size=b?4:1
      for(let m=0;m<size;m++)for(let n=0;n<size;n++){
        let X=fx+(m+.5)/(size*w),Y=fy+(n+.5)/(size*h)
        if(abs(X-.48-(.5-Y)*.47)<.127*sat(1-((Y-.5)/.387)**2))count++
      }
      img.data.set([90-57*fy,162-110*fy,66-22*fy,255*count/(size*size)],k)
    }
    temp.putImageData(img,0,0)
    c.imageSmoothingEnabled=false;c.drawImage(temp.canvas,0,0,960,540)
  }else leaves(c,b,u,i,true)
}
function grove(c,i,b,t,u){
  if(i<3||[6,7,8].includes(i))return sprig(c,i,b,t,u)
  if(i===9){
    const dist=sat(u-.2*sin(t*PI/2)),h=462-182*dist
    sunset(c,715)
    rect(c,0,274,960,266,grad(c,274,266,'#95ad75','#526d47','#233930'))
    path(c,'#b69a6b',[0,540,227,368,490,275,547,275,352,385,227,540])
    for(let k=0;k<49;k++){
      const x=hash(k+77)*960
      if(x>324&&x<707)continue
      pine(c,x,315+176*hash(33+k),52+hash(k+100)*142,k%2)
    }
    // Fade between two matched silhouettes only near the distance threshold.
    const sprite=canvas(390,480)
    const fade=b?sat((dist-.34)/.32):+(dist>.5)
    const x=520+38*sin(t*PI/2),y=490-dist*82
    shadow(c,x,y,.39*h,.054*h)
    for(const fine of [false,true]){
      if((!fine&&fade===0)||(fine&&fade===1))continue
      sprite.clearRect(0,0,390,480)
      pine(sprite,195,468,449)
      if(fine)for(let k=0;k<45;k++){
         const z=68+hash(324+k)*298
         pine(sprite,195+(k%2?1:-1)*z*.35,z+67,60+hash(542+k)*61)
      }
      if(fade>0&&fade<1){
         let image=sprite.getImageData(0,0,390,480)
         for(let v=0;v<480;v++)for(let k=0;k<390;k++)
           if((hash((k>>2)+(v>>2)*111)<fade)===fine)image.data[(v*390+k)*4+3]=0
         sprite.putImageData(image,0,0)
      }
      c.drawImage(sprite.canvas,x-h*.42,y-h, .84*h,1.025*h)
    }
    return
  }
  drawFoliage(c,i,b,t,u,true)
  if(i===14||i===15)for(let j=0;j<24;j++){
    let x=hash(19+j)*960,h=22+85*hash(j)
    shadow(c,x,219,h*.73,h*.1);pine(c,x,220,h)
  }
  rect(c,0,0,960,540,grad(c,0,540,'#d4f1fa15','#ffcea500','#061d2154'))
}
})()
