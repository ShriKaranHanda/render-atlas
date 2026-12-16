// Capture a real Three.js WebGL rasterization in a clean, local browser context.
import {chromium} from 'playwright';
import {readFile,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage();
 page.on('console',m=>console.log(m.text()));
 await page.route('**/*',route=>{
    const path=new URL(route.request().url()).pathname;
    if(path==='/')return route.fulfill({body:'<!doctype html><title>Courtyard</title>',contentType:'text/html'});
    if(['/node_modules/three/build/three.module.js','/node_modules/three/build/three.core.js','/.work/room.json','/.work/room.bin'].includes(path))return route.fulfill({path:'.'+path});
    return route.abort();
 });
 await page.goto('http://studio.local/');
 await page.evaluate(async()=>{
    const T=await import('/node_modules/three/build/three.module.js');
    const s=await (await fetch('/.work/room.json')).json();
    const buf=await (await fetch('/.work/room.bin')).arrayBuffer();
    const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
    r.setSize(1280,720);
    r.shadowMap.enabled=true;
    r.shadowMap.type=T.PCFShadowMap;
    r.toneMapping=T.AgXToneMapping;
    r.toneMappingExposure=1.4;
    const scene=new T.Scene();
    const camera=new T.PerspectiveCamera(s.fov,16/9,.05,50);
    camera.position.set(...s.eye);camera.lookAt(...s.aim);
    scene.background=new T.Color(...s.sky);
    const materials=s.mats.map(([r,g,b,metalness,roughness])=>new T.MeshStandardMaterial({color:new T.Color(r,g,b),metalness,roughness,side:T.DoubleSide}));
    let p=0;const metals=[];
    for(const {m,n} of s.objects){
      const g=new T.BufferGeometry();
      for(const a of ['position','normal']){
        g.setAttribute(a,new T.BufferAttribute(new Float32Array(buf,p,n*3),3));p+=12*n;
      }
      const mesh=new T.Mesh(g,materials[m]);
      scene.add(mesh);mesh.castShadow=mesh.receiveShadow=true;
      if(s.mats[m][3])metals.push(mesh);
    }
    const sun=new T.DirectionalLight(new T.Color(...s.power),1);
    sun.position.set(...s.sun).normalize().multiplyScalar(12);
    scene.add(sun);sun.castShadow=true;
    Object.assign(sun.shadow.camera,{left:-6,right:6,bottom:-6,top:6,near:.2,far:32});
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.mapSize.set(2048,2048);
    sun.shadow.normalBias=.009;sun.shadow.bias=-.00009;
    scene.add(new T.HemisphereLight(0xc3dcff,0x8b95b3,.45));
    const ambient=new T.HemisphereLight(0xffd4ae,0xffbb8b,1);
    const bounce=new T.PointLight(0xff925c,0,8,2);
    bounce.position.set(-2.45,1,.6);scene.add(ambient,bounce);
    const probes=metals.map(o=>{
      const cube=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter});
      const cam=new T.CubeCamera(.05,35,cube);
      o.geometry.computeBoundingSphere();cam.position.copy(o.geometry.boundingSphere.center);
      o.material.envMap=cube.texture;
      return cam;
    });
    window.shot=mode=>{
      const w=mode==='direct'?0:mode==='once'?.65:1;
      ambient.intensity=1.5*w;
      bounce.intensity=4*w;
      sun.intensity=mode==='sky'?0:1;
      if(mode==='sky'){ambient.intensity=.4;bounce.intensity=.45;}
      sun.shadow.radius=mode==='soft'?24:mode==='hard'?.1:3;
      materials[3].roughness=mode==='rough'?.57:.075;
      materials[3].metalness=mode==='matte'?0:1;
      for(let i=0;i<metals.length;i++){
        metals[i].visible=false;probes[i].update(r,scene);metals[i].visible=true;
      }
      r.render(scene,camera);
      return r.domElement.toDataURL('image/jpeg',.965).split(',')[1];
    };
 });
 for(const mode of ['gi','direct','rough','matte','soft','hard','sky','once']){
   const data=await page.evaluate(mode=>window.shot(mode),mode);
   await writeFile('media/three-'+mode+'.jpg',Buffer.from(data,'base64'));
   console.log('Saved',mode);
 }
}finally{await browser.close()}
