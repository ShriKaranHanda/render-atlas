// The films use the same rendering functions and scene data as the lessons.
// Time is in seconds. All motion is evaluated independently for each frame.
;window.initShowcase=async function({mode,catalog,tour,scroll}){
  await document.fonts.ready
  await Promise.all(Object.keys(photos).map(key=>Atlas.photo(key).decode()))
  await Promise.all([400,500,550,600,650,700,750,800].map(w=>document.fonts.load(w+' 80px Inter')))
  const W=1920,H=1080,cx=960,cy=540,mint='#a6f4ca',white='#f8f9fb',ink='#0e1012',gray='#b8bec7'
  const canvas=(w=W,h=H)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
  const target=canvas(),c=target.getContext('2d',{alpha:false})
  const clamp=x=>Math.max(0,Math.min(1,x)),mix=(x,y,t)=>x+(y-x)*t
  const ease=t=>(t=clamp(t),t*t*(3-2*t)),curve=t=>(t=clamp(t),t*t*t*(10+t*(6*t-15)))
  const step=(t,a,b)=>ease((t-a)/(b-a)),rise=(t,a,b)=>1-(1-clamp((t-a)/(b-a)))**4
  const two=n=>String(n).padStart(2,'0')
  const info=Object.fromEntries(catalog.map(d=>[d.id,d]))
  const rect=(x,y,w,h,fill,r=0)=>{
    c.fillStyle=fill
    if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
    else c.fillRect(x,y,w,h)
  }
  function disk(x,y,r,fill){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()}
  function stroke(pts,color,width=3){
    c.lineWidth=width;c.strokeStyle=color;c.beginPath()
    for(const [x,y] of pts)c.lineTo(x,y)
    c.stroke()
  }
  function drawText(str,x,y,size,weight=600,fill=white,align='left',spacing=-.038){
    c.font=weight+' '+size+'px Inter';c.letterSpacing=(size*spacing)+'px'
    c.fillStyle=fill;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)
    return c.measureText(str).width
  }
  function shade(y0,y1,top,bottom){
    const g=c.createLinearGradient(0,y0,0,y1)
    g.addColorStop(0,top);g.addColorStop(1,bottom)
    rect(0,y0,W,y1-y0,g)
  }
  function opacity(a,fn){if(a<=0)return;c.save();c.globalAlpha*=clamp(a);fn();c.restore()}
  function clip(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return
    c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip();fn();c.restore()
  }
  function cover(img,x=0,y=0,w=W,h=H,z=1,px=.5,py=.5){
    const s=Math.max(w/img.width,h/img.height)*z,bw=img.width*s,bh=img.height*s
    c.drawImage(img,x+(w-bw)*px,y+(h-bh)*py,bw,bh)
  }
  const emblem=[
    ['m18 1 16 9-16 9-16-9z','#a7f5cd'],
    ['M2 14l16 9 16-9v6l-16 9-16-9z','#67d6a9'],
    ['m2 24 16 9 16-9-16 6z','#3e967d']
  ].map(([p,color])=>[new Path2D(p),color])
  function logo(x,y,s){
    c.save();c.translate(x,y);c.scale(s/36,s/36);c.translate(-18,-17)
    for(const [p,color] of emblem){c.fillStyle=color;c.fill(p)}
    c.restore()
  }
  function brand(x,y,s){
    logo(x+s*.5,y,s)
    drawText('Render Atlas',x+s*1.25,y+2,s*.86,670,white,'left',-.055)
  }
  function divider(x,y=0,h=H){
    if(x<=-42||x>=W+42)return
    c.save();c.shadowColor='#0007';c.shadowBlur=15
    rect(x-2,y,4,h,'#ffffff');disk(x,y+h/2,39,'#fff');c.shadowColor='transparent'
    for(let sign of [-1,1]){
      const p=x+sign*9,q=y+h/2
      stroke([[p,q-12],[p+sign*12,q],[p,q+12]],ink,4.2)
    }
    c.restore()
  }
  function badge(x,y,side,text,align='left'){
    c.font='570 31px Inter';c.letterSpacing='-.65px'
    const w=c.measureText(text).width+101
    if(align==='right')x-=w
    rect(x,y,w,66,'rgba(12,16,20,.84)',16)
    drawText(side,x+34,y+34,29,700,mint,'center',0)
    rect(x+63,y+18,1.5,30,'#ffffff53')
    drawText(text,x+82,y+34,31,570,white,'left',-.021)
  }
  const buffers=[0,1].map(()=>canvas().getContext('2d',{alpha:false}))
  const stills=new Map()
  function lesson(id,side,t,u){
    if(id.includes(':'))return Atlas.photo(id.split(':')[side])
    const [g,i]=id.split('-').map(n=>+n-1)
    const ctx=buffers[side]
    // Raster camera effects work in the lesson's native pixel coordinates.
    const factor=g===9?1:2
    if(ctx.canvas.width!==960*factor){ctx.canvas.width=960*factor;ctx.canvas.height=540*factor}
    ctx.save();ctx.scale(factor,factor);ctx.clearRect(0,0,960,540)
    try{Atlas.groups[g].draw(ctx,i,Boolean(side),t,u)}finally{ctx.restore()}
    return ctx.canvas
  }
  function asset(path){
    if(!stills.has(path)){
      const img=new Image();img.src='/'+path
      stills.set(path,img.decode().then(()=>img))
      if(stills.size>8)stills.delete(stills.keys().next().value)
    }
    return stills.get(path)
  }
  // The sheet is 23 columns by 15 rows. Every original entry occurs once.
  const cols=23,rows=15,tw=mode===3?288:272,th=mode===3?180:153
  const sheet=canvas(tw*cols,th*rows),m=sheet.getContext('2d',{alpha:false})
  m.imageSmoothingQuality='high'
  const order=catalog.map((item,i)=>catalog[(i*103+113)%catalog.length])
  const hero=order.findIndex(d=>d.id===(mode===3?'8-3':'1-1'))
  ;[order[172],order[hero]]=[order[hero],order[172]]
  if(new Set(order.map(d=>d.id)).size!==345)throw Error('Incomplete 345-lesson mosaic')
  for(let i=0;i<order.length;i+=10){
    await Promise.all(order.slice(i,i+10).map(async({id},k)=>{
      const img=new Image();img.src='/'+(mode===3?'pages/':'tiles/')+id+'.jpg';await img.decode()
      m.drawImage(img,((i+k)%cols)*tw,Math.floor((i+k)/cols)*th,tw,th)
    }))
  }
  const grid=canvas(sheet.width,sheet.height),q=grid.getContext('2d')
  q.drawImage(sheet,0,0)
  q.fillStyle=ink
  for(let j=0;j<=cols;j++)q.fillRect(j*tw-2,0,5,grid.height)
  for(let i=0;i<=rows;i++)q.fillRect(0,i*th-2,grid.width,5)
  const sheetWidth=Math.min(W-84,(H-75)*cols*tw/(rows*th))
  function mosaic(width,alpha=1,x=cx,y=cy){
    const height=width*sheet.height/sheet.width
    opacity(alpha,()=>c.drawImage(grid,x-width/2,y-height/2,width,height))
  }
  c.font='670 129px Inter';c.letterSpacing='-7.095px'
  const tagline='345 interactive lessons in graphics and game development.'
  const lockup=cx-(187.5+c.measureText('Render Atlas').width)/2
  function endTitle(t,start,background=true){
    const age=t-start
    if(age<0)return
    if(background){
      mosaic(mix(2260,sheetWidth,curve(age/1.4)),1)
      rect(0,0,W,H,'rgba(10,12,15,'+(.52+.33*step(age,0,.42))+')')
    }
    const a=rise(age,.02,.52),b=rise(age,.18,.65),d=rise(age,.32,.72)
    opacity(a,()=>{brand(lockup,411+(1-a)*70,150)})
    opacity(b,()=>drawText(tagline,cx,585+(1-b)*35,48,510,'#dfe4e9','center',-.026))
    opacity(d,()=>drawText('ratlas.shrikaranhanda.com',cx,710+(1-d)*42,62,620,mint,'center',-.04))
  }
  function lightHook(t){
    const x=W*mix(.92,-.04,curve((t-.26)/2.42))
    const scale=1.41-.31*step(t,.1,3)
    cover(Atlas.photo('blender-gi'),0,0,W,H,scale,.23,.43)
    clip(0,0,x,H,()=>cover(Atlas.photo('blender-direct'),0,0,W,H,scale,.23,.43))
    divider(x)
    opacity(1-step(t,2.35,2.88),()=>{
      badge(75,70,'A','Direct light');badge(W-75,70,'B','Light bounces','right')
    })
    shade(680,H,'#03060b00','#03060bad')
    drawText('01   /   17',84,872,29,670,mint,'left',.075)
    drawText('Lighting',78,961,103,640)
  }
  const reel=['2-5','3-3','4-10','5-20','6-12','7-10','8-1','9-7','10-15','11-3','12-1','13-8','14-8','15-1','16-14','17-2']
  function montage(t){
    const j=Math.floor((t-6)/.75),f=(t-6)/.75-j,id=reel[j],v=ease(f)
    let u=.48+.44*v,clock=.92+f*.76
    if(j===4)u=.08+.87*v
    if(j===11)clock=.64+f*.94
    if(j===12)clock=.96+f*.88
    if(j===13)clock=f*2.4
    if(j===14)clock=f*3.4
    const img=lesson(id,1,clock,u)
    if(j===15){
      // Leave the chart's final row clear of our chapter title.
      c.drawImage(img,0,-115,W,H)
      shade(783,965,'#06090d00','#06090d')
      rect(0,965,W,115,'#06090d')
    }else{
      const zoom=j===4?1.16+.055*f:1.02+.06*f
      cover(img,0,0,W,H,zoom,.52,j===4 ? .08 : .45)
    }
    shade(615,H,'#05080c00','#06090de8')
    if(j===4||j===9||j===15)shade(826,H,'#06090d00','#06090d')
    drawText(two(j+2)+'   /   17',84,872,29,670,mint,'left',.075)
    const name=info[id].category
    drawText(name,78,961+(1-rise(f,0,.3))*23,name.length>22?86:98,640)
    rect(0,H-6,W*(j+1+f)/17,6,mint)
  }
  function compare(t){
    const a=t-18
    if(a<.9)montage(17.985)
    for(const [k,key] of ['blender','three','cpp'].entries()){
      const x=k*640,slide=rise(a,.14*k,.14*k+.52),z=1.43-.15*clamp(a/5)
      const y=Math.round((1-slide)*H)
      clip(x,y,640,H,()=>cover(Atlas.photo(key+'-gi'),x,y,640,H,z,.285+.31*curve((a-1.9)/1.91),.43))
    }
    shade(0,326,'#060911c7','#06091100')
    shade(630,H,'#05080c00','#05080cdb')
    for(let i=1;i<=2;i++)rect(i*640-2,0,4,H,'#101214')
    const labels=['Blender','Three.js','C++']
    labels.forEach((text,i)=>{
      const a1=rise(a,.23+i*.15,.60+i*.15)
      opacity(a1,()=>drawText(text,i*640+320,920+(1-a1)*30,68,670,white,'center'))
    })
    opacity(rise(a,.48,.94),()=>{
      rect(558,82,804,102,'#101315e3',51)
      drawText('One scene. Three renderers.',cx,136,50,610,mint,'center')
    })
  }
  async function reveal(t){
    if(t<3)lightHook(t)
    else if(t<6){
      const a=t-3
      const shot=await asset('scroll/0000.jpg')
      const zoom=1.03+.09*step(a,0,3)
      cover(shot,0,0,W,H,zoom,.46,.5)
      rect(0,0,W,H,'rgba(6,9,12,'+(.5+.27*step(a,0,.46))+')')
      const title=rise(a,0,.44),second=rise(a,.36,.83),sub=rise(a,1.05,1.55)
      opacity(title,()=>drawText('What makes graphics',cx,389+70*(1-title),133,675,white,'center',-.057))
      opacity(second,()=>drawText('look good?',cx,538+65*(1-second),151,690,mint,'center',-.057))
      opacity(sub,()=>drawText('Explore 17 sections in Render Atlas.',cx,720+28*(1-sub),52,515,white,'center',-.031))
    }else if(t<18)montage(t)
    else if(t<23)compare(t)
    else if(t<25.5){
      const f=curve((t-23)/2.36)
      const w=sheetWidth*Math.pow(24,1-f)
      mosaic(w)
      opacity(1-step(t,23.23,23.83),()=>cover(Atlas.photo('blender-gi'),0,0,W,H,1.12-.11*step(t,23,23.74)))
      opacity(step(t,24.85,25.5),()=>rect(0,0,W,H,'#0c1014b3'))
    }else{
      mosaic(sheetWidth,1)
      rect(0,0,W,H,'rgba(11,14,17,'+(.7+.17*step(t,25.5,25.98))+')')
      endTitle(t,25.46,false)
    }
  }
  const slides=[
    ['blender-rough:blender-gi','Roughness','Rough metal','Polished metal',.76],
    ['5-4','Normal maps','Smooth surface','Shaded bumps',.97],
    ['5-9','Displacement','Flat sheet','Raised surface',.84],
    ['5-25','Transmission','Opaque','Light passes through',.96],
    ['2-5','Soft shadows','Hard edge','Soft edge',.96],
    ['7-10','Light shafts','Clouds','Rays of sunlight',.93],
    ['8-1','Ocean waves','One repeating wave','Many waves',.88],
    ['9-7','Translucency','Light blocked','Backlit leaves',.98],
    ['3-6','Reflections','Bare floor','Mirror floor',.78],
    ['blender-noisy:blender-denoised','Denoising','Grainy','Cleaned up',.93],
    ['13-8','Destruction','Solid wall','Falling pieces',.76],
    ['14-8','Game feel','Simple pickup','Sparks and score',.95]
  ]
  function slider(t){
    if(t>=22.5){
      endTitle(t,22.5)
      return
    }
    const j=Math.floor(t/1.875),f=t/1.875-j,odd=j%2
    const [id,title,first,second,u]=slides[j]
    // On every pass B is revealed. Swap the source sides as the divider
    // reverses course at the edge of the next example.
    const s=.46*f+.54*ease(f),x=W*(odd?s:1-s)
    let clock=.56+f*1.875
    if(j===10)clock=.25+f*1.48
    if(j===11)clock=.30+f*1.82
    const panel=910,z=j===0?1.77:j===9?1.6:1.015+.038*f,py=j===11?.75:j===10?.67:.48
    clip(0,0,W,panel,()=>{
      cover(lesson(id,1-odd,clock,u),0,0,W,panel,z,.52,py)
      clip(0,0,x,panel,()=>cover(lesson(id,odd,clock,u),0,0,W,panel,z,.52,py))
      divider(x,0,panel)
      badge(62,56,odd?'B':'A',odd?second:first)
      badge(W-62,56,odd?'A':'B',odd?first:second,'right')
    })
    rect(0,panel,W,H-panel,ink)
    for(let k=0;k<12;k++){
      const left=k*160
      rect(left,panel,155,6,'#353a40')
      rect(left,panel,155*clamp(j-k+f),6,mint)
    }
    drawText(two(j+1),77,1000,41,640,mint,'left',-.025)
    rect(165,970,2,58,'#454b50')
    drawText(title,208,1001,69,635)
    brand(1490,998,54)
  }

  function cursor(x,y,pressed,after){
    c.save();c.translate(x,y)
    if(after>=0&&after<.34){
      const f=after/.34
      opacity(1-f,()=>{c.strokeStyle=mint;c.lineWidth=6*(1-f)+2;c.beginPath();c.arc(0,0,12+66*ease(f),0,Math.PI*2);c.stroke()})
    }
    const s=(pressed ? .89 : 1)*(after>.14?1:1-.1*Math.sin(Math.PI*clamp(after/.14)))
    c.scale(s,s);c.shadowColor='#020305aa';c.shadowBlur=9;c.shadowOffsetY=4
    const arrow=new Path2D('M0 0L4 44L15 32L25 52L34 47L24 28L40 27Z')
    c.lineWidth=4;c.strokeStyle='#0a1016';c.stroke(arrow);c.fillStyle=pressed?mint:white;c.fill(arrow)
    c.restore()
  }
  const cam=[
    [0,1,.5,.5],[.42,1.24,.86,.355],[1.84,1.26,.84,.342],[2.4,1.54,.46,.19],
    [3.32,1.54,.46,.19],[4,1.83,0,0],[5.16,1.9,0,.02],[5.75,1.28,.87,.258],
    [7.3,1.31,.91,.273],[7.96,1.28,0,1],[8.45,1.2,.5,.44],[10.29,1.31,.51,.37],
    [10.84,1.23,.51,1],[11.56,1.23,.51,1],[12,1.03,.7,.05],
    [12.64,1.85,0,0],[13.75,1.9,0,.03],[14.43,1.34,.86,.25],
    [15.13,1.39,.84,.24],[15.63,1.23,.86,.36],[16.35,1.43,.835,.22],[16.82,1.43,.835,.22],
    [17.47,1,.5,.5],[18.05,1,.5,.5]
  ]
  const cues=[
    [0,1.57,'345 lessons on one page'],
    [1.62,3.94,'Drag to see what changes'],
    [4,5.45,'Switch renderers'],
    [5.54,6.74,'Search by topic'],
    [6.85,9.34,'Turn up the waves'],
    [9.66,12.22,'Orbit a live 3D scene'],
    [12.31,13.49,'Roughen the metal'],
    [14.08,15.36,'Find a game effect'],
    [15.44,17.08,'Watch the pickup'],
    [17.19,18.87,'Pause and add more sparks'],
    [19.7,23.07,'Scroll through 17 sections']
  ]
  function subtitle(t){
    const cue=cues.find(([a,b])=>t>=a&&t<b)
    if(!cue)return
    const [a,b,words]=cue,f=rise(t,a,a+.19)*(1-step(t,b-.14,b))
    const high=a===12.31
    opacity(f,()=>{
      const y=(high?110:963)+(1-f)*22
      c.font='625 46px Inter';c.letterSpacing='-1.5px'
      const w=c.measureText(words).width+94
      c.save();c.shadowBlur=24;c.shadowColor='#07080a66';c.shadowOffsetY=8
      rect(cx-w/2,y-45,w,90,mint,45);c.restore()
      drawText(words,cx,y+2,46,625,'#102621','center',-.032)
    })
  }
  function camera(t){
    let i=0
    while(i<cam.length-2&&t>cam[i+1][0])i++
    const a=cam[i],b=cam[i+1],f=curve((t-a[0])/(b[0]-a[0]))
    const z=mix(a[1],b[1],f)
    return [z,mix((1-a[1])*a[2],(1-b[1])*b[2],f)*W,mix((1-a[1])*a[3],(1-b[1])*b[3],f)*H]
  }
  async function screen(t){
    if(t<1.6){
      const img=await asset('scroll/'+scroll.track[Math.floor(t*30)].path)
      cover(img)
      const f=curve((t-.36)/1.08)
      cursor(mix(1310,scroll.open[0]*4/3,f),mix(760,scroll.open[1]*4/3,f)-90*Math.sin(f*Math.PI),false,t-1.47)
    }else if(t<19.6){
      const u=t-1.6,n=Math.min(527,Math.floor(u*30+.00001)),state=tour.track[n]
      const next=tour.track[Math.min(527,n+1)],frac=clamp(u*30-n),back=curve((u-17.52)/.39)
      const [z,x,y]=camera(u)
      const img=await asset('tour/'+state.path)
      c.drawImage(img,x,y,W*z,H*z)
      const click=[-.13,...tour.clicks,17.93].findLast(stamp=>stamp<=u)
      const px=mix(mix(scroll.open[0],mix(state.x,next.x,frac),ease(u/.3)),scroll.back[0],back)
      const py=mix(mix(scroll.open[1],mix(state.y,next.y,frac),ease(u/.3)),scroll.back[1],back)
      cursor(x+px*z*4/3,y+py*z*4/3+52*Math.sin(back*Math.PI),state.down,u-click)
    }else{
      const v=(t-19.6)*30,n=Math.max(48,Math.min(155,48+Math.floor(v+.00001)))
      const img=await asset('scroll/'+scroll.track[n].path)
      cover(img)
      if(t<20.2)opacity(1-step(t,19.6,20.20),()=>cursor(scroll.back[0]*4/3,scroll.back[1]*4/3,false,t-19.53))
    }
    subtitle(t)
  }
  // 13×13 lessons make the top face. The four ribbons each use 11×4.
  function logoPiece(n){
    if(n<169){
      const u=n%13,v=Math.floor(n/13)
      return [18+(u-v)*16/13,1+(u+v)*9/13,16/13,9/13,-16/13,9/13,0]
    }
    const face=Math.floor((n-169)/44),k=(n-169)%44,i=k%11,j=Math.floor(k/11)
    const r=face%2,z=Math.floor(face/2)
    const x=2+16*r+i*16/11,y=14+10*z+9*r+(1-r*2)*9*i/11
    if(z){
      const taper=(r?11-i:i)/11
      return [x,y+(.75*j-3)*taper,16/11,(1-r*2)*(6+.75*j)/11,0,.75*(r?taper:taper+1/11),2]
    }
    return [x,y+1.5*j,16/11,(1-r*2)*9/11,0,1.5,1]
  }
  function assemble(t){
    const fade=step(t,26.32,26.85),w=sheetWidth/cols,h=w*th/tw
    const settle=curve((t-26.45)/.72)
    const S=mix(16.5,4.17,settle),X=mix(cx,lockup+75,settle),Y=mix(cy,411,settle)
    opacity(1-fade,()=>{
      for(let j=0;j<345;j++){
        const col=j%cols,row=Math.floor(j/cols),x=cx+(col-cols/2)*w,y=cy+(row-rows/2)*h
        const order=(j*139)%345,delay=Math.hypot(col-11,row-7)/14*.29
        const f=curve((t-24.57-delay)/1.5),p=logoPiece(order)
        const xb=X+(p[0]-18)*S,yb=Y+(p[1]-17)*S
        c.save()
        c.transform(mix(w-1.1,S*p[2],f),S*p[3]*f,S*p[4]*f,mix(h-1.1,S*p[5],f),mix(x,xb,f),mix(y,yb,f))
        c.drawImage(sheet,col*tw,row*th,tw,th,0,0,1,1)
        c.globalAlpha*=step(t,25.3,26.67)*.92
        rect(0,0,1.02,1.03,emblem[p[6]][1])
        c.restore()
      }
    })
    opacity(fade,()=>logo(X,Y,S*36))
    const b=rise(t,26.81,27.39),d=rise(t,26.99,27.52),a=rise(t,27.15,27.65)
    opacity(b,()=>drawText('Render Atlas',lockup+187.5+(1-b)*55,413,129,670,white,'left',-.055))
    opacity(d,()=>drawText(tagline,cx,583+(1-d)*25,48,510,'#dfe4e9','center',-.026))
    opacity(a,()=>drawText('ratlas.shrikaranhanda.com',cx,710+(1-a)*40,62,620,mint,'center',-.04))
  }
  async function speedrun(t){
    if(t<23.2)await screen(t)
    else if(t<24.58){
      const f=curve((t-23.2)/1.3),w=sheetWidth*Math.pow(25,1-f)
      mosaic(w)
      const img=await asset('scroll/0155.jpg')
      const bw=w/cols,bh=bw*th/tw
      opacity(1-step(t,23.6,24.12),()=>clip(cx-bw/2,cy-bh/2,bw,bh,()=>cover(img,cx-bw/2,cy-bh/2,bw,bh)))
    }else assemble(t)
  }
  async function draw(t){
    c.save();c.lineCap='round';c.lineJoin='round';c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
    rect(0,0,W,H,ink)
    if(mode===1)await reveal(t)
    else if(mode===2)slider(t)
    else await speedrun(t)
    c.restore()
  }
  window.videoFrame=async t=>{await draw(t);return target.toDataURL('image/jpeg',.972).split(',')[1]}
  window.contactSheet=async times=>{
    const count=times.length,cols=Math.min(4,count),rows=Math.ceil(count/cols),dw=cols===1?1280:360,dh=dw*9/16
    const result=canvas(dw*cols,Math.ceil(dh)*rows),d=result.getContext('2d')
    d.imageSmoothingQuality='high'
    for(const [i,t] of times.entries()){
      await draw(t)
      d.drawImage(target,(i%cols)*dw,Math.floor(i/cols)*Math.ceil(dh),dw,dh)
    }
    return result.toDataURL('image/jpeg',.94).split(',')[1]
  }
}
