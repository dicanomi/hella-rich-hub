import { useEffect, useRef, useState } from 'react';
const base = `${import.meta.env.BASE_URL}hero-2027/`;
export function VideoHero() {
  const video = useRef<HTMLVideoElement>(null);
  const section = useRef<HTMLElement>(null);
  const [films, setFilms] = useState([{src:'film-1.mp4'}]);
  const [film, setFilm] = useState(0);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [hint, setHint] = useState(false);
  const [failed, setFailed] = useState(false);
  const manualPause = useRef(false);
  const entered = useRef(false);
  const inView = useRef(true);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const v = video.current!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    manualPause.current = reduce;
    setPaused(reduce);
    const play = () => {
      if (!entered.current || manualPause.current || document.hidden || !inView.current) return;
      v.play().catch(() => setPaused(true));
    };
    const enter = () => { entered.current = true; play(); setHint(true); timer = setTimeout(() => setHint(false), 2600); };
    const visibility = () => document.hidden ? v.pause() : play();
    const observer = new IntersectionObserver(([entry]) => { inView.current = entry.isIntersecting; if (!entry.isIntersecting) v.pause(); else play(); }, {threshold:.15});
    observer.observe(section.current!);
    window.addEventListener('hella:intro-complete', enter);
    document.addEventListener('visibilitychange', visibility);
    if (!document.querySelector('[aria-label="Welcome to hella.rich"]')) enter();
    fetch(`${base}films.json`).then(r => r.json()).then(setFilms).catch(() => {});
    return () => { clearTimeout(timer); observer.disconnect(); v.pause(); window.removeEventListener('hella:intro-complete', enter); document.removeEventListener('visibilitychange', visibility); };
  }, []);
  const next = () => {
    const v = video.current!;
    setReady(false); setFailed(false);
    const index = (film + 1) % films.length;
    setFilm(index);
    v.src = base + films[index].src;
    v.load();
    if (!manualPause.current) v.play().catch(() => setPaused(true));
  };
  return <section ref={section} className="hr-video-hero" aria-label="hella.rich film">
    <h1 className="hr-sr-only">hella.rich</h1>
    <video ref={video} src={base+'film-1.mp4'} poster={base+'poster.jpg'} muted={muted} loop playsInline preload="metadata" aria-label="hella.rich campaign film" onPlaying={() => {setReady(true); setPaused(false);}} onPause={() => setPaused(true)} onError={() => {setFailed(true);setPaused(true);}} className={ready?'is-ready':''}/>
    <img className="hr-hero-patch" src={base+'brand-patch.png'} alt="hella.rich. We want control. San Francisco, CA" />
    <button className={`hr-sound ${hint?'hr-sound-hint':''}`} aria-label={muted?'Turn sound on':'Turn sound off'} aria-pressed={!muted} onClick={() => { const v=video.current!; v.muted=!muted; setMuted(!muted);setHint(false); }}>SOUND <span>{muted?'OFF':'ON'}</span>{muted&&hint&&<span className="hr-sound-invite" aria-hidden="true">ON</span>}</button>
    <div className="hr-film-controls">
      <button onClick={() => { const v=video.current!; manualPause.current=!v.paused; if(v.paused){manualPause.current=false;v.play().catch(()=>setFailed(true));}else v.pause(); }} aria-label={paused?'Play film':'Pause film'}>{paused?'PLAY':'PAUSE'}</button>
      {films.length>1&&<button onClick={next} aria-label="Play next film">NEXT FILM</button>}
      {failed&&<span role="status">Film unavailable</span>}
    </div>
    <a href="#products" className="hr-scroll-cue" aria-label="Explore the apps"><img src={base+'scroll-cue.svg'} alt="" /></a>
  </section>;
}
