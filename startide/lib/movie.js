import {Muxer,ArrayBufferTarget} from './vendor/mp4-muxer.js';
const sleep=ms=>new Promise(ok=>setTimeout(ok,ms));
const assertLive=s=>{if(s?.aborted)throw new DOMException('已取消','AbortError')};
export async function recordLoop({canvas,render,signal,onProgress=()=>{},fps=24,duration=12}){
 const {width,height}=canvas,N=fps*duration,bitrate=Math.round(Math.min(32000000,Math.max(3800000,width*height*5)));
 let config;
 if(globalThis.VideoEncoder&&globalThis.VideoFrame){
  for(const codec of ['avc1.420034','avc1.640033','avc1.42002a','avc1.42001f']){
   const option={codec,width,height,bitrate,framerate:fps,avc:{format:'avc'},latencyMode:'realtime'};
   if((await VideoEncoder.isConfigSupported(option).catch(()=>null))?.supported){config=option;break}
  }
 }
 if(config){
  const mux=new Muxer({target:new ArrayBufferTarget(),video:{codec:'avc',width,height},fastStart:'in-memory',firstTimestampBehavior:'offset'});
  let error;const enc=new VideoEncoder({output:(chunk,meta)=>{try{mux.addVideoChunk(chunk,meta)}catch(e){error=e}},error:e=>error=e});
  try{
   enc.configure(config);
   for(let i=0;i<N;i++){
    assertLive(signal);while(enc.encodeQueueSize>3&&!error){await sleep(8);assertLive(signal)}
    if(error)throw error;
    await render(i/fps);
    const start=Math.round(i*1e6/fps),v=new VideoFrame(canvas,{timestamp:start,duration:Math.round((i+1)*1e6/fps)-start});
    try{enc.encode(v,{keyFrame:i%(fps*2)===0})}finally{v.close()}
    if(i%4===0){onProgress(i/N);await sleep(0)}
   }
   await enc.flush();if(error)throw error;mux.finalize();assertLive(signal);onProgress(1);
   return {blob:new Blob([mux.target.buffer],{type:'video/mp4'}),ext:'mp4'};
  }catch(e){assertLive(signal);if(!globalThis.MediaRecorder)throw e}
  finally{if(enc.state!=='closed')enc.close()}
 }
 if(!globalThis.MediaRecorder||!canvas.captureStream)throw Error('此瀏覽器無法編碼影片，請改用最新版Chrome或下載圖片');
 const mimeType=['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8'].find(x=>MediaRecorder.isTypeSupported(x));
 if(!mimeType)throw Error('裝置沒有可用的影片編碼器');
 await render(0);const stream=canvas.captureStream(fps),chunks=[];
 let rec;
 try{
  rec=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:bitrate});let error;
  const done=new Promise(resolve=>{rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};rec.onerror=e=>{error=e.error;resolve()};rec.onstop=resolve});
  rec.start();const start=performance.now();let elapsed=0;
  do{assertLive(signal);if(error)throw error;await render(elapsed/1000);onProgress(elapsed/(duration*1000));await sleep(Math.max(1,1000/fps-4));elapsed=performance.now()-start}while(elapsed<duration*1000);
  rec.stop();await done;assertLive(signal);if(error||!chunks.length)throw error||Error('影片沒有產生畫面');
  return {blob:new Blob(chunks,{type:mimeType.split(';')[0]}),ext:mimeType.includes('mp4')?'mp4':'webm'};
 }finally{if(rec?.state==='recording')rec.stop();stream.getTracks().forEach(x=>x.stop())}
}
