/* One shared, muted preview player. Original clips and still images are unchanged. */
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
    const entries=new WeakMap();let video=null,intent=null,active=null,generation=0,startTimer=null,releaseTimer=null,pauseTimer=null,displayed=null,cancelReveal=()=>{};
    const clearTimers=()=>{cancel(startTimer);cancel(releaseTimer);startTimer=releaseTimer=null;};
    const clearClasses=entry=>{if(entry)entry.box.classList.remove('is-loading','is-playing');};
    function release(){
      cancelReveal();cancelReveal=()=>{};cancel(pauseTimer);pauseTimer=null;displayed=null;
      cancel(releaseTimer);releaseTimer=null;
      if(!video)return;
      video.pause();clearClasses(active);active=null;
      if(video.getAttribute('src')){video.removeAttribute('src');video.load();}
      video.remove();
    }
    function stop(entry,immediate=false){
      if(entry!==intent&&entry!==active)return;
      generation++;cancelReveal();cancelReveal=()=>{};cancel(startTimer);startTimer=null;intent=null;
      const leaving=active,visible=leaving?.box.classList.contains('is-playing');
      clearClasses(leaving);active=null;
      if(leaving){
        cancel(pauseTimer);pauseTimer=null;
        if(immediate||!visible)video?.pause();
        else pauseTimer=later(()=>{pauseTimer=null;video?.pause();},120);
      }
      cancel(releaseTimer);
      if(immediate)release();else releaseTimer=later(release,400);
    }
    function stopAll(){generation++;clearTimers();intent=null;release();}
    function ensureVideo(){
      if(video)return video;
      video=doc.createElement('video');video.className='garment-turntable';
      video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true;video.preload='none';
      video.setAttribute('muted','');video.setAttribute('playsinline','');video.setAttribute('aria-hidden','true');
      video.addEventListener('error',()=>{if(video.error&&active)stop(active,true);});
      return video;
    }
    function begin(entry,request){
      startTimer=null;
      if(request!==generation||intent!==entry||doc.hidden||motion.matches||!entry.card.isConnected)return;
      // Finish the previous tile's fade before moving the single player.
      if(pauseTimer!==null&&displayed!==entry){startTimer=later(()=>begin(entry,request),30);return;}
      cancel(pauseTimer);pauseTimer=null;
      const v=ensureVideo(),resume=displayed===entry&&v.getAttribute('src')===entry.src&&v.readyState>=2;
      clearClasses(active);active=entry;
      if(!resume)displayed=null;
      if(!resume)v.poster=entry.box.querySelector('img')?.currentSrc||entry.box.querySelector('img')?.src||'';
      v.style.objectPosition=entry.footwear?'50% 100%':'50% 35%';
      if(!resume)entry.box.append(v);
      // Keep Safari's media surface active but nearly transparent while loading.
      // The unmodified still remains visible until a new frame is presented.
      if(!resume)entry.box.classList.add('is-loading');
      v.muted=true;
      if(v.getAttribute('src')!==entry.src){v.src=entry.src;v.load();}
      let play;
      try{play=v.play();}catch{stop(entry,true);return;}
      Promise.resolve(play).then(()=>{
        if(request!==generation||intent!==entry||active!==entry)return;
        if(doc.hidden||motion.matches||v.paused){stop(entry,true);return;}
        cancelReveal=afterFirstFrame(v,()=>{
          if(request!==generation||intent!==entry||active!==entry||v.paused)return;
          displayed=entry;entry.box.classList.remove('is-loading');entry.box.classList.add('is-playing');
        });
      }).catch(()=>{if(request===generation&&intent===entry)stop(entry,true);});
    }
    function start(entry,immediate){
      if(motion.matches||doc.hidden||!entry.card.isConnected||intent===entry)return;
      if(intent||active)stop(intent||active);
      clearTimers();intent=entry;const request=++generation;
      if(immediate||displayed===entry)begin(entry,request);else startTimer=later(()=>begin(entry,request),90);
    }
    const Observer=options.IntersectionObserver||IntersectionObserver;
    const observer=new Observer(changes=>{for(const change of changes){const e=entries.get(change.target);if(e&&!change.isIntersecting)stop(e,true);}});
    function attach(card,box,src,footwear=false){
      const entry={card,box,src,footwear,pointer:false};entries.set(card,entry);
      const enter=e=>{if(e.pointerType==='touch')return;entry.pointer=true;start(entry,false);};
      const leave=()=>{entry.pointer=false;if(!card.matches(':focus-visible'))stop(entry);};
      const focus=()=>start(entry,true),blur=()=>{if(!entry.pointer)stop(entry);};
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
