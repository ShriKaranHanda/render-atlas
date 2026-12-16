// The same harbor is used across these lessons so the changing cue is easy to isolate.
// Coordinates are in 960 × 540 scene pixels. Both pictures are driven by the player clock.
;(()=>{
  const art=Atlas.motionArt
  const {sin,cos,PI,abs,round,floor,ceil,min,max,hypot}=Math, tau=PI*2
  const f=x=>x-floor(x), rand=x=>f(sin(83.2*x+24)*9841.31), sat=x=>min(1,max(0,x))
  const ease=x=>sat(x)**2*(3-2*sat(x)), lerp=(a,b,t)=>a+(b-a)*t
  const ink='#102039',ice='#e3f1fc',gold='#ffc277',mint='#a6f4ca',coral='#ff896b'
  let c
  function lesson(category,examples,paint,defaultNote=''){
    const rows=examples.map(([tip,a,b,param,note,still=false],i)=>{
      const item=Atlas.groups[category].rows[i]
      return [tip,a||item[2],b||item[3],param||item[4],still,note||defaultNote]
    })
    Atlas.practice(category,rows,(ctx,i,b,t,u)=>{
      c=ctx;art.bind(c)
      paint(i,b,t,u)
    })
  }
  function rect(x,y,w,h,col,r=0){
    c.fillStyle=col
    if(!r)return c.fillRect(x,y,w,h)
    c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  function oval(x,y,rx,ry,col){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=col;c.fill()
  }
  function path(pts,col,w=0){
    c.beginPath();for(let j=0;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1])
    if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}
  }
  function gradient(x,y,a,b,...colors){
    const lin=c.createLinearGradient(x,y,a,b)
    colors.forEach((v,i)=>lin.addColorStop(i/(colors.length-1),v))
    return lin
  }
  function halo(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
    oval(x,y,r,r,g)
  }
  function transform(x,y,k,fn,a=0){
    c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);fn();c.restore()
  }
  function lantern(x,y,k=1,col=gold){
    transform(x,y,k,()=>{
      halo(0,0,54,col+'63')
      rect(-9,-15,18,30,col,7);rect(-7,-16,14,5,ink,2);rect(-6,11,12,5,ink,2)
      rect(-5,-10,6,17,'#fffddb',3);rect(-1,16,2,9,col)
    })
  }
  function ship(x,y,k){
    transform(x,y,k,()=>{
      const hull='#213449'
      path([-90,-13,87,-16,63,0,-67,0],hull)
      rect(-37,-39,76,26,hull,4);rect(-8,-107,3,70,hull)
      path([-10,-103,-10,-46,-53,-46],'#543647')
      path([-3,-92,42,-49,-3,-49],'#c2564a')
      for(let j=0;j<5;j++)rect(-30+j*14,-32,9,11,gold)
      for(let j=0;j<23;j++)rect(16*rand(j)-8,j*2,rand(j+10)*25,1.5,'#ffd6a489')
    })
  }
  function beacon(x,y){
    transform(x,y,1,()=>{
      path([-74,0,-31,-26,-9,-30,44,-21,80,0],'#26344b')
      path([-24,-17,-12,-126,12,-126,24,-17],gradient(-21,0,21,0,'#e4a882','#84546a','#24344c'))
      for(let n of [0,1]){
        let w=18+n*4
        path([-w,-106+n*47,w,-106+n*47,w+2,-85+n*47,-w-2,-85+n*47],'#753c51')
      }
      rect(-20,-129,40,8,ink);rect(-12,-147,24,18,'#ffefb5')
      path([-19,-147,1,-162,19,-147],ink)
      halo(0,-136,50,'#ffbf6877')
    })
  }
  let scenery
  function paintSky(){
    rect(-720,-45,2400,585,gradient(0,-50,0,360,'#122347','#2a4676','#6b719e','#db8e8a','#ffc083'))
    for(let j=0;j<105;j++)oval(-450+1820*rand(j),232*rand(j+13),rand(j+1)*1.8,1,'#fff4d092')
    for(let j=0;j<50;j++){
      const x=rand(j)*2100-560,y=80+rand(2*j+1)*186
      rect(x,y,50+rand(j*7)*144,rand(j*2)*4,'#ffdaaa2d',3)
      rect(x+19,y-5,34,7,'#f9d8bb25',3)
    }
    halo(707,232,235,'#ffae7ab3');oval(707,232,65,65,'#ffe6ae')
    for(let layer=0;layer<3;layer++){
      const pts=[-700,389]
      for(let j=-40;j<=95;j++){
        const x=j*18,z=layer*6.5
        pts.push(x,275+layer*38+49*sin(x*.008+z)+11*cos(x*.066+z)-16*rand(j+z))
      }
      path([...pts,1680,389],['#865d77','#564965','#303d58'][layer])
    }
    for(let j=-17;j<46;j++){
      const x=j*36,h=18+rand(j+75)*48
      rect(x,375-h,35,h,'#303549')
      path([x-3,377-h,x+16,359-h,x+40,377-h],'#303549')
      for(let k=0;k<3;k++)if(rand(j+k*8)>.43)rect(x+5+9*k,387-h,5,9,'#feac66')
    }
    rect(-700,366,2400,225,gradient(0,366,0,522,'#7a7084','#344662','#0a233b'))
    for(let j=0;j<940;j++){
      const x=rand(j)*2200-625,y=366+rand(j+6)*192
      rect(x,y,4+rand(j+1)*66,1+rand(j+32)*2,abs(x-680)<64+rand(j+56)*85?'#ffc6947b':j%2?'#7ae7ff21':'#131d3645')
    }
    beacon(187,372)
    ship(752,402,.8);ship(270,417,.55);ship(-160,380,.6);ship(1160,392,.7)
    for(let j=-2;j<=2;j++){
      const x=95+j*771
      rect(x,-70,13,540,gradient(x,0,x+13,0,'#11233c','#2a3952','#101f36'))
      rect(x-41,122,95,10,ink)
      path([x+8,174,x+43,130,x-33,130,x,174],ink,6)
      for(let k of [-26,30]){rect(x+k,130,2,46,ink);lantern(x+k,180)}
      let cable=[]
      for(let n=0;n<=100;n++){
        const s=n/100,v=x+771*s,h=10+70*sin(s*PI)
        cable.push(v,h)
        if(n%7===0)lantern(v,h+13,.47,n%3===0?mint:gold)
      }
      path(cable,ink,3)
    }
  }
  function bay(t,pan=0){
    if(!scenery){
      const prev=c;scenery=document.createElement('canvas')
      scenery.width=2352;scenery.height=620
      c=scenery.getContext('2d');c.translate(696,40);paintSky();c=prev
    }
    const shift=round(pan*.32)
    c.drawImage(scenery,-696+shift,-40)
    for(let j=0;j<34;j++){
      const x=f(t*.053+rand(j))*1080-60, y=370+rand(j+9)*120+3*sin(j+tau*t*.5)
      rect(x,y,4+rand(j+19)*24,1.5,j%3?'#ffd59189':'#99fbe38c')
    }
    for(let j=0;j<15;j++){
      const x=150+rand(j)*680+26*cos(j+t*PI/3),y=90+300*rand(j+22)+20*sin(j*8+t*PI/3)
      const v=1+sin(j+t*PI)
      if(v>.8)halo(x,y,v*6,'#ffe98890')
      oval(x,y,v,v,'#fff1a7')
    }
  }
  function pier(x,y,w){
    rect(x,y,w,110,gradient(0,y,0,y+99,'#302338','#110f27'))
    rect(x,y,w,31,gradient(0,y,0,y+31,'#ffc78b','#915463'))
    rect(x,y,w,4,'#ffd7aa')
    for(let j=0;j<w-5;j+=63){
      path([x+j+20,y,x+j+1,y+30],'#613d4f',2)
      rect(x+j+32,y+4,min(w-j-34,20),1.8,'#7344536a')
      if(j<w-59){
        rect(x+j+1,y+32,60,20,gradient(0,y+32,0,y+56,'#613a4b','#392534'),2)
        oval(x+j+31,y+42,3,3,'#bb8572')
      }
      if(j%189===0&&j<w-13){
        rect(x+j,y+54,15,75,'#382939')
        path([x+j+5,y+55,x+j+51,y+101],'#633945',9)
      }
    }
  }
  function crate(x,y,size=50,col='#c78258',pattern=0){
    transform(x,y,size/52,()=>{
      rect(-26,-52,52,52,'#15142a',4);rect(-23,-50,46,46,col,2)
      rect(-18,-46,36,37,'#17173877')
      path([-15,-41,16,-12],col,6)
      if(!pattern)path([-15,-11,16,-41],col,6)
      else if(pattern%2)rect(-10,-34,20,15,col,3)
      else oval(0,-28,10,10,ice)
      rect(-23,-52,46,4,'#ffe6be')
    })
  }
  function bird(x,y,k,t){
    const v=13*sin(t*tau)
    path([x-20*k,y-v*k,x-8*k,y-6*k,x,y,x+10*k,y-7*k,x+21*k,y-v*k],ink,max(1,4*k))
    oval(x,y,7*k,4*k,ink)
  }
  function stage(t){
    bay(t);pier(-20,440,1000)
    crate(108,440,73);crate(171,440,51);crate(112,367,46)
    crate(830,440,68);crate(891,440,76)
  }
  function flyingTarget(x,y,power){
    halo(x,y,60,'#ffbd5a75');oval(x,y,26,26,ink);oval(x,y,22,22,power?mint:gold)
    oval(x,y,14,14,power?'#35756a':'#ae5532');oval(x-5,y-5,5,5,ice)
  }
  function actor(i,on,t,u){
    const p=t%4,a=t*tau
    if(i===19)t=1
    if(i===13||i===14)return art.characters(c,i,on,t,u,()=>stage(t))
    if(i===4||i===11)bay(t)
    else stage(t)
    if(i===15)return art.flag(t,u,on,true)
    if(i===16||i===17){
      if(i===17)return art.hair(i,on,t,u)
      // Keep the strand count fixed while changing how consistently the locks lie.
      oval(480,270,148,171,'#231a2a')
      for(let k=0;k<480;k++){
        const base=(k%16-7.5)*17,z=rand(k+40)-.5,v=sin(t*PI+base*.028)
        const x=base+15*z,y=106+base*base*.0052,dx=on?z*19:228*z
        const sway=(1+v)*21*u
        c.beginPath();c.moveTo(480+x*.42,y)
        c.bezierCurveTo(480+x*1.6+dx,y+67,440+x+dx+55*u,308,480+x*1.22+dx+sway,443+rand(k+93)*42)
        c.strokeStyle=gradient(0,y,0,465,'#271521',k%7?'#803f35':'#d98e5a',k%4?'#521e25':'#cf673e','#321827')
        c.lineWidth=2.7;c.stroke()
      }
      return
    }
    if(i>=18&&i<=21){
      if(i===19){
        // Hold the mouth pose so the slider directly sets the blend.
        art.face(i,on,1,u,true)
      }else art.face(i,on,t,u,true)
      return
    }
    if(i===23){
      const amp=.32+u*.66
      for(let [x,k] of [[340,1],[640,.71]]){
        art.shadow(x,443,111*k)
        transform(x,440-130*k,k,()=>art.robot(0,0,a,k===1||on?amp:0,0))
      }
      return
    }
    let x=480,y=310,lean=0,amp=0,phase=a
    const targets={}
    if(i===0){
      amp=.38+u*.52;lean=amp*20
      if(!on){
        art.shadow(x,443,141)
        transform(x,440,1,()=>art.robot(0,-130,phase,0,0),.08*amp*sin(phase))
        return
      }
    }
    if(i>=1&&i<=3){
      const dx=i===1?63+24*u:i===2?71:125+37*u
      const dy=i===1?238-16*sin(a/2):i===2?257-83*u+23*cos(a/2):235+26*cos(a/2)
      const goal=[x+dx+10*sin(a/2),dy]
      if(i===3&&on)lean=goal[0]-x-87
      targets.hand=on?goal:[x+(i===3?100:68),i===1?278:i===2?264:245]
      targets.foot=[x+43,424];targets.backFoot=[x-28,424]
      flyingTarget(...goal,on)
    }
    if(i===4||i===11){
      const h=26+u*54, dy=i===4?h:h*(.5+.5*sin(a/2)),d=i===4?0:h-dy
      pier(-28,440-d,494);pier(470,440-dy,525)
      targets.backFoot=[432,424-(on?d:0)]
      targets.foot=[534,424-(on?dy:0)]
      if(on)y-=min(d,dy)+8
      art.robot(x,y,phase,amp,lean,targets)
      for(let [left,height] of [[-28,440-d],[470,440-dy]])pier(left,height,496)
      return
    }
    if(i===5||i===7){
      const speed=sat(.08+.84*u+.26*sin(a/2))
      amp=i===5?(on?round(speed*2)*.5:.33):(on?speed:round(speed*2)*.5)
      lean=amp*41
      x=285+390*p/4
      const track=154*(.08+.84*u),wave=40*(1-cos(a/2))
      x+=wave/2
      phase=track*t*.057+wave*.039
    }
    if(i===6){amp=(on?.5-.5*cos(a/2):+(cos(a/2)<0))*(.55+.45*u);lean=amp*34}
    if(i===8){
      const run=p>=1&&p<3,jump=p>=2&&p<3
      x=277+436*sat((p-1)*.5)
      amp=on&&run?.94:0;lean=amp*19
      y-=jump?(60+60*u)*sin(PI*p):0
      crate(615,440,48)
    }
    if(i===9||i===10){
      const travel=i===9?(24+u*32)*9:315+u*220
      x=235+ease(p/2.28)*(on?travel:i===9?0:248)
      amp=(.35+.6*u)*(1-ease((p-1.8)*2.25));lean=amp*27
      if(i===10){
        const solved=on&&p>2.1
        rect(224+travel,414,96,27,'#35475b',5)
        rect(222+travel,408,100,10,solved?mint:coral,4)
        halo(277+travel,409,60,solved?'#91ffc887':'#ff7b6d7e')
        if(solved){targets.foot=[276+travel,392];targets.backFoot=[219+travel,424]}
      }
    }
    if(i===12){amp=.7;if(on)targets.hand=[552+20*sin(a),214-69*u]}
    if(i===22){lean=sin(a/2)*60*u;x+=sin(a/2)*64*u}
    art.shadow(x,444,145)
    const [hx,hy]=art.robot(x,y,phase,amp,lean,targets)
    if(i===22){
      const dx=on?u*81*sin(a/2-1.34):0
      path([hx,hy-29,hx,hy-51,hx+dx,hy-76],ice,5)
      halo(hx+dx,hy-76,33,'#ffc06dce');oval(hx+dx,hy-76,9,9,gold)
    }
  }
  lesson(11,[
    ['Watch the knees and shoulders. B swings its arms and bends each leg while A rocks as one solid piece.','Rigid model','Jointed stride'],
    ['The operator in B keeps a hand on the moving switch. An animator can adjust that hand without posing every arm joint separately.','Fixed joint pose','Guided reach'],
    ['Raise the switch. The fixed hand misses it, but the hand in B follows it up and down.','Missed switch','Hand on switch','Switch height'],
    ['Move the switch farther away. The second robot leans its whole body into the reach and keeps both feet planted.'],
    ['Raise the right platform. A foot sinks through it in A, while B places the sole on top and bends the knee.'],
    ['The fixed walk looks wrong as speed changes. The other walker picks from three strides and leans into the faster one.'],
    ['Watch the arms start and stop swinging. A snaps into the new pose while B eases between poses.'],
    ['Watch the body lean as the robot changes pace. B can use in-between strides instead of jumping straight from a walk to a run.'],
    ['Both cross the crate. Only B switches into a running pose before the jump and returns to idle on arrival.','Idle pose throughout','Switch actions'],
    ['One character runs in place. The other travels down the pier with the same running cycle.'],
    ['Move the floor switch farther away. The old dash stops short, but B changes its stride to land on the switch and turn it green.','Missed switch','Switch activated','Switch distance'],
    ['Watch both boots as the platforms rise and fall. B bends its knees with the moving floor.'],
    ['B can wave while walking. The legs keep moving without a break in stride.'],
    ['After the bump, the first robot tips like a statue. The other one folds at its elbows and knees.'],
    ['After the same push, one character stays down. The other rocks back toward its standing pose.'],
    ['The loose corner of the flag ripples and catches light as the wind picks up. The stiff version stays perfectly flat.'],
    ['Both heads have the same number of hairs. The styled hair falls into locks and leaves a cleaner outline.','Unruly hair','Combed locks','Wind'],
    ['Watch the lower edge of the hair. Thin strands break the smooth outline into individual glowing wisps.'],
    ['A face can seem vacant when the eyes and brows stay still. In B they shift together as the smile forms.'],
    ['Move the slider slowly. The smile can stop anywhere between the neutral and smiling poses.','Neutral','Blended smile','Smile',null,true],
    ['B catches the moving light in the eye. The bright reflection, dark rim and colored fibers make it look rounded and wet.'],
    ['Move the light over the cheek. The shadow turns warm and soft instead of cutting across the face like a dark stripe.'],
    ['The springy antenna lags behind the head at each change of direction, which gives it a sense of weight.'],
    ['One walking motion now drives both the large robot and its smaller companion.','Only large robot','Both walking']
  ],actor,'These are staged examples of character motion. The movements illustrate the outcome of each technique.')
  function water(on,t,u){
    // Foam and drifting leaves make the otherwise invisible water velocity easy to see.
    rect(0,0,960,540,gradient(0,0,960,540,'#203554','#267980','#1b536e','#142c49'))
    function river(x,j){
      const k=x-396,z=j*8+4
      return 270+z+(on?Math.sign(z)*max(0,108-abs(z)*.52)*Math.exp(-k*k/20500)
        +ease((k-89)/115)*max(0,1-abs(z)/234)*u*95*sin(k*.033-PI*t+z*.016):0)
    }
    for(let j=-34;j<34;j++){
      for(let n=0;n<10;n++){
        const id=100+j*31+n,x=f(rand(id)+t*.25)*1090-76
        const len=10+rand(id+5)*54
        const col=rand(id+33)>.49?'#99d8e440':'#07193639'
        path([x-len,river(x-len,j),x-len/2,river(x-len/2,j),x,river(x,j)],col,1+rand(id+2)*5)
        if(n===2&&j%3===0)transform(x,river(x,j),1,()=>{
          oval(0,0,13,6,'#ffbc69');path([-14,0,8,0],'#934032',1.7)
        },Math.atan2(river(x+8,j)-river(x,j),8))
      }
    }
    oval(406,283,106,104,'#1836547c')
    const rock=[296,248,336,192,411,172,489,228,474,314,425,357,340,344,299,286]
    if(on)path(rock,'#e7ffffff',17)
    path(rock,'#172339')
    path([296,248,336,192,411,172,490,228,429,292,362,303,314,273],'#718296')
    path([362,303,429,292,490,228,474,314,425,357],'#354863')
    path([300,242,336,192,410,172,388,214],'#a2ccaf')
    if(on)for(let j=0;j<65;j++){
      const a=rand(j)*tau,r=96+38*f(j*.13+t)
      oval(385+cos(a)*r,266+sin(a)*r*.92,rand(j+3)*4,2,'#dafffd9f')
    }
  }
  function effects(i,on,t,u){
    if(i===5)return water(on,t,u)
    if(i===3){
      stage(t);const q=(on?floor(t%2*8):2)/16
      art.puff(480,337-220*q,145+u*126,q)
      for(let j=0;j<29;j++){
        let v=rand(j+60)*q
        oval(480+cos(j*88)*v*271,345-201*q+sin(j*88)*v*111,3+v,3,gold)
      }
      return
    }
    if(i===4){
      bay(t);pier(-25,336,1020)
      c.save();c.beginPath();c.rect(0,0,960,336);c.clip()
      for(let j=0;j<75;j++){
        const x=465+450*(rand(j)-.5)+52*sin(PI*t+rand(j+5)*tau)
        halo(x,294+108*(rand(j+200)-.5),84+76*rand(j+36),'#b9e0f432')
      }
      if(on){
        // Cover the particle layer with a gradient-masked copy of the clean background.
        const k=29+112*u,ctx=fogLayer()
        ctx.clearRect(0,0,960,540);ctx.drawImage(scenery,-696,-40)
        ctx.globalCompositeOperation='destination-in'
        const mask=ctx.createLinearGradient(0,336-k,0,336)
        mask.addColorStop(0,'#0000');mask.addColorStop(1,'#000')
        ctx.fillStyle=mask;ctx.fillRect(0,0,960,540)
        ctx.globalCompositeOperation='source-over'
        c.drawImage(ctx.canvas,0,0)
      }
      c.restore();return
    }
    if(i===8){
      stage(t)
      const p=sat((t%3-.65)*.77)
      const corners=[[-207,-142],[14,-142],[207,-142],[207,15],[207,142],[-45,142],[-207,142],[-207,18]]
      for(let j=0;j<8;j++){
        const [x1,y1]=corners[j],[x2,y2]=corners[(j+1)%8]
        const x=(x1+x2-60)/3,y=(y1+y2-18)/3
        const k=on?p:0
        transform(480+x*(1+k*(.55+u)),min(386,298+y+k*(-166-200*rand(j))+k*k*685),1,()=>{
          const tri=[x1-x,y1-y,x2-x,y2-y,-60-x,-18-y]
          path(tri,'#22334c',12)
          path(tri,gradient(0,-90,0,110,'#d5eff2','#6887a9'))
        },k*(rand(j+7)-.5)*5)
      }
      if(on&&p>0&&p<.65)art.sparks(427,292,78,p*1.45,u)
      return
    }
    if(i===14){
      stage(t)
      art.robot(480+110*sin(t*PI*.5),310,t*tau,.55,10)
      if(on){
        const a=160+125*(1+sin(PI*t*.5)),h=41+u*117
        rect(0,a,960,h,'#7bffda40')
        for(let j=0;j<h;j+=5)rect(0,a+j,960,1,'#bbfff055')
        rect(0,a,960,3,mint)
      }
      return
    }
    art.physics(c,i,on,t,u,()=>{
      if(i===10){bay(t,-240*(t%4));return}
      stage(t)
      if(i<=2||i===6)rect(0,0,960,540,'#12142870')
      if(i===6){
        for(let j of [-1,1])transform(480,418,1,()=>{
          rect(-88,-12,176,24,'#472733',7);rect(-80,-9,159,4,'#c9805a',2)
        },j*.34)
      }
    })
  }
  let fog
  function fogLayer(){return fog||(fog=document.createElement('canvas'),fog.width=960,fog.height=540,fog=fog.getContext('2d'))}
  lesson(12,[
    ['The nozzle in B comes alive. Increase the spread and look for individual fading sparks along the sides.'],
    ['A denser shower fills the sky without changing the launch point. The two counts illustrate what a larger particle budget can buy.','','','','The browser draws both showers with Canvas. Counts illustrate an example workload, not a measured GPU speedup.'],
    ['Watch the blue drops land. B adds a second spray of orange sparks exactly where each drop hits.'],
    ['A fixed puff looks like a sticker. The second puff expands, cools and rises in 16 steps.'],
    ['A straight line cuts through the fog at the pier. In B, the mist fades smoothly before reaching the boards.'],
    ['Follow the amber leaves past the rock. The current splits around the obstacle and curls behind it.','Uniform current','Moving wake','Wake strength'],
    ['The first fire rises in a column. Turn up the turbulence to make the plume bend, billow and break up.'],
    ['Watch the stacked wall give way. Increase the impulse to throw blocks farther from the center.'],
    ['The slab breaks along angled cuts. A larger impact spreads the pieces farther apart.','Solid slab','Broken slab','Impact strength'],
    ['The crate in A falls straight through the pier. In B it bounces off the boards without changing shape.'],
    ['Watch the roof as the tires ride over the bumps. The suspension lets the wheels rise and fall without jolting the body as much.'],
    ['Both balls hit the same spot. The flexible one flattens and wobbles during the rebound.'],
    ['Small chips kick out when the ball lands. Increase the impulse to widen the spray.'],
    ['The flash and expanding ring make the exact landing time easier to read.'],
    ['The scan band crosses the character and the distant sky in one sweep, as if it were on the camera glass.']
  ],effects,'These animated scenes illustrate the look of the effect. Fluid, fire and collision behavior use simplified motion models.')
  function controller(t,on,u){
    const d=t%3-1.2,amount=on&&d>0?(2+u*20)*Math.exp(-d*4):0
    const a=amount*sin(d*83)
    transform(480+a*1.8,172+a,.83,()=>{
      for(let k of [-1,1]){
        transform(99*k,33,1,()=>{
          rect(-42,-78,84,170,ink,40);rect(-38,-75,76,157,'#9baec3',37)
        },-k*.21)
      }
      rect(-139,-54,278,119,ink,46);rect(-135,-50,270,109,gradient(0,-50,0,60,ice,'#9faabd'),45)
      rect(-88,-25,17,54,ink,4);rect(-107,-7,55,17,ink,4)
      for(let j=0;j<4;j++){
        let x=78+21*sin(j*PI/2),y=21*cos(j*PI/2)
        oval(x,y,10,10,ink);oval(x,y-1,8,8,[mint,coral,gold,'#98ccff'][j])
      }
      for(let x of [-37,37]){oval(x,34,25,25,ink);oval(x,31,17,17,'#3d4b67')}
      rect(-25,-39,50,8,amount>1?gold:ink,4)
    },a*.012)
  }
  function play(i,on,t,u){
    art.game(c,i,on,t,u,cam=>{
      bay(t,cam)
      transform(cam,0,1,()=>{
        if(i===4){pier(-60,398,507);pier(656,398,420)}
        else pier(-705,398,2400)
        if(i===2||i===3)for(let j=-5;j<=9;j++){
          const x=120+189*j
          if(x+cam<-50||x+cam>1020)continue
          rect(x,252,6,146,'#1f273c')
          lantern(x+3,252,.82)
          if(j%3===0)crate(x+31,398,42)
        }
      })
    })
    if(i===8)controller(t,on,u)
  }
  lesson(13,[
    ['Watch the pickup. The brief freeze in B makes the instant of contact feel stronger.'],
    ['The whole pier kicks when the gem disappears. Raise the strength to see when the shake becomes distracting.'],
    ['B trails the ball through each turn. More lag softens the reversal but puts the ball farther from the center.'],
    ['Look at how many lanterns are visible ahead of the ball. Extra space in the direction of travel gives you more warning.'],
    ['Both jumps are pressed just after the ball leaves the pier. B still reaches the far side unless the delay gets too long.'],
    ['The button flashes just before landing. Only B takes off again unless the press comes too early.'],
    ['Both receive a dash command on landing. B moves right immediately while A finishes its recovery.'],
    ['A burst of sparks, light and a score pop-up make the same gem much easier to notice.'],
    ['Watch the controller shudder when the ball lands. The animation exaggerates a vibration you would normally feel.','No rumble','Rumble preview','Motor strength','Only the on-screen controller moves. No hardware vibration is triggered.'],
    ['Watch when the button lights up. B starts jumping at once while A waits.'],
    ['The softened move starts slowly and brakes before turning. A reverses at full speed.'],
    ['The flexible character gets taller in flight and flatter at impact, making the landing feel heavier.'],
    ['A little dip before takeoff gives you time to predict the leap.'],
    ['When the ball stops, the flexible ribbon swings past its resting position and settles a moment later.']
  ],play,'The same scripted action runs in both views. Drag the time control to examine a landing or a change of direction.')
  function drone(x,y,k,t,flash,col=gold){
    transform(x,y,k,()=>{
      if(flash>0)halo(0,0,132,col+Math.round(200*sat(flash)).toString(16).padStart(2,'0'))
      for(let j of [-1,1]){
        path([0,11,58*j,-4,58*j,-27],ink,12)
        rect(j*58-10,-26,20,23,'#71b0bb',5)
        oval(j*58,-28,33,6,'#dbf9ff58')
        oval(j*58,-28,31*abs(sin(t*49)),4,ice)
      }
      rect(-43,-32,86,68,ink,26)
      rect(-40,-29,80,60,gradient(0,-29,0,31,ice,'#7d9eb1'),23)
      rect(-34,-20,68,40,ink,15)
      oval(0,0,13,13,col);oval(0,0,8,8,'#fffce5')
      halo(0,0,27,col+'c2')
      rect(-24,29,48,6,ink,3)
      for(let j of [-1,1])oval(j*22,0,4,4,flash>.5?ice:'#5d8b9f')
    })
  }
  function arch(x,w){
    rect(x,0,w,380,'#182a42')
    for(let j=0;j<18;j++){
      const y=j*25
      for(let k=0;k<3;k++)rect(x+k*w/3+1,y,w/3-2,23,gradient(x,0,x+w,0,'#967988','#575678','#252b49'),2)
    }
    rect(x-8,374,w+16,65,ink,8);rect(x-6,374,w+12,6,coral)
  }
  function soundStage(i,on,t,u){
    const sec=t%4,p=sec/4,a=p*tau,k=.25+.75*u
    const blink=Math.exp(-f(sec*6)*4)
    stage(t)
    if(i<=2||i===5){
      const orbit=i===1||i===5
      const angle=i===5?a*k:a
      const dx=i===2?265:on?(orbit?(222+u*89)*sin(angle):353*k*sin(a)):0
      const away=orbit&&on?cos(angle):0
      const x=i===2?236:480
      const send=()=>drone(480+dx,166+12*sin(2*a)-away*40,1-away*.35,t,blink)
      if(away>=0)send()
      art.shadow(x,443,147)
      transform(x,342,.75,()=>art.robot(0,0,a,0,0))
      if(away<0)send()
      if(i===2&&on)arch(437-43*u,86+86*u)
      return
    }
    if(i===3||i===4){
      const room=on&&(i===4||p>=.5)
      if(room){
        rect(0,0,960,440,'#172440')
        for(let j=0;j<3;j++){
          const x=180+300*j
          rect(x-116,66,232,371,'#30435e',92)
          rect(x-97,86,194,315,'#10192f',87)
          if(j!==1)lantern(x,189,1.6)
        }
        arch(272,95);arch(592,95);arch(-42,99);arch(896,99)
      }
      const glow=Math.exp(-f(sec)*(room?3/(.4+u):14))
      transform(480,89,1,()=>{
        rect(-4,-128,8,182,ink)
        for(let j of [-1,1])path([0,23,48*j,70],ink,8)
        halo(0,170,153+glow*91,'#ffab545e')
        oval(0,180,110,110,'#4e2c38')
        oval(0,178,105,105,gradient(-65,82,80,244,'#fcde97','#a85a30','#ffd278'))
        oval(0,178,87,88,'#6d3731')
        oval(0,178,78,78,gradient(-64,131,57,201,'#ad5640','#fff3ba','#b04e32'))
        oval(0,178,24,24,gold)
        halo(0,179,155,'#ffe495'+round(glow*226).toString(16).padStart(2,'0'))
      },glow*.057*sin(sec*26))
      return
    }
    if(i===9){
      for(let j=0;j<90;j++){
        const x=485+465*rand(j+92)
        oval(x,434-rand(j+8)*8,5+rand(j+1)*10,4+rand(j)*7,j%2?'#abb9bf':'#708199')
      }
      let x=162+640*p
      const h=12*(1-abs(sin(t*tau)))
      art.shadow(x,440,110)
      transform(x,320-h,.86,()=>art.robot(0,0,t*tau,.58,14))
      if(on&&p>.5)for(let j=0;j<12+round(39*u);j++){
        const v=f(2*sec)
        oval(x-20+v*162*(rand(j)-1),430-v*(1-v)*(150+125*u)*rand(j+24),5,4,j%2?'#f5d3a7':'#b6c2d9')
      }
      return
    }
    if(i===10){
      const x=35+890*p
      // The spacing of the arcs follows the pitch of the synthesized sound.
      const shift=on?.26*k*(2*p-1)/hypot(2*p-1,.19):0
      for(let side of [-1,1])for(let n=1;n<=4;n++){
        const radius=70+(n+f(t*2))*(24+64*shift)
        c.beginPath();c.arc(x,241,radius,side>0?-.52:PI-.52,side>0?.52:PI+.52)
        c.strokeStyle=on?(p<.5?'#9ef8ea92':'#ffa4829c'):'#ffe5a4ad';c.lineWidth=4;c.stroke()
      }
      drone(x,241,1.4-abs(p-.5)*1.68,t,.75,on?(p<.5?mint:coral):gold)
      art.shadow(x,445,185-180*abs(p-.5))
      return
    }
    if(i===11){
      art.flag(t,u,true,true)
      if(on)for(let j=0;j<8;j++)bird(73+j*111+47*sin(a+j),115+57*rand(j+12),.6+.56*k,t+j)
      return
    }
    const n=floor(sec*4),lift=i===6&&on?145*rand(n)*k:0
    const beat=Math.exp(-f(sec*4)*4)
    if(i===8){
      const dt=sec%2
      const v=on&&dt>.83&&dt<1.51?.9-.88*u:1
      for(let j of [-1,1])drone(480+223*j,249,1.33,t,v*beat,'#7dd6ff')
      drone(480,212,1.15,t,dt>=1&&dt<1.36?1:0,gold)
      if(dt>=1&&dt<1.45)halo(480,224,213,'#ffdb845e')
    }else{
      const x=235+n%8*70
      for(let j=0;j<8;j++){
        const h=i===7?[0,45,84,45,61,89,119,89][j]:j===n%8?lift:0
        rect(209+j*70,329-h,55,109+h,gradient(0,329-h,0,420,'#bb9368','#51394d'),5)
        rect(209+j*70,329-h,55,15,j===n%8?mint:gold,5)
      }
      drone(x,177-lift*.34,.86,t,beat)
      if(i===7&&on&&p>=.5)for(let j of [-1,1])drone(480+340*j,316,1.27,t,beat*k,coral)
    }
  }
  lesson(14,[
    ['Play A and B on headphones. The first drone stays centered. The other seems to travel between your ears.'],
    ['Use headphones and close your eyes. The orbiting buzz changes tone as it passes in front of you and behind you.'],
    ['The wall takes the crisp edge off the drone and makes it quieter. Raise the thickness to hear the sound become duller.'],
    ['The first two strikes sound dry. In B, the last two keep ringing as the scene moves indoors.'],
    ['Listen between the strikes. Each short note leaves a fading trail that makes the space sound larger.'],
    ['The notes stay in place in A. Turn up the rotation and listen to the same pattern swing around you in stereo.','','','','A first-order horizontal example is decoded to two virtual speakers. Headphones make it easier to hear the changing balance.'],
    ['Listen for a different pitch at each stop. Increasing the range makes the high and low notes more distinct.'],
    ['The melody stays the same. A bass pulse joins halfway through B, making the second half feel more urgent.'],
    ['Listen for the high double beep. The backing tone fades around it in B, helping the alert cut through.'],
    ['The robot walks from wood onto gravel. Listen for the change from hollow knocks to a crunchy rattle halfway across.'],
    ['Both drones get louder as they approach. In B, the pitch also drops as the drone passes the middle of the screen.'],
    ['In B, distant bird calls break through the wind. The extra layer makes the waterfront feel inhabited.']
  ],soundStage,'Play each four-second sound to compare. The browser synthesizes the examples locally.')
  const series=['#82bdff','#98f4c7','#bd9ae2','#ffb474','#ff7887','#5cc9d4','#edb9e9']
  function meter(label,on){
    c.font='600 29px system-ui, sans-serif';c.textAlign='left'
    const w=c.measureText(label).width+46
    rect(928-w,449,w,60,'#0b142af5',11)
    rect(943-w,464,5,31,on?mint:gold,2)
    c.fillStyle=ice;c.fillText(label,958-w,489)
  }
  function player(t,h=440){
    const x=480+275*sin(t*PI/2),dir=cos(t*PI/2)>0?1:-1
    art.shadow(x,h,110)
    transform(x,h-94,.72,()=>{
      c.scale(dir,1)
      art.robot(0,0,t*tau*2,.94,24)
    })
  }
  function scene(i,t,u){
    if(i===2||i===9){
      bay(t);pier(-22,440,1000)
      const count=i===2?2+round(u*2):3+round(4*u)
      for(let j=0;j<count;j++){
        const x=480+(j-(count-1)*.5)*105
        for(let k=0;k<(i===2?3:1);k++)crate(x,440-79*k,81,series[j],j)
      }
      drone(480+220*sin(t*PI/2),129+8*cos(t*PI),.91,t,.4)
      return
    }
    stage(t)
    if(i===1||i===10){
      for(let j=0;j<7;j++){
        const x=	148+110*j,y=120+20*cos(t*PI/2+j)
        halo(x,y,55+u*66,'#ffb86788');lantern(x,y,1.24)
      }
    }
    if(i===3){
      for(let j=0;j<50;j++)halo(rand(j)*925+34*sin(t*PI/2+j),196+rand(j+9)*169,77+rand(j+94)*96,'#b4caf015')
      path([396,434,489,433,898,451,852,471],'#1717297f')
    }
    if(i===7)for(let j=0;j<9;j++){
      const x=lerp(61+j*105,414+j*15,u)
      crate(x,440,76,series[j%7],j)
      crate(x,364,53,series[j%7],j)
    }
    if(i===6)drone(480+204*sin(t*PI/2),210,1.4,t,.6)
    else if(i!==3)player(t)
    else art.robot(450,310,t*tau,.45,10)
  }
  let lowRes
  function work(i,on,t,u){
    let label,stamp=t
    const clock=t%4
    if(i===0){
      const cost=8.4+(on?3+2*u:8+5*u)
      // An illustrative 60 Hz deadline, slowed by 3× to expose dropped frames.
      const cadence=cost>1000/60?10:20
      stamp=floor(t*cadence)/cadence
      label='Example · '+cost.toFixed(1)+' ms / 16.7 ms'
    }
    if(i===1){
      const values=[2.7,3.8,2+u*7,1.4],total=values.reduce((s,v)=>s+v),slow=max(...values)
      const largest=['Depth','Shadows','Lighting','Post'][values.indexOf(slow)]
      label='Example · '+(on?largest+'  '+slow.toFixed(1)+' of ':'')+total.toFixed(1)+' ms'
    }
    if(i===2){
      const n=2+round(2*u)
      label=n*3+' crates · '+(on?n:n*3)+' draw calls'
    }
    if(i===3)label='Example · '+(on?9:11+4*u).toFixed(1)+' ms'
    if(i===4||i===5){
      const order=i===4?[0,1,0,2,1,2,0,1]:[0,1,2,3,3,1,2,0]
      const at=floor(clock*2),mat=order[at],first=order.indexOf(mat)===at
      const duration=.15+u*.245,waiting=(i===4?first||!on:first&&!on)&&f(clock*2)<duration*2
      stamp=t-(waiting?f(clock*2)/2:0)
      stage(stamp);player(stamp)
      for(let j=0;j<8;j++)crate(193+83*j,439,53,series[order[j]],order[j])
      drone(192+83*at,157,1,stamp,.54,series[mat])
      label=waiting?'Example · pause '+round(1000*duration)+' ms':i===4?'Example · '+(on?'cached after first use':'uncached'):'Example · '+(on?'ready at load':'ready on demand')
      return meter(label,!waiting)
    }
    if(i===6){
      const x=480+204*sin(t*PI/2),r=95+u*178
      scene(i,t,u)
      if(on){
        if(!lowRes){const cv=document.createElement('canvas');cv.width=160;cv.height=90;lowRes=cv.getContext('2d')}
        lowRes.drawImage(c.canvas,0,0,160,90)
        c.save();c.beginPath();c.rect(0,0,960,540);c.arc(x,210,r,0,tau);c.clip('evenodd')
        c.imageSmoothingEnabled=false;c.drawImage(lowRes.canvas,0,0,960,540);c.restore()
      }
      return
    }
    if(i===7){
      const overlap=round(1+4*u)
      label='Example · '+(on?1:overlap)+(on||overlap===1?' layer':' layers')+' shaded at center'
    }
    if(i===8){
      const x=5.5-4.8*cos(clock*PI/2),y=2.5+sin(clock*PI),r=1.4+1.7*u
      let n=0
      for(let j=0;j<6;j++)for(let k=0;k<12;k++)if(!on||hypot(x-k,y-j)<r)n++
      const cam=-(x-5.5)*200
      bay(t,cam);pier(-20,440,1000)
      for(let j=-8;j<=8;j++){
        const px=cam+480+200*j
        if(px<-42||px>1000)continue
        crate(px,440,64,series[(j+14)%7],j)
      }
      transform(480,348,.7,()=>{if(clock>2)c.scale(-1,1);art.robot(0,0,t*tau,.8,17)})
      return meter('Example · '+n*4+' MB resident',on)
    }
    if(i===9)label=3+round(4*u)+' textures · '+(on?'1 table binding':(3+round(4*u))+' bindings')
    if(i===10)label='Example · '+((on?6.4:8.4)+3*u).toFixed(1)+' ms'
    scene(i,stamp,u);meter(label,on)
  }
  lesson(16,[
    ['At higher cost, A misses its deadline and the runner advances in jumps. The cadence is slowed so you can spot the skipped motion.','Missed deadlines','Within budget','Shading cost'],
    ['The picture stays the same. Increase the lighting cost and the second readout tells you which part of the frame is now the slowest.','Total time','Biggest cost'],
    ['Count the same crates on both docks. Sending three at once cuts the number of draw calls to one third.'],
    ['The fog and shadows look the same. In this example they finish sooner when the two jobs can overlap.','One at a time','Overlapping work','Fog cost'],
    ['When the drone revisits a crate color, watch the runner. Reusing the prepared shader avoids a second pause.','Repeated pauses','Reuse on return'],
    ['Watch for brief freezes when new colors appear. Preparing the combinations during loading trades longer startup for smoother play.','Build during play','Prepare at load'],
    ['Look at the distant lighthouse and the edges of the pier. In B they lose fine detail while the drone stays sharp.','Full detail','Coarse edges','Sharp area','A reduced-resolution copy outside the focus area exaggerates the appearance of coarse shading. Hardware shading rates are not changed.'],
    ['Pile up the crates. Both images look alike, but drawing the nearest opaque crate first can avoid shading the ones behind it.','Shade hidden layers','Skip hidden layers'],
    ['Both cameras follow the same pier. Keeping only nearby scenery resident reduces memory use. A wider radius keeps more in reserve.','Whole map','Nearby tiles'],
    ['Each crate keeps its distinct material. The second scene can select textures from a single bound table.'],
    ['The lit harbor looks the same. Scheduling independent work together shortens the wait for a finished frame in this example.','Serial passes','Scheduled passes']
  ],work,'The counts, memory use, timing and pauses are illustrative. They are not measurements of your device.')
})()
