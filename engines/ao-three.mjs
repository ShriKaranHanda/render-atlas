// Run the standard Three.js passes locally. Save their single-channel visibility,
// allowing a shared lighting stage to isolate the contribution of each AO pass.
import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage();
 const errors=[];
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('pageerror',e=>errors.push(String(e)));
 await page.route('**/*',route=>{
   const path=new URL(route.request().url()).pathname;
   if(path==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Desk</title><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>'});
   if(['/.work/desk.json','/.work/desk.bin'].includes(path)||(/^\/node_modules\/three\/(build|examples\/jsm)\/[\w./-]+\.js$/.test(path)))return route.fulfill({path:'.'+path});
   return route.abort()
 });
 await page.goto('http://desk.local/');
 await page.evaluate(async width=>{
    const T=await import('three');
    const {GTAOPass}=await import('three/addons/postprocessing/GTAOPass.js');
    const {SSAOPass}=await import('three/addons/postprocessing/SSAOPass.js');
    const desc=await (await fetch('/.work/desk.json')).json(),buf=await (await fetch('/.work/desk.bin')).arrayBuffer();
    const height=width*9/16;
    const cam=new T.PerspectiveCamera(desc.fov,16/9,.2,10);
    cam.position.set(...desc.eye);cam.lookAt(...desc.aim);cam.updateMatrixWorld(true);
    const scene=new T.Scene(),mat=new T.MeshBasicMaterial({side:T.DoubleSide});
    let k=0;
    for(const {n} of desc.objects){
      const g=new T.BufferGeometry();
      for(const attr of ['position','normal']){
        g.setAttribute(attr,new T.BufferAttribute(new Float32Array(buf,k,n*3),3));k+=n*12
      }
      scene.add(new T.Mesh(g,mat))
    }
    const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true});
    renderer.setSize(width,height,false);
    renderer.outputColorSpace=T.LinearSRGBColorSpace;
    // Fix the random kernel for reproducible saved captures.
    let state=418132;
    Math.random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
    const ssao=new SSAOPass(scene,cam,width,height,32);
    ssao.kernelRadius=.36;
    ssao.minDistance=.002/(cam.far-cam.near);
    ssao.maxDistance=.36/(cam.far-cam.near);
    ssao.output=SSAOPass.OUTPUT.Blur;
    const gtao=new GTAOPass(scene,cam,width,height,undefined,
      {radius:.36,screenSpaceRadius:false,thickness:.36,distanceExponent:2,samples:32},
      {radius:5,samples:16});
    gtao.output=GTAOPass.OUTPUT.Denoise;
    window.capture=id=>{
      const pass=id==='ssao'?ssao:gtao;
      pass.renderToScreen=true;
      pass.render(renderer,null,null);
      return renderer.domElement.toDataURL('image/png').split(',')[1]
    }
 },Number(process.env.WIDTH||1536));
 for(const name of ['ssao','gtao']){
    const data=await page.evaluate(id=>window.capture(id),name);
    if(errors.length)throw new Error(errors[0]);
    await writeFile('.work/three-'+name+'.png',Buffer.from(data,'base64'));
    console.log('Captured',name)
 }
}finally{await browser.close()}
