import {writeFileSync,mkdirSync} from 'node:fs';
import {geometry} from './geometry.mjs';
mkdirSync('.work',{recursive:true});
const {scene,buf}=geometry();
const {mats,objects}=scene;
writeFileSync('.work/room.json',JSON.stringify(scene));
writeFileSync('.work/room.bin',Buffer.from(buf));
console.log(objects.reduce((n,o)=>n+o.n/3,0),'triangles');
writeFileSync('.work/room.txt',[scene.eye,scene.aim,scene.fov,scene.sun,scene.power,scene.sky,mats.length,...mats,objects.length,...objects.map(o=>[o.m,o.n])].flat().join(' '));
