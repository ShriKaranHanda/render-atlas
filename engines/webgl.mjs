// Same scene, materials and camera for live exploration and study captures.
import * as T from 'three';
export function setup(s,buf,live=false){
    const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
    r.setSize(1280,720,false);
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
    sun.shadow.mapSize.setScalar(live?1024:2048);
    sun.shadow.normalBias=.009;sun.shadow.bias=-.00009;
    scene.add(new T.HemisphereLight(0xc3dcff,0x8b95b3,.45));
    const ambient=new T.HemisphereLight(0xffd4ae,0xffbb8b,1);
    const bounce=new T.PointLight(0xff925c,0,8,2);
    bounce.position.set(-2.45,1,.6);scene.add(ambient,bounce);
    const probes=metals.map(o=>{
      const cube=new T.WebGLCubeRenderTarget(live?128:256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter});
      const cam=new T.CubeCamera(.05,35,cube);
      o.geometry.computeBoundingSphere();cam.position.copy(o.geometry.boundingSphere.center);
      o.material.envMap=cube.texture;
      return cam;
    });

    function capture(){
      for(let i=0;i<metals.length;i++){
        metals[i].visible=false;probes[i].update(r,scene);metals[i].visible=true;
      }
    }
    return {r,scene,camera,materials,sun,ambient,bounce,capture};
}
