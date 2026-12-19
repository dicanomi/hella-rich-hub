import { useCallback, useEffect, useRef, useState } from 'react';
const base = `${import.meta.env.BASE_URL}hero-2027/`;
export function VideoHero() {
  const video = useRef<HTMLVideoElement>(null);
  const section = useRef<HTMLElement>(null);
  const staticCanvas = useRef<HTMLCanvasElement>(null);
  const [films, setFilms] = useState([{src:'film-1.mp4'}]);
  const [film, setFilm] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(.1);
  const [paused, setPaused] = useState(false);
  const [hint, setHint] = useState(false);
  const [failed, setFailed] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [timecode, setTimecode] = useState('00:00:00:00');
  const manualPause = useRef(false), entered = useRef(false), inView = useRef(true);
  const busy = useRef(false), sequence = useRef(0), minimumPassed = useRef(false), mediaReady = useRef(false);
  const transitionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const sound = useRef<AudioContext | null>(null);
  const filmGain = useRef<GainNode | null>(null);
  const prepareAudio = () => {
    sound.current ??= new AudioContext();
    return sound.current;
  };
  // Native media volume avoids routing desktop Safari films through an extra
  // resampler. Use gain routing only where the volume setter is unsupported.
  const prepareFilmAudio = () => {
    const v=video.current!;
    if(filmGain.current)return sound.current;
    v.volume=volume;
    if(Math.abs(v.volume-volume)<.01)return null;
    const ctx=prepareAudio(),source=ctx.createMediaElementSource(v);
    filmGain.current=ctx.createGain();filmGain.current.gain.value=volume;
    source.connect(filmGain.current).connect(ctx.destination);v.volume=1;
    return ctx;
  };
  const mutedRef=useRef(muted);mutedRef.current=muted;
  const resumePlayback = useCallback(() => {
    const v=video.current;
    if(!v || manualPause.current || !entered.current || !inView.current || document.hidden || busy.current)return;
    v.muted=mutedRef.current;
    if(!mutedRef.current && sound.current?.state==='suspended')sound.current.resume().catch(()=>{});
    v.play().catch(()=>setPaused(true));
  }, []);
  const touch = useRef<{x:number;y:number} | null>(null);
  const finish = useCallback(() => {
    if (!minimumPassed.current || !mediaReady.current) return;
    busy.current=false; setTransitioning(false);
    resumePlayback();
  }, [resumePlayback]);
  const tapeSound = () => {
    const ctx=sound.current;
    if(muted || volume<=0 || !ctx || (ctx && ctx.state!=='running')) return;
    const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.24),ctx.sampleRate), data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++) data[i]=(Math.random()*2-1)*.065;
    const source=ctx.createBufferSource(), gain=ctx.createGain(), filter=ctx.createBiquadFilter();
    source.buffer=buffer; filter.type='bandpass';filter.frequency.value=1800;filter.Q.value=.6;
    gain.gain.setValueAtTime(0,ctx.currentTime);gain.gain.linearRampToValueAtTime(volume,ctx.currentTime+.025);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.24);
    source.connect(filter).connect(gain).connect(ctx.destination);source.start();source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
  };
  const switchFilm = (direction:number) => {
    if(busy.current || films.length<2) return;
    const v=video.current!; busy.current=true;minimumPassed.current=false;mediaReady.current=false;
    const seconds=Math.floor(v.currentTime||0), frames=Math.floor(((v.currentTime||0)%1)*30);
    setTimecode([Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60,frames].map(n=>String(n).padStart(2,'0')).join(':'));
    v.pause();tapeSound();setTransitioning(true);setFailed(false);
    sequence.current=(sequence.current+direction+films.length)%films.length;setFilm(sequence.current);
    v.src=base+films[sequence.current].src;v.load();
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    transitionTimer.current=setTimeout(()=>{minimumPassed.current=true;finish();},reduced?0:1000);
  };
  const switchRef=useRef(switchFilm);switchRef.current=switchFilm;
  useEffect(() => {
    let hintTimer:ReturnType<typeof setTimeout>;
    let disposed=false;
    const v=video.current!;
    manualPause.current=matchMedia('(prefers-reduced-motion: reduce)').matches;
    setPaused(manualPause.current);
    const play=resumePlayback;
    const enter=()=>{
      entered.current=true;setHint(true);hintTimer=setTimeout(()=>setHint(false),8000);
      if(manualPause.current){v.muted=true;setMuted(true);return;}
      const fallback=()=>{if(disposed)return;v.muted=true;mutedRef.current=true;setMuted(true);if(inView.current&&!document.hidden)v.play().catch(()=>setPaused(true));};
      try{
        const ctx=prepareFilmAudio();v.muted=false;mutedRef.current=false;
        // Tape effects are optional; their audio context must not gate film audio.
        prepareAudio().resume().catch(()=>{});
        const resume=ctx?.resume().catch(()=>{});
        Promise.allSettled([v.play(),Promise.race([resume,new Promise(resolve=>setTimeout(resolve,350))])]).then(([result])=>{
          if(disposed)return;
          if(result.status==='rejected'||(ctx && ctx.state!=='running'))fallback();else setMuted(false);
        });
      }catch{fallback();}
    };
    const visibility=()=>document.hidden?v.pause():play();
    const chatVisibility=()=>{document.documentElement.classList.toggle('hr-catalog-reached',section.current!.getBoundingClientRect().bottom<=1);};
    chatVisibility();window.addEventListener('scroll',chatVisibility,{passive:true});window.addEventListener('resize',chatVisibility);
    const observer=new IntersectionObserver(([entry])=>{inView.current=entry.isIntersecting;document.documentElement.classList.toggle('hr-hero-visible',entry.isIntersecting);if(!entry.isIntersecting)v.pause();else play();},{threshold:.15});
    observer.observe(section.current!);
    const key=(e:KeyboardEvent)=>{
      const target=e.target as HTMLElement;
      if(!entered.current||!inView.current||e.altKey||e.ctrlKey||e.metaKey||target.closest('input,textarea,select,[contenteditable="true"],[role="dialog"],[aria-label="hella.chat"]'))return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();switchRef.current(e.key==='ArrowRight'?1:-1);}
    };
    window.addEventListener('keydown',key);window.addEventListener('hella:intro-complete',enter);document.addEventListener('visibilitychange',visibility);
    if(!document.querySelector('[aria-label="Welcome to hella.rich"]'))enter();
    const abort=new AbortController();fetch(base+'films.json',{signal:abort.signal}).then(r=>r.json()).then(setFilms).catch(()=>{});
    return()=>{disposed=true;window.removeEventListener('scroll',chatVisibility);window.removeEventListener('resize',chatVisibility);document.documentElement.classList.remove('hr-catalog-reached');document.documentElement.classList.remove('hr-hero-visible');abort.abort();clearTimeout(hintTimer);clearTimeout(transitionTimer.current);observer.disconnect();v.pause();sound.current?.close();window.removeEventListener('keydown',key);window.removeEventListener('hella:intro-complete',enter);document.removeEventListener('visibilitychange',visibility);};
  }, []);
  useEffect(()=>{
    if(!transitioning || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const canvas=staticCanvas.current!, ctx=canvas.getContext('2d');if(!ctx)return;
    canvas.width=Math.min(640,Math.max(160,Math.round(section.current!.clientWidth/2)));canvas.height=Math.min(720,Math.max(160,Math.round(section.current!.clientHeight/2)));
    const w=canvas.width,h=canvas.height;let frame=0,last=0;const start=performance.now();
    const paint=(now:number)=>{
      if(now-last>40){last=now;const t=(now-start)/1000;const image=ctx.createImageData(w,h);
        for(let y=0;y<h;y++){
          const ripple=Math.sin(y*.11-t*18)*Math.sin(y*.037+t*7);
          const band=Math.max(0,1-Math.abs(y-((t*h*.8)%(h+30)-15))/12);
          for(let x=0;x<w;x++){const i=(y*w+x)*4;const grit=Math.random();const value=Math.min(175,grit*48+band*grit*100+(Math.sin(x*.12+ripple*9)> .8?12:0));image.data[i]=image.data[i+1]=image.data[i+2]=value;image.data[i+3]=255;}
        }ctx.putImageData(image,0,0);
      }frame=requestAnimationFrame(paint);
    };frame=requestAnimationFrame(paint);return()=>cancelAnimationFrame(frame);
  },[transitioning]);
  const toggleSound=()=>{
    if(muted){prepareFilmAudio()?.resume().catch(()=>{});prepareAudio().resume().catch(()=>{});}
    const next=!muted;mutedRef.current=next;video.current!.muted=next;setMuted(next);setHint(false);
  };
  const changeVolume=(delta:number)=>{const next=Math.max(0,Math.min(1,Math.round((volume+delta)*10)/10));if(filmGain.current)filmGain.current.gain.value=next;else video.current!.volume=next;setVolume(next);};
  const togglePause=()=>{const v=video.current!;if(busy.current){manualPause.current=!manualPause.current;setPaused(manualPause.current);return;}if(v.paused){manualPause.current=false;if(!busy.current)v.play().catch(()=>setFailed(true));}else{manualPause.current=true;v.pause();}};
  return <section ref={section} className="hr-video-hero" aria-label="hella.rich film"
    onPointerDown={e=>{if(!e.isPrimary||(e.target as HTMLElement).closest('button,a'))return;touch.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId);}}
    onPointerCancel={()=>{touch.current=null;}} onPointerUp={e=>{const start=touch.current;touch.current=null;if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)switchFilm(dx<0?1:-1);}}>
    <h1 className="hr-sr-only">hella.rich</h1>
    <video ref={video} src={base+'film-1.mp4'} poster={base+'poster.jpg'} muted={muted} playsInline preload="metadata" aria-label="hella.rich campaign film"
      onLoadedMetadata={()=>{video.current!.volume=filmGain.current?1:volume;}}
      onCanPlay={()=>{mediaReady.current=true;finish();}}
      onEnded={()=>switchFilm(1)} onPlaying={()=>setPaused(false)} onPause={()=>{if(!busy.current)setPaused(true);}}
      onError={()=>{busy.current=false;clearTimeout(transitionTimer.current);setTransitioning(false);setFailed(true);setPaused(true);}}/>
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{position:'absolute'}}><defs><filter id="hr-vhs-color" x="-2%" y="-2%" width="104%" height="104%" colorInterpolationFilters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="red"/><feOffset in="red" dx="1.25" result="red-shift"/><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0" result="cyan"/><feBlend in="red-shift" in2="cyan" mode="screen"/></filter></defs></svg>
    <div className="hr-film-grain" aria-hidden="true" />
    <div className="hr-film-scanlines" aria-hidden="true" />
    <div className="hr-film-drift" aria-hidden="true" />
    <div className={`hr-vhs ${transitioning?'is-active':''}`} aria-hidden="true"><canvas ref={staticCanvas} width="240" height="160" className="hr-vhs-static"/><div className="hr-vhs-status">PLAY ▷<br/>SP</div><div className="hr-vhs-code">{timecode}</div><div className="hr-vhs-tracking"/></div>
    <a className="hr-hero-patch" href={import.meta.env.BASE_URL} aria-label="Refresh hella.rich homepage"><img src={base+'brand-patch.png'} alt="hella.rich. We want control. San Francisco, CA" /></a>
    <div className="hr-film-controls" role="group" aria-label="Film playback">
      <button className="hr-pause" onClick={togglePause} aria-label={paused?'Play film':'Pause film'}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">{paused?<path d="M5 3 13 8 5 13Z" fill="currentColor"/>:<path d="M4 3h3v10H4zm5 0h3v10H9z" fill="currentColor"/>}</svg></button>
      <button onClick={()=>switchFilm(-1)} aria-label="Play previous film" disabled={transitioning||films.length<2}>PREV</button>
      <button onClick={()=>switchFilm(1)} aria-label="Play next film" disabled={transitioning||films.length<2}>NEXT</button>
      <button className={hint&&!muted?'hr-sound-hint':''} aria-label={muted?'Turn sound on':'Turn sound off'} aria-pressed={!muted} onClick={toggleSound}>SOUND {muted?'ON':'OFF'}</button>
      <button onClick={()=>changeVolume(-.1)} aria-label="Decrease film volume" disabled={volume===0}>−</button>
      <output aria-label="Film volume">{Math.round(volume*100)}%</output>
      <button onClick={()=>changeVolume(.1)} aria-label="Increase film volume" disabled={volume===1}>+</button>
    </div>
    {failed&&<div className="hr-film-error" role="status">Film unavailable. Try the next film.</div>}
    <span className="hr-sr-only" role="status">Film {film+1} of {films.length}</span>
    <a href="#products" className="hr-scroll-cue" aria-label="Explore the apps"><img src={base+'scroll-cue.svg'} alt="" /></a>
  </section>;
}
