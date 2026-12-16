import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import './verify-type.mjs';

const master='Showcase/Render-Atlas-The-Reveal-Prism.mp4';
const base='.work/prism',number=j=>j.toString().padStart(4,'0');
const movie=execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',master],{encoding:'utf8'});
const {streams,format}=JSON.parse(movie);
const [video,audio]=streams;
assert.equal(streams.length,2);
assert.deepEqual([video.codec_name,video.width,video.height,video.pix_fmt,video.r_frame_rate,Number(video.nb_frames)],
  ['h264',1920,1080,'yuv420p','60/1',1680]);
assert.deepEqual([video.color_range,video.color_space,video.color_transfer,video.color_primaries],
  ['tv','bt709','bt709','bt709']);
assert.deepEqual([audio.codec_name,+audio.sample_rate,audio.channels],['aac',48000,2]);
for(const duration of [format.duration,video.duration,audio.duration])assert.ok(Math.abs(Number(duration)-28)<.002);
const fingerprint=path=>createHash('sha256').update(readFileSync(path)).digest('hex');
for(const [folder,n] of [['frames',1680],['dolly-three',300],['dolly-blender',300],['dolly-cpp',300]]){
  const hashes=new Set();
  for(let j=0;j<n;j++){
    const f=base+'/'+folder+'/'+number(j)+'.jpg';
    const key=fingerprint(f);
    assert.ok(!hashes.has(key),'Repeated render at '+f);
    hashes.add(key);
  }
  console.log(folder,hashes.size,'unique frames');
}
const analysis=execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-i',master,
  '-vf','scale=320:180:flags=area,signalstats,metadata=mode=print:file=-','-an','-f','null','-'],
  {encoding:'utf8',maxBuffer:3e6});
const values=key=>[...analysis.matchAll(new RegExp('lavfi.signalstats.'+key+'=([0-9.]+)','g'))].map(m=>Number(m[1]));
const y=values('YAVG'),d=values('YDIF');
assert.equal(y.length,1680);assert.equal(d.length,1680);
assert.ok(Math.min(...y)>17&&Math.max(...y)<234,'Unexpected blank frame');
assert.ok(d.slice(1).every(v=>v>.001),'Frozen frame');
console.log('Decoded',d.length,'frames. Minimum adjacent change',Math.min(...d.slice(1)));
const pcm=execFileSync('ffmpeg',['-v','error','-xerror','-i',master,'-vn','-ac','2','-ar','48000','-f','f32le','-'],{maxBuffer:14e6});
const signal=new Float32Array(pcm.buffer,pcm.byteOffset,pcm.length/4);
let peak=0,energy=0;
for(const p of signal){peak=Math.max(peak,Math.abs(p));energy+=p*p}
assert.ok(peak>.12&&peak<1,'Silent or clipped audio');
console.log('Audio peak',(20*Math.log10(peak)).toFixed(1),'dBFS, RMS',(10*Math.log10(energy/signal.length)).toFixed(1),'dBFS');
console.log('Verified',master,(+format.size/1048576).toFixed(1),'MiB,',Number(format.duration),'s');
