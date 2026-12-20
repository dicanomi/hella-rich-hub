/* Bounded preview players: one incoming and one outgoing fade. Original media is unchanged. */
(function(root){
  'use strict';
  // Wait for a presented frame, not just a resolved play() request.
  function afterFirstFrame(video,ready){
    let cancelled=false,id;
    if(video.requestVideoFrameCallback){
      id=video.requestVideoFrameCallback(()=>{if(!cancelled)ready();});
      return ()=>{cancelled=true;video.cancelVideoFrameCallback?.(id);};
    }
    const raf=typeof requestAnimationFrame==='function'?requestAnimationFrame:fn=>setTimeout(fn,16);
    id=raf(()=>{if(!cancelled)id=raf(()=>{if(!cancelled)ready();});});
    return ()=>{cancelled=true;};
  }
  function create(options={}){
    const doc=options.document||document,motion=options.motion||matchMedia('(prefers-reduced-motion: reduce)');
    const later=options.setTimeout||setTimeout,cancel=options.clearTimeout||clearTimeout;
    const entries=new WeakMap(),players=[];let intent=null,active=null,retiring=null;
    const clearClasses=entry=>entry?.box.classList.remove('is-loading','is-playing');
    const clearTimers=p=>{cancel(p.pauseTimer);cancel(p.releaseTimer);p.pauseTimer=p.releaseTimer=null;p.cancelReveal();p.cancelReveal=()=>{};};
    function release(p){
      if(!p)return;
      clearTimers(p);p.version++;p.video.pause();clearClasses(p.entry);
      if(p.video.getAttribute('src')){p.video.removeAttribute('src');p.video.load();}
      p.video.remove();p.entry=null;p.shown=false;
      if(active===p)active=null;if(retiring===p)retiring=null;
    }
    function stop(entry,immediate=false){
      if(intent===entry)intent=null;
      if(active?.entry!==entry){if(immediate&&retiring?.entry===entry)release(retiring);return;}
      const p=active;active=null;p.version++;p.cancelReveal();p.cancelReveal=()=>{};
      clearClasses(entry);
      if(immediate||!p.shown){release(p);return;}
      // One outgoing fade may overlap the new incoming player, never a backlog.
      if(retiring&&retiring!==p)release(retiring);
      retiring=p;
      p.pauseTimer=later(()=>{p.pauseTimer=null;p.video.pause();},120);
      p.releaseTimer=later(()=>release(p),400);
    }
    function stopAll(){intent=null;players.forEach(release);}
    function acquire(){
      let p=players.find(p=>!p.entry);
      if(p)return p;
      if(players.length===2){release(retiring);return players.find(p=>!p.entry);}
      const v=doc.createElement('video');v.className='garment-turntable';
      v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.preload='none';
      v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');
      p={video:v,entry:null,shown:false,version:0,pauseTimer:null,releaseTimer:null,cancelReveal:()=>{}};
      v.addEventListener('error',()=>{if(v.error&&p.entry)stop(p.entry,true);});
      players.push(p);return p;
    }
    function start(entry){
      if(motion.matches||doc.hidden||!entry.card.isConnected||intent===entry)return;
      const returning=retiring?.entry===entry?retiring:null;if(returning)retiring=null;
      if(active)stop(active.entry);
      intent=entry;
      const warm=returning&&returning.video.getAttribute('src')===entry.src&&returning.video.readyState>=2;
      if(returning&&!warm)release(returning);
      const p=warm?returning:acquire();
      clearTimers(p);active=p;p.entry=entry;const request=++p.version,v=p.video;
      if(!warm){p.shown=false;v.poster=entry.box.querySelector('img')?.currentSrc||entry.box.querySelector('img')?.src||'';entry.box.append(v);}
      // No hover timer: start loading/play immediately, reveal a presented frame.
      if(!warm||v.paused)entry.box.classList.add('is-loading');
      v.muted=true;
      if(v.getAttribute('src')!==entry.src){v.src=entry.src;v.load();}
      let play;try{play=v.play();}catch{stop(entry,true);return;}
      Promise.resolve(play).then(()=>{
        if(request!==p.version||active!==p||intent!==entry)return;
        if(doc.hidden||motion.matches||v.paused){stop(entry,true);return;}
        p.cancelReveal=afterFirstFrame(v,()=>{
          if(request!==p.version||active!==p||intent!==entry||v.paused)return;
          p.shown=true;entry.box.classList.remove('is-loading');entry.box.classList.add('is-playing');
        });
      }).catch(()=>{if(request===p.version&&active===p)stop(entry,true);});
    }
    const Observer=options.IntersectionObserver||IntersectionObserver;
    const observer=new Observer(changes=>{for(const change of changes){const e=entries.get(change.target);if(e&&!change.isIntersecting)stop(e,true);}});
    function attach(card,box,src){
      const entry={card,box,src,pointer:false};entries.set(card,entry);
      const enter=e=>{if(e.pointerType==='touch')return;entry.pointer=true;start(entry);};
      const leave=()=>{entry.pointer=false;if(!card.matches(':focus-visible'))stop(entry);};
      const focus=()=>start(entry),blur=()=>{if(!entry.pointer)stop(entry);};
      card.addEventListener('pointerenter',enter);card.addEventListener('pointerleave',leave);card.addEventListener('focus',focus);card.addEventListener('blur',blur);
      observer.observe(card);let disposed=false;
      card.stopTurntable=()=>{if(disposed)return;disposed=true;stop(entry,true);observer.unobserve(card);entries.delete(card);card.removeEventListener('pointerenter',enter);card.removeEventListener('pointerleave',leave);card.removeEventListener('focus',focus);card.removeEventListener('blur',blur);};
    }
    const visibility=()=>{if(doc.hidden)stopAll();},reduce=()=>{if(motion.matches)stopAll();};
    doc.addEventListener('visibilitychange',visibility);motion.addEventListener('change',reduce);
    return {attach,stopAll,destroy(){stopAll();observer.disconnect();doc.removeEventListener('visibilitychange',visibility);motion.removeEventListener('change',reduce);}};
  }
  root.ShopHoverPlayer={create,afterFirstFrame};
})(typeof window==='undefined'?globalThis:window);
