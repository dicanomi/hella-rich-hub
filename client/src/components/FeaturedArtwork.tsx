import { useEffect, useRef, useState } from 'react';

const vertex = `attribute vec2 position; varying vec2 coord; void main(){coord=position*.5+.5;gl_Position=vec4(position,0.,1.);}`;
const fragment = `
precision highp float;
varying vec2 coord;
uniform sampler2D artwork;
uniform vec2 viewport;
uniform vec2 sourceSize;
uniform float phase;
float oval(vec2 uv,vec2 center,vec2 radius){return 1.-smoothstep(.72,1.15,length((uv-center)/radius));}
float hash(float n){return fract(sin(n*127.1)*43758.5453);}
void main(){
  float scale=max(viewport.x/sourceSize.x,viewport.y/sourceSize.y);
  vec2 scaled=sourceSize*scale;
  vec2 pixel=vec2(coord.x,1.-coord.y)*viewport;
  vec2 uv=(pixel+(scaled-viewport)*vec2(.5,.47))/scaled;
  float a=phase*6.28318530718;
  float mainForm=oval(uv,vec2(.653,.36),vec2(.145,.37));
  float leftForm=oval(uv,vec2(.441,.548),vec2(.088,.20));
  float smallForm=oval(uv,vec2(.841,.105),vec2(.048,.12));
  float rightForm=oval(uv,vec2(.936,.315),vec2(.092,.24));
  float lowForm=oval(uv,vec2(.817,.676),vec2(.103,.24));
  float ground=1.-smoothstep(.69,.82,uv.y);
  vec2 drift=vec2(0.);
  drift+=mainForm*vec2(.0096*sin(a),.0216*sin(a+.4));
  drift+=leftForm*vec2(.0132*sin(a+1.4),.0240*sin(a+2.));
  drift+=smallForm*vec2(.0120*sin(a+3.),.0204*sin(a+1.));
  drift+=rightForm*vec2(.0108*sin(a+2.),.0228*sin(a+3.));
  drift+=lowForm*vec2(.0120*sin(a+4.),.0192*sin(a+5.));
  vec2 sampleUV=uv-drift*ground;
  vec3 color=texture2D(artwork,clamp(sampleUV,vec2(0.),vec2(1.))).rgb;
  float shapes=max(max(mainForm,leftForm),max(max(smallForm,rightForm),lowForm));
  for(int i=0;i<42;i++){
    float seed=float(i)+1.;
    float life=fract(phase+hash(seed+11.));
    vec2 point=vec2(.025+.95*hash(seed),.025+.58*hash(seed+4.));
    point+=vec2(.006*sin(a+seed),-.075*life);
    float distance=length((uv-point)*sourceSize);
    float dot=1.-smoothstep(.6,2.4,distance);
    float fade=pow(sin(life*3.14159265),2.);
    color+=vec3(.68,.55,.36)*dot*fade*.42*(1.-shapes);
  }
  gl_FragColor=vec4(color,1.);
}`;

// The original artwork stays underneath as the loading/reduced-motion fallback.
export function FeaturedArtwork({ image, hovered }: { image: string; hovered: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(false);
    const surface=canvas.current,container=host.current;
    if(!surface||!container)return;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const gl=surface.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
    if(!gl)return;
    const compile=(type:number,source:string)=>{const shader=gl.createShader(type)!;gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null;}return shader;};
    const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);
    if(!vs||!fs){if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);return;}
    const program=gl.createProgram()!;gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);return;}
    gl.useProgram(program);
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    const position=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
    const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    const viewport=gl.getUniformLocation(program,'viewport'),sourceSize=gl.getUniformLocation(program,'sourceSize'),phase=gl.getUniformLocation(program,'phase');
    let visible=false,loaded=false,disposed=false,raf=0,last=0,elapsed=0;
    const img=new Image();
    const draw=(time:number)=>{
      raf=0;
      if(disposed||!loaded||!visible||document.hidden||motion.matches){last=0;return;}
      if(last&&time-last<32){raf=requestAnimationFrame(draw);return;}
      if(last)elapsed+=Math.min(time-last,100);
      last=time;
      const bounds=container.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,1.5);
      const width=Math.max(1,Math.round(bounds.width*ratio)),height=Math.max(1,Math.round(bounds.height*ratio));
      if(surface.width!==width||surface.height!==height){surface.width=width;surface.height=height;gl.viewport(0,0,width,height);}
      gl.uniform2f(viewport,width,height);gl.uniform1f(phase,(elapsed%18000)/18000);gl.drawArrays(gl.TRIANGLES,0,6);
      raf=requestAnimationFrame(draw);
    };
    const sync=()=>{
      cancelAnimationFrame(raf);raf=0;last=0;
      if(motion.matches){setReady(false);return;}
      if(loaded&&visible&&!document.hidden){setReady(true);raf=requestAnimationFrame(draw);}
    };
    img.onload=()=>{if(disposed)return;gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);gl.uniform2f(sourceSize,img.naturalWidth,img.naturalHeight);loaded=true;sync();};
    img.src=image;
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{threshold:.05});observer.observe(container);
    document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);
    const contextLost=(event:Event)=>{event.preventDefault();cancelAnimationFrame(raf);setReady(false);};surface.addEventListener('webglcontextlost',contextLost);
    return ()=>{disposed=true;cancelAnimationFrame(raf);img.onload=null;observer.disconnect();document.removeEventListener('visibilitychange',sync);motion.removeEventListener('change',sync);surface.removeEventListener('webglcontextlost',contextLost);gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);};
  },[image]);
  return <div ref={host} style={{position:'absolute',inset:0,opacity:hovered?.98:.9,transition:'opacity .3s ease'}} aria-hidden="true">
    <img className="hr-grid-hero__image" src={image} alt="" width={2041} height={770} loading="eager" decoding="async" fetchPriority="high" />
    <canvas ref={canvas} className="hr-grid-hero__image" style={{opacity:ready?1:0,pointerEvents:'none'}} />
  </div>;
}
