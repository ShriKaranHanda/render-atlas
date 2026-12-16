// Generate the local picker with embedded thumbnails. Only the three MP4s
// need to stay alongside index.html.
import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

let page=readFileSync('films/player.html','utf8')
const files=Array.from(page.matchAll(/data-file="(.*?)"/g),m=>m[1])
assert.equal(files.length,3)
for(const [i,file] of files.entries()){
  const name='Showcase/'+file
  const {streams:[video,audio]}=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',name]))
  assert.equal(video.width,1920);assert.equal(video.height,1080)
  assert.equal(video.r_frame_rate,'60/1')
  assert.equal(video.codec_name,'h264');assert.equal(audio.codec_name,'aac')
  assert.equal(+audio.duration,+video.duration);assert.ok(+video.duration<=30)
  const image=execFileSync('ffmpeg',['-v','error','-ss',String([1.58,14.05,8.36][i]),'-i',name,'-frames:v','1',
    '-vf','scale=1280:720:flags=lanczos','-q:v','3','-f','image2pipe','-c:v','mjpeg','pipe:1'])
  page=page.replace('{{poster'+(i+1)+'}}','data:image/jpeg;base64,'+image.toString('base64'))
  console.log(file,video.nb_frames,'frames',Number(video.duration),'seconds')
}
writeFileSync('Showcase/index.html',page)
