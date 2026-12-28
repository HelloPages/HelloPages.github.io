/** Lightweight WebGL2 weather and water optics compositor. */
const VERT = `#version 300 es
in vec2 p; out vec2 uv; void main(){uv=p*.5+.5; gl_Position=vec4(p,0.,1.);}`;
const FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D image; uniform vec2 resolution; uniform float time,strength,mode;
uniform vec4 water; uniform int protectCount; uniform vec4 protect[5];
const float TAU=6.28318530718;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float safe(vec2 q,vec4 r){
 vec2 delta=max(max(r.xy-q,q-r.xy-r.zw),vec2(0.));
 return smoothstep(0.,.067,length(delta*resolution)/min(resolution.x,resolution.y));
}
float flakeLayer(vec2 q,float rows,float phase,float speed,float size){
 vec2 grid=vec2(rows*resolution.x/resolution.y,rows);
 float wind=.28*sin(phase+q.y*3.)+.08*sin(phase*3.+q.y*5.);
 vec2 p=q*grid-vec2(wind,phase/TAU*rows*speed);
 vec2 cell=floor(p);cell.y=mod(cell.y,rows);
 vec2 seed=vec2(hash(cell+3.1),hash(cell+8.7));
 vec2 center=.22+.56*seed+.1*vec2(sin(phase*2.+seed.x*TAU),cos(phase+seed.y*TAU));
 vec2 d=fract(p)-center;
 float rad=(.026+.038*hash(cell+14.))*size;
 float v=dot(d,d)/(rad*rad);
 return (.61*exp(-v)+.32*exp(-v*3.)+.07*exp(-v*.18))*(.56+.44*seed.y);
}
float showers(vec2 q,float rows,float speed,float phase){
 vec2 grid=vec2(rows*resolution.x/resolution.y*3.,rows);
 vec2 p=vec2(q.x+q.y*.115,q.y)*grid-vec2(.04*sin(phase),phase/TAU*rows*speed);
 vec2 c=floor(p);c.y=mod(c.y,rows);
 vec2 d=fract(p)-vec2(.14+.72*hash(c+8.),.36+.28*hash(c+12.));
 float lengthScale=.09+.23*hash(c+22.);
 float softness=max(.016,grid.x/resolution.x*.56);
 float v=d.y/lengthScale;
 return exp(-d.x*d.x/(softness*softness))*smoothstep(-1.,.73,v)*(1.-smoothstep(.73,1.,v))*(.38+.62*hash(c+7.3));
}
vec4 lens(vec2 q,float phase,float rows,float speed){
 vec2 grid=vec2(rows*resolution.x/resolution.y,rows);
 vec2 p=q*grid;
 // A bead accelerates down the glass, then clings briefly. Columns are periodic.
 float seed=hash(vec2(floor(p.x),rows));
 float fall=phase*speed+seed*TAU;
 p.y-=rows*(fall-.87*sin(fall))/TAU;
 vec2 c=floor(p);c.y=mod(c.y,rows);
 vec2 d=fract(p)-(.28+.44*vec2(hash(c+1.1),hash(c+4.7)));
 float radius=.038+.135*pow(hash(c+5.3),2.);
 vec2 n=d/vec2(radius,radius*(1.08+.27*(1.-cos(fall))));
 float r=length(n);
 float body=1.-smoothstep(.77,1.,r);
 vec2 h=n-vec2(-.32,-.43);
 float glint=exp(-dot(h,h)*42.)+.42*exp(-pow(abs(r-.80)*10.,2.))*smoothstep(.14,.86,n.y);
 return vec4(n*body*radius/grid,glint*body,body);
}
void main(){
 vec2 q=vec2(uv.x,1.-uv.y),px=1./resolution;
 float phase=TAU*mod(time,12.)/12.;
 vec3 base=texture(image,uv).rgb;
 float mask=strength;
 for(int i=0;i<5;i++){if(i<protectCount)mask*=safe(q,protect[i]);}
 vec3 rgb=base;
 if(mode<.5){
  float flakes=flakeLayer(q,9.,phase,3.,1.4)+flakeLayer(q,14.,phase+1.2,2.,1.)*.90+flakeLayer(q,23.,phase+2.4,1.,.92)*.62;
  rgb=mix(base,vec3(.95,.98,1.),min(1.,flakes*1.4));
 }else if(mode<1.5){
  float rain=showers(q,7.,11.,phase)*.63+showers(q,12.,7.,phase+1.7)*.40+showers(q,17.,5.,phase+2.3)*.24;
  rgb=mix(base,vec3(.83,.92,1.),min(rain,.86));
 }else if(mode<2.5){
  float n=noise(q*vec2(4.,7.)+vec2(sin(phase),cos(phase))*.46);
  float n2=noise(q*vec2(9.,13.)+vec2(cos(phase),sin(phase))*.32);
  float n3=noise(q*vec2(18.,21.)+vec2(sin(phase*2.),cos(phase*2.))*.17);
  float fog=smoothstep(.32,.78,n*.60+n2*.29+n3*.11)*(.60+.40*sin(q.y*7.+phase));
  rgb=mix(base,vec3(.75,.84,.93),fog*.32);
 }else if(mode<3.5){
  vec4 bead=lens(q,phase,9.,1.)+lens(q,phase+1.7,18.,1.)*.75;
  vec2 off=bead.xy*vec2(-1.36,1.36);
  vec3 blurred=texture(image,clamp(uv+off,px,1.-px)).rgb;
  rgb=blurred*(1.-.14*bead.a)+vec3(.91,.97,1.)*bead.z;
 }else if(mode<4.5){
  vec2 p=(q-water.xy)/max(water.zw,vec2(.001));
  vec2 edge=min(p,1.-p);
  mask*=smoothstep(.0,.115,min(edge.x,edge.y));
  float wave=sin(p.x*24.+phase+sin(p.y*13.-phase))*sin(p.y*19.-phase*2.+sin(p.x*11.));
  float wave2=sin(p.x*39.-phase+p.y*28.)*sin(p.y*31.+phase);
  float ripple=wave*.62+wave2*.20;
  vec2 disp=vec2(cos(p.y*14.+phase),sin(p.x*12.-phase))*ripple*.0045;
  vec3 waterBase=texture(image,clamp(uv+disp,px,1.-px)).rgb;
  float ca=pow(max(0.,wave*.48+wave2*.25+.25),7.)*.42;
  float sparkle=pow(max(0.,sin(p.x*18.+phase+sin(p.y*15.))*sin(p.y*21.-phase)),9.)*.19;
  rgb=waterBase+vec3(.59,.87,.99)*(ca+sparkle);
 }else if(mode<5.5){
  vec2 p=q*vec2(27.*resolution.x/resolution.y,27.);
  vec2 c=floor(p),d=fract(p)-(.20+.60*vec2(hash(c+2.4),hash(c+7.9)));
  float tw=.5+.5*sin(phase*(1.+floor(hash(c)*3.))+hash(c+12.)*TAU);
  float seed=hash(c+21.);
  float star=exp(-dot(d,d)/(.001+.004*hash(c+17.)))*step(.58,seed);
  float glint=exp(-dot(d,d)*27.)*exp(-abs(d.x*d.y)*530.)*step(.92,seed);
  rgb=base+vec3(1.,.89,.69)*(star+glint*.75)*tw*(1.-smoothstep(.52,.92,q.y));
 }
 color=vec4(mix(base,rgb,mask),1.);
}
`;
const modes={snow:0,rain:1,mist:2,drops:3,pond:4,koi:4,sea:4,stars:5,none:6};
function shader(gl,type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);throw Error(gl.getShaderInfoLog(s));}return s;}
export function createOptics(){
 let canvas=null,gl=null,program=null,texture=null,buffer=null,fallbackCanvas=null,fallbackCtx=null,failed=false,lastSource=null,lastRevision,uniforms=null;
 function fallback(source,opts={}){
  const w=Math.max(1,source?.width|0),h=Math.max(1,source?.height|0);if(!source)return source;
  if(!fallbackCanvas)fallbackCanvas=document.createElement('canvas');if(fallbackCanvas.width!==w)fallbackCanvas.width=w;if(fallbackCanvas.height!==h)fallbackCanvas.height=h;
  fallbackCtx=fallbackCanvas.getContext('2d',{alpha:false});if(!fallbackCtx)return source;
  const c=fallbackCtx;c.drawImage(source,0,0,w,h);const effect=opts.effect||'none',strength=Math.max(0,Math.min(1,Number(opts.strength??.7)||0));
  if(!strength||effect==='none'||!['rain','snow','stars','mist','drops','sea','pond','koi'].includes(effect))return fallbackCanvas;
  const t=((Number(opts.time)||0)%12+12)%12,prot=(opts.protect||[]).slice(0,5);
  const allowed=(x,y)=>!prot.some(r=>x>=r.x*w&&x<=(r.x+r.w)*w&&y>=r.y*h&&y<=(r.y+r.h)*h);
  c.save();c.globalCompositeOperation='screen';
  if(effect==='drops'){
   for(let i=0;i<92;i++){
     const phase=t*Math.PI/6*(1+i%2)+i*2.37;
     const x=(i*.61437%1)*w,y=((phase-.88*Math.sin(phase))/(Math.PI*2)%1)*h;
     const radius=Math.max(1,Math.min(w,h)*(.004+.010*(i*.271%1)));
     if(!allowed(x,y))continue;
     c.save();c.globalCompositeOperation='source-over';c.globalAlpha=strength;
     c.beginPath();c.ellipse(x,y,radius,radius*1.3,0,0,Math.PI*2);c.clip();
     c.drawImage(source,x-radius*.65,y-radius*.85,radius*1.3,radius*1.7,x-radius,y-radius*1.3,2*radius,2.6*radius);
     const g=c.createRadialGradient(x-radius*.3,y-radius*.38,0,x,y,radius);
     g.addColorStop(0,'rgba(242,252,255,.9)');g.addColorStop(.22,'rgba(207,236,255,.1)');
     g.addColorStop(.8,'rgba(10,36,58,.23)');g.addColorStop(1,'rgba(221,239,255,.32)');
     c.fillStyle=g;c.fillRect(x-radius,y-radius*1.3,radius*2,radius*2.6);c.restore();
   }
  }else if(['sea','pond','koi'].includes(effect)){
   const r=opts.water||{x:0,y:0,w:1,h:1},x=r.x*w,y=r.y*h,bw=r.w*w,bh=r.h*h;
   c.beginPath();c.rect(x,y,bw,bh);c.clip();c.globalCompositeOperation='source-over';
   for(let i=0;i<60;i++){
     const v=i/60,dy=v*bh,phase=t*Math.PI/6,off=Math.sin(v*41+phase*2+Math.cos(v*15-phase));
     c.globalAlpha=strength*Math.sin(Math.PI*v)*.62;
     c.drawImage(source,x,y+dy,bw,bh/60+1,x+off*bw*.014,y+dy,bw,bh/60+1);
     c.globalAlpha*=.32*Math.pow(Math.abs(off),5);c.fillStyle='#c3ebff';
     c.fillRect(x+bw*(.06+((i*.71)%1)*.72)+off*bw*.018,y+dy,bw*.12,Math.max(1,bh/300));
   }
  }else if(effect==='snow'){
   for(let i=0;i<Math.max(34,Math.min(130,Math.round(w*h/1900)));i++){let sx=(i*73.17+19.1)%1,sy=(i*31.71+8.4)%1;let x=((sx*w+Math.sin(t*Math.PI/6+sy*6.28+i)*w*.025)%w+w)%w;let y=((sy*h+t/12*h*(1+i%3))%h+h)%h;if(!allowed(x,y))continue;let r=Math.max(1,(.8+((i*19)%5))*Math.max(1,w/480));c.globalAlpha=strength*(.32+(i%5)*.12);c.fillStyle=i%6===0?'#fff':'#dcecff';c.shadowColor='#c9e5ff';c.shadowBlur=r*3;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
  }else if(effect==='rain'){
   for(let i=0;i<Math.max(28,Math.min(120,Math.round(w*h/2300)));i++){let sx=(i*59.31+7.4)%1,sy=(i*23.77+11.2)%1;let x=(sx*w+Math.sin(t*Math.PI/6+sy*6.28)*w*.018+w)%w;let y=(sy*h+t/12*h*2)%h;if(!allowed(x,y))continue;let len=Math.max(8,h*(.035+(i%4)*.009));c.globalAlpha=strength*(.22+(i%4)*.09);c.strokeStyle=i%3?'#a9d4ef':'#e4f4ff';c.lineWidth=Math.max(1,w/550);c.shadowColor='#9bd0f3';c.shadowBlur=w/300;c.beginPath();c.moveTo(x,y);c.lineTo(x-w*.009,y+len);c.stroke();}
  }else if(effect==='stars'){
   for(let i=0;i<Math.max(24,Math.min(100,Math.round(w*h/2800)));i++){let x=((i*79.17+23.1)%1)*w,y=((i*37.73+5.2)%1)*h;if(!allowed(x,y))continue;let r=Math.max(1,w/700)*(1+(i%3)*.35);c.globalAlpha=strength*(.35+.65*(.5+.5*Math.sin(t*Math.PI/6+i*1.7)));c.fillStyle=i%4?'#fff0be':'#ffffff';c.shadowColor='#fff1bb';c.shadowBlur=r*5;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
  }else{
   c.globalCompositeOperation='source-over';for(let band=0;band<5;band++){let y=h*(.25+band*.15)+Math.sin(t*Math.PI/6+band*1.2)*h*.025;let grad=c.createLinearGradient(0,y-h*.12,0,y+h*.12);grad.addColorStop(0,'rgba(210,228,239,0)');grad.addColorStop(.5,`rgba(205,222,233,${.06*strength})`);grad.addColorStop(1,'rgba(210,228,239,0)');c.fillStyle=grad;c.fillRect(0,y-h*.12,w,h*.24);}
  }
  c.restore();c.globalAlpha=1;c.shadowBlur=0;
  for(const r of prot)c.drawImage(source,r.x*w,r.y*h,r.w*w,r.h*h,r.x*w,r.y*h,r.w*w,r.h*h);
  return fallbackCanvas;
 }
 function init(){if(gl||failed)return !!gl;try{canvas=document.createElement('canvas');gl=canvas.getContext('webgl2',{alpha:false,preserveDrawingBuffer:true,antialias:false,powerPreference:'low-power'});if(!gl)throw Error('WebGL2 unavailable');program=gl.createProgram();gl.attachShader(program,shader(gl,gl.VERTEX_SHADER,VERT));gl.attachShader(program,shader(gl,gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);uniforms=Object.fromEntries(['image','resolution','time','strength','mode','water','protectCount','protect[0]'].map(n=>[n,gl.getUniformLocation(program,n)]));buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(uniforms.image,0);return true;}catch(e){failed=true;gl=null;return false;}}
 function render(source,opts={}){if(!source)return source;if(!init())return fallback(source,opts);const w=Math.max(1,source.width|0),h=Math.max(1,source.height|0);if(!w||!h)return source;const resized=canvas.width!==w||canvas.height!==h;if(resized){canvas.width=w;canvas.height=h;lastSource=null;}gl.viewport(0,0,w,h);gl.useProgram(program);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);if(opts.revision===undefined||lastSource!==source||lastRevision!==opts.revision){gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);}catch{return fallback(source,opts);}lastSource=source;lastRevision=opts.revision;}
 gl.uniform2f(uniforms.resolution,w,h);gl.uniform1f(uniforms.time,Number.isFinite(opts.time)?opts.time:0);gl.uniform1f(uniforms.strength,Math.max(0,Math.min(1,Number(opts.strength??.7)||0)));gl.uniform1f(uniforms.mode,modes[opts.effect]??6);const wa=opts.water||{x:0,y:0,w:1,h:1};gl.uniform4f(uniforms.water,wa.x??0,wa.y??0,wa.w??1,wa.h??1);const list=(opts.protect||[]).slice(0,5);gl.uniform1i(uniforms.protectCount,list.length);const ps=new Float32Array(20);list.forEach((r,i)=>ps.set([r.x||0,r.y||0,r.w||0,r.h||0],i*4));gl.uniform4fv(uniforms['protect[0]'],ps);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(gl.getError()!==gl.NO_ERROR)return fallback(source,opts);return canvas;
 }
 function destroy(){if(gl){if(texture)gl.deleteTexture(texture);if(buffer)gl.deleteBuffer(buffer);if(program)gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext();}gl=program=texture=buffer=canvas=fallbackCanvas=fallbackCtx=uniforms=null;lastSource=null;lastRevision=undefined;failed=false;}
 return {render,destroy};
}
export default createOptics;
