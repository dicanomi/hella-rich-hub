const tapeTimecode = (seconds: number) => {
  const whole = Math.max(0, Math.floor(seconds));
  return [Math.floor(whole / 3600), Math.floor(whole / 60) % 60, whole % 60].map(n => String(n).padStart(2, "0")).join(":");
};
import { FilmQueue } from "./filmQueue";
import { flushSync } from "react-dom";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
const base = `${import.meta.env.BASE_URL}hero-2027/`;
type HeroFilm = { src: string; objectPosition?: string };
export function VideoHero({ active = true }: { active?: boolean }) {
  const activeRef = useRef(active);
  activeRef.current = active;
  const [mobileStart] = useState(
    () =>
      matchMedia("(max-width: 767px), (hover: none) and (pointer: coarse)")
        .matches
  );
  const [awaitingPlay, setAwaitingPlay] = useState(mobileStart);
  const video = useRef<HTMLVideoElement>(null);
  const section = useRef<HTMLElement>(null);
  const staticCanvas = useRef<HTMLCanvasElement>(null);
  const queue = useRef<FilmQueue | null>(null);
  const [films, setFilms] = useState<HeroFilm[]>([{ src: "film-1-balanced.mp4" }]);
  const [film, setFilm] = useState(0);
  const [muted, setMuted] = useState(mobileStart);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [volume, setVolume] = useState(0.1);
  const [paused, setPaused] = useState(mobileStart);
  const [hint, setHint] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const handingOff = useRef(false);
  const frameCallback = useRef<number | null>(null);
  const sourceFrame = useRef<number | null>(null);
  const revealFrame = useRef<number | null>(null);
  const revealing = useRef(false);
  const frameFallback = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );
  const [transitioning, setTransitioning] = useState(false);
  const [timecode, setTimecode] = useState("00:00:00");
  const tapeBase = useRef(0);
  const tapeTransition = useRef({ from: 0, started: 0, next: 0 });
  const manualPause = useRef(false),
    entered = useRef(false),
    inView = useRef(true);
  const busy = useRef(false),
    sequence = useRef(0),
    minimumPassed = useRef(false),
    mediaReady = useRef(false);
  const transitionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );
  const sound = useRef<AudioContext | null>(null);
  const filmGain = useRef<GainNode | null>(null);
  const selectedVolume = useRef(0.1);
  const scrollLevel = useRef(1);
  const volumeFrame = useRef<number | null>(null);
  const sizeVideo = useCallback(() => {
    const v = video.current,
      hero = section.current;
    if (!v || !hero) return;
    const width = hero.clientWidth,
      height = hero.clientHeight;
    // Pin the native media layer to pixels before metadata/source changes.
    // Its presentation box must not depend on a film's intrinsic dimensions.
    v.style.width = `${width}px`;
    v.style.height = `${height}px`;
  }, []);
  const applyVolume = useCallback(() => {
    const level = selectedVolume.current * scrollLevel.current;
    if (filmGain.current) filmGain.current.gain.value = level;
    else if (video.current) video.current.volume = level;
  }, []);
  const fadeScrollAudio = useCallback(
    (target: number, after?: () => void) => {
      if (volumeFrame.current !== null)
        cancelAnimationFrame(volumeFrame.current);
      const from = scrollLevel.current;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 280);
        const eased = t * t * (3 - 2 * t);
        scrollLevel.current = from + (target - from) * eased;
        applyVolume();
        if (t < 1) volumeFrame.current = requestAnimationFrame(tick);
        else {
          volumeFrame.current = null;
          after?.();
        }
      };
      if (Math.abs(from - target) < 0.001) {
        scrollLevel.current = target;
        applyVolume();
        volumeFrame.current = null;
        after?.();
      } else volumeFrame.current = requestAnimationFrame(tick);
    },
    [applyVolume]
  );
  const prepareAudio = () => {
    sound.current ??= new AudioContext();
    return sound.current;
  };
  // Native media volume avoids routing desktop Safari films through an extra
  // resampler. Use gain routing only where the volume setter is unsupported.
  const prepareFilmAudio = () => {
    const v = video.current!;
    if (filmGain.current) return sound.current;
    v.volume = volume;
    if (Math.abs(v.volume - volume) < 0.01) {
      applyVolume();
      return null;
    }
    const ctx = prepareAudio(),
      source = ctx.createMediaElementSource(v);
    filmGain.current = ctx.createGain();
    filmGain.current.gain.value = volume * scrollLevel.current;
    source.connect(filmGain.current).connect(ctx.destination);
    v.volume = 1;
    return ctx;
  };
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const playFilm = useCallback(async () => {
    if (!activeRef.current) return;
    const v = video.current!;
    try {
      await v.play();
    } catch (error) {
      if ((error as DOMException).name !== "NotAllowedError" || v.muted)
        throw error;
      v.muted = true;
      mutedRef.current = true;
      setMuted(true);
      setAutoplayBlocked(true);
      await v.play();
    }
  }, []);
  const resumePlayback = useCallback(() => {
    const v = video.current;
    if (
      !v ||
      !activeRef.current ||
      manualPause.current ||
      !entered.current ||
      !inView.current ||
      document.hidden ||
      busy.current
    )
      return;
    v.muted = mutedRef.current;
    fadeScrollAudio(1);
    if (!mutedRef.current && sound.current?.state === "suspended")
      sound.current.resume().catch(() => {});
    playFilm().catch(() => setPaused(true));
  }, [playFilm, fadeScrollAudio]);
  useEffect(() => {
    inView.current = active;
    if (!active) {
      fadeScrollAudio(0, () => { if (!activeRef.current) video.current?.pause(); });
    } else {
      resumePlayback();
    }
  }, [active, fadeScrollAudio, resumePlayback]);
  const suppressGestureClick = useRef(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const finish = useCallback(() => {
    if (
      !minimumPassed.current ||
      !mediaReady.current ||
      !busy.current ||
      handingOff.current
    )
      return;
    handingOff.current = true;
    const v = video.current!;
    const reveal = () => {
      if (revealing.current) return;
      revealing.current = true;
      clearTimeout(frameFallback.current);
      if (frameCallback.current !== null)
        v.cancelVideoFrameCallback?.(frameCallback.current);
      frameCallback.current = null;
      sizeVideo();
      v.style.visibility = "";
      // Composite the incoming film at its final cover size behind the static.
      // A decoded frame alone does not mean Safari has sized its video layer.
      v.getBoundingClientRect();
      revealFrame.current = requestAnimationFrame(() => {
        revealFrame.current = requestAnimationFrame(() => {
          revealFrame.current = null;
          revealing.current = false;
          busy.current = false;
          handingOff.current = false;
          const clock = tapeTransition.current;
          tapeBase.current = clock.next === 0 ? 0 : clock.from + (performance.now() - clock.started) / 1000;
          setTimecode(tapeTimecode(tapeBase.current + v.currentTime));
          setTransitioning(false);
        });
      });
    };
    if (
      manualPause.current ||
      !activeRef.current ||
      !entered.current ||
      !inView.current ||
      document.hidden
    ) {
      frameFallback.current = setTimeout(reveal, 0);
      return;
    }
    v.muted = mutedRef.current;
    fadeScrollAudio(1);
    if (!mutedRef.current && sound.current?.state === "suspended")
      sound.current.resume().catch(() => {});
    if (typeof v.requestVideoFrameCallback === "function") {
      frameCallback.current = v.requestVideoFrameCallback(reveal);
      playFilm()
        .then(() => {
          if (busy.current)
            frameFallback.current = setTimeout(() => {
              if (v.readyState >= 2) reveal();
            }, 125);
        })
        .catch(() => {
          setPaused(true);
          reveal();
        });
    } else {
      playFilm()
        .then(() => {
          frameFallback.current = setTimeout(reveal, 50);
        })
        .catch(() => {
          setPaused(true);
          reveal();
        });
    }
  }, [playFilm, fadeScrollAudio, sizeVideo]);
  const tapeSound = () => {
    const ctx = sound.current;
    if (muted || volume <= 0 || !ctx || (ctx && ctx.state !== "running"))
      return;
    const buffer = ctx.createBuffer(
        1,
        Math.floor(ctx.sampleRate * 0.24),
        ctx.sampleRate
      ),
      data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++)
      data[i] = (Math.random() * 2 - 1) * 0.065;
    const source = ctx.createBufferSource(),
      gain = ctx.createGain(),
      filter = ctx.createBiquadFilter();
    source.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.value = 1800;
    filter.Q.value = 0.6;
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(
      volume * scrollLevel.current,
      ctx.currentTime + 0.025
    );
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
    source.onended = () => {
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  };
  const switchFilm = (direction: number) => {
    if (awaitingPlay || busy.current || films.length < 2) return;
    if (!activeRef.current) return;
    if (!queue.current || queue.current.count !== films.length)
      queue.current = new FilmQueue(films.length);
    const nextIndex =
      direction > 0 ? queue.current.next() : queue.current.previous();
    if (nextIndex === sequence.current) return;
    const v = video.current!;
    busy.current = true;
    handingOff.current = false;
    minimumPassed.current = false;
    mediaReady.current = false;
    v.removeAttribute("poster");
    tapeTransition.current = { from: tapeBase.current + (v.currentTime || 0), started: performance.now(), next: nextIndex };
    setTimecode(tapeTimecode(tapeTransition.current.from));
    // Start from an empty black cover, never the last transition's canvas.
    const canvas = staticCanvas.current;
    if (canvas)
      canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    flushSync(() => {
      setTransitioning(true);
      setFailed(false);
    });
    v.style.visibility = "hidden";
    v.pause();
    tapeSound();
    sequence.current = nextIndex;
    setFilm(sequence.current);
    // Safari's media compositor can outpace a DOM commit. Give the opaque cover
    // a complete paint before touching the decoder's source.
    sourceFrame.current = requestAnimationFrame(() => {
      sourceFrame.current = requestAnimationFrame(() => {
        sourceFrame.current = null;
        sizeVideo();
        v.src = base + films[nextIndex].src;
        v.load();
      });
    });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    transitionTimer.current = setTimeout(
      () => {
        minimumPassed.current = true;
        finish();
      },
      reduced ? 0 : 1000
    );
  };
  const switchRef = useRef(switchFilm);
  switchRef.current = switchFilm;
  useEffect(() => {
    let hintTimer: ReturnType<typeof setTimeout>;
    let disposed = false;
    const v = video.current!;
    sizeVideo();
    const sizeObserver = new ResizeObserver(sizeVideo);
    sizeObserver.observe(section.current!);
    if (!mobileStart && !v.getAttribute("src")) v.src = base + "film-1-balanced.mp4";
    manualPause.current =
      mobileStart || matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPaused(manualPause.current);
    const play = resumePlayback;
    const enter = () => {
      entered.current = true;
      if (!activeRef.current) return;
      setHint(true);
      hintTimer = setTimeout(() => setHint(false), 8000);
      if (manualPause.current) {
        v.muted = true;
        setMuted(true);
        return;
      }
      const fallback = () => {
        if (disposed) return;
        v.muted = true;
        mutedRef.current = true;
        setMuted(true);
        setAutoplayBlocked(true);
        if (inView.current && !document.hidden)
          v.play().catch(() => setPaused(true));
      };
      try {
        const ctx = prepareFilmAudio();
        v.muted = false;
        mutedRef.current = false;
        // Tape effects are optional; their audio context must not gate film audio.
        prepareAudio()
          .resume()
          .catch(() => {});
        const resume = ctx?.resume().catch(() => {});
        Promise.allSettled([
          v.play(),
          Promise.race([
            resume,
            new Promise(resolve => setTimeout(resolve, 350)),
          ]),
        ]).then(([result]) => {
          if (disposed) return;
          if (result.status === "rejected" || (ctx && ctx.state !== "running"))
            fallback();
          else setMuted(false);
        });
      } catch {
        fallback();
      }
    };
    const visibility = () => {
      if (document.hidden) {
        v.pause();
        if (volumeFrame.current !== null)
          cancelAnimationFrame(volumeFrame.current);
        volumeFrame.current = null;
        scrollLevel.current = 0;
        applyVolume();
      } else if (
        busy.current &&
        handingOff.current &&
        !manualPause.current &&
        inView.current
      ) {
        fadeScrollAudio(1);
        playFilm().catch(() => setPaused(true));
      } else play();
    };
    const chatVisibility = () => {
      document.documentElement.classList.toggle(
        "hr-catalog-reached",
        section.current!.getBoundingClientRect().bottom <= 1
      );
    };
    chatVisibility();
    window.addEventListener("scroll", chatVisibility, { passive: true });
    window.addEventListener("resize", chatVisibility);
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = activeRef.current && entry.isIntersecting && entry.intersectionRatio >= 0.15;
        inView.current = visible;
        document.documentElement.classList.toggle("hr-hero-visible", visible);
        if (!visible)
          fadeScrollAudio(0, () => {
            if (!inView.current) v.pause();
          });
        else play();
      },
      { threshold: 0.15 }
    );
    observer.observe(section.current!);
    const key = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        !entered.current ||
        !inView.current ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        target.closest(
          'input,textarea,select,[contenteditable="true"],[role="dialog"],[aria-label="hella.chat"]'
        )
      )
        return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        switchRef.current(e.key === "ArrowRight" ? 1 : -1);
      }
    };
    window.addEventListener("keydown", key);
    window.addEventListener("hella:intro-complete", enter);
    document.addEventListener("visibilitychange", visibility);
    if (!document.querySelector('[aria-label="Welcome to hella.rich"]'))
      enter();
    const abort = new AbortController();
    fetch(base + "films.json", { signal: abort.signal })
      .then(r => r.json())
      .then(setFilms)
      .catch(() => {});
    return () => {
      disposed = true;
      sizeObserver.disconnect();
      if (volumeFrame.current !== null)
        cancelAnimationFrame(volumeFrame.current);
      window.removeEventListener("scroll", chatVisibility);
      window.removeEventListener("resize", chatVisibility);
      document.documentElement.classList.remove("hr-catalog-reached");
      document.documentElement.classList.remove("hr-hero-visible");
      clearTimeout(frameFallback.current);
      if (sourceFrame.current !== null)
        cancelAnimationFrame(sourceFrame.current);
      if (revealFrame.current !== null)
        cancelAnimationFrame(revealFrame.current);
      if (frameCallback.current !== null)
        v.cancelVideoFrameCallback?.(frameCallback.current);
      abort.abort();
      clearTimeout(hintTimer);
      clearTimeout(transitionTimer.current);
      observer.disconnect();
      v.pause();
      sound.current?.close();
      window.removeEventListener("keydown", key);
      window.removeEventListener("hella:intro-complete", enter);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  useLayoutEffect(() => {
    if (
      !transitioning ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const canvas = staticCanvas.current!,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = Math.min(
      640,
      Math.max(160, Math.round(section.current!.clientWidth / 2))
    );
    canvas.height = Math.min(
      720,
      Math.max(160, Math.round(section.current!.clientHeight / 2))
    );
    const w = canvas.width,
      h = canvas.height;
    let frame = 0,
      last = -Infinity;
    const start = performance.now();
    const image = ctx.createImageData(w, h);
    const paint = (now: number) => {
      if (now - last > 40) {
        last = now;
        const t = (now - start) / 1000;
        if (activeRef.current) setTimecode(tapeTimecode(tapeTransition.current.from + (now - tapeTransition.current.started) / 1000));
        for (let y = 0; y < h; y++) {
          const ripple =
            Math.sin(y * 0.11 - t * 18) * Math.sin(y * 0.037 + t * 7);
          const band = Math.max(
            0,
            1 - Math.abs(y - (((t * h * 0.8) % (h + 30)) - 15)) / 12
          );
          for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4;
            const grit = Math.random();
            const value = Math.min(
              175,
              grit * 48 +
                band * grit * 100 +
                (Math.sin(x * 0.12 + ripple * 9) > 0.8 ? 12 : 0)
            );
            image.data[i] = image.data[i + 1] = image.data[i + 2] = value;
            image.data[i + 3] = 255;
          }
        }
        ctx.putImageData(image, 0, 0);
      }
      frame = requestAnimationFrame(paint);
    };
    paint(start);
    return () => cancelAnimationFrame(frame);
  }, [transitioning]);
  const enableSound = () => {
    if (busy.current) return;
    const v = video.current!;
    try {
      if (!v.getAttribute("src")) {
        sizeVideo();
        v.src = base + films[sequence.current].src;
        v.preload = "auto";
        v.load();
      }
      setAwaitingPlay(false);
      const ctx = prepareFilmAudio();
      const resumed = ctx?.resume();
      prepareAudio()
        .resume()
        .catch(() => {});
      v.muted = false;
      mutedRef.current = false;
      manualPause.current = false;
      if (inView.current) fadeScrollAudio(1);
      setMuted(false);
      Promise.all([v.play(), resumed])
        .then(() => {
          setHint(false);
        })
        .catch(error => {
          v.muted = true;
          mutedRef.current = true;
          setMuted(true);
          setAutoplayBlocked(true);
          v.play().catch(() => setPaused(true));
        });
    } catch (error) {
      setAutoplayBlocked(true);
    }
  };
  useEffect(() => {
    if (!autoplayBlocked || muted) return;
    const timer = setTimeout(() => setAutoplayBlocked(false), 300);
    return () => clearTimeout(timer);
  }, [autoplayBlocked, muted]);
  const toggleSound = () => {
    if (muted) {
      enableSound();
      return;
    }
    mutedRef.current = true;
    video.current!.muted = true;
    setMuted(true);
    setHint(false);
  };
  const changeVolume = (delta: number) => {
    const next = Math.max(
      0,
      Math.min(1, Math.round((volume + delta) * 10) / 10)
    );
    selectedVolume.current = next;
    applyVolume();
    setVolume(next);
  };
  const togglePause = () => {
    if (awaitingPlay) {
      enableSound();
      return;
    }
    const v = video.current!;
    if (busy.current) {
      manualPause.current = !manualPause.current;
      setPaused(manualPause.current);
      return;
    }
    if (v.paused) {
      manualPause.current = false;
      fadeScrollAudio(1);
      playFilm().catch(() => setFailed(true));
    } else {
      manualPause.current = true;
      v.pause();
    }
  };
  return (
    <section
      ref={section}
      className={`hr-video-hero ${awaitingPlay ? "is-awaiting-play" : ""}`}
      aria-label="hella.rich film"
      onClick={e => {
        if ((e.target as HTMLElement).closest("button,a")) return;
        if (suppressGestureClick.current) {
          suppressGestureClick.current = false;
          return;
        }
        if (mutedRef.current) enableSound();
      }}
      onPointerDown={e => {
        if (!e.isPrimary || (e.target as HTMLElement).closest("button,a"))
          return;
        suppressGestureClick.current = false;
        touch.current = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerCancel={() => {
        touch.current = null;
      }}
      onPointerUp={e => {
        const start = touch.current;
        touch.current = null;
        if (!start) return;
        const dx = e.clientX - start.x,
          dy = e.clientY - start.y;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          suppressGestureClick.current = true;
          switchFilm(dx < 0 ? 1 : -1);
        } else if (Math.abs(dx) >= 12 || Math.abs(dy) >= 12)
          suppressGestureClick.current = true;
      }}
    >
      <h1 className="hr-sr-only">hella.rich</h1>
      <div className="hr-film-stage">
        <video
          ref={video}
          style={{ objectPosition: films[film]?.objectPosition ?? "50% 50%" }}
          poster={hasPlayed ? undefined : base + "poster.jpg"}
          muted={muted}
          playsInline
          preload={mobileStart ? "none" : "metadata"}
          aria-hidden={awaitingPlay || undefined}
          aria-label="hella.rich campaign film"
          onLoadedMetadata={() => {
            sizeVideo();
            if (filmGain.current) video.current!.volume = 1;
            applyVolume();
          }}
          onCanPlay={() => {
            mediaReady.current = true;
            finish();
          }}
          onTimeUpdate={() => {
            if (!busy.current) setTimecode(tapeTimecode(tapeBase.current + (video.current?.currentTime || 0)));
          }}
          onEnded={() => switchFilm(1)}
          onPlaying={() => {
            setHasPlayed(true);
            setPaused(false);
          }}
          onPause={() => {
            if (!busy.current) setPaused(true);
          }}
          onError={() => {
            const v = video.current!;
            if (revealFrame.current !== null)
              cancelAnimationFrame(revealFrame.current);
            revealFrame.current = null;
            revealing.current = false;
            if (sourceFrame.current !== null)
              cancelAnimationFrame(sourceFrame.current);
            sourceFrame.current = null;
            clearTimeout(frameFallback.current);
            if (frameCallback.current !== null)
              v.cancelVideoFrameCallback?.(frameCallback.current);
            frameCallback.current = null;
            v.style.visibility = "";
            handingOff.current = false;
            busy.current = false;
            clearTimeout(transitionTimer.current);
            setTransitioning(false);
            setFailed(true);
            setPaused(true);
          }}
        />
      </div>
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        focusable="false"
        style={{ position: "absolute" }}
      >
        <defs>
          <filter
            id="hr-vhs-color"
            x="-2%"
            y="-2%"
            width="104%"
            height="104%"
            colorInterpolationFilters="sRGB"
          >
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"
              result="red"
            />
            <feOffset in="red" dx="1.25" result="red-shift" />
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0"
              result="cyan"
            />
            <feBlend in="red-shift" in2="cyan" mode="screen" result="crt" />
            <feComponentTransfer in="crt" result="highlights">
              <feFuncR type="linear" slope="2.5" intercept="-1.5" />
              <feFuncG type="linear" slope="2.5" intercept="-1.5" />
              <feFuncB type="linear" slope="2.5" intercept="-1.5" />
            </feComponentTransfer>
            <feGaussianBlur in="highlights" stdDeviation="2.6" result="bloom" />
            <feComponentTransfer in="bloom" result="soft-bloom">
              <feFuncR type="linear" slope=".18" />
              <feFuncG type="linear" slope=".18" />
              <feFuncB type="linear" slope=".18" />
            </feComponentTransfer>
            <feBlend in="crt" in2="soft-bloom" mode="screen" />
          </filter>
        </defs>
      </svg>
      <div className="hr-film-depth" aria-hidden="true" />
      <div className="hr-film-grain" aria-hidden="true" />
      <div className="hr-film-scanlines" aria-hidden="true" />
      <div className="hr-film-drift" aria-hidden="true" />
      <div className="hr-film-grille" aria-hidden="true" />
      <div className="hr-film-corners" aria-hidden="true" />
      <div
        className={`hr-vhs ${transitioning ? "is-active" : ""}`}
        aria-hidden="true"
      >
        <canvas
          ref={staticCanvas}
          width="240"
          height="160"
          className="hr-vhs-static"
        />
        <div className="hr-vhs-status">
          PLAY ▷<br />
          SP
        </div>
        <div className="hr-vhs-tracking" />
      </div>
      <div className="hr-running-timecode" aria-hidden="true">{timecode}</div>
      {awaitingPlay && (
        <button
          className="hr-center-play"
          onClick={enableSound}
          aria-label="Play film with sound"
          title="Play film with sound"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 4 20 12 8 20Z" fill="currentColor" />
          </svg>
        </button>
      )}
      {!awaitingPlay && autoplayBlocked && (
        <button
          className={`hr-center-sound ${muted ? "is-visible" : "is-hidden"}`}
          onClick={enableSound}
          aria-label="Enable video sound"
          aria-hidden={!muted}
          tabIndex={muted ? 0 : -1}
          disabled={transitioning || !muted}
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M11 4 6 8H3v8h3l5 4V4Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
      <a
        className="hr-hero-patch"
        href={import.meta.env.BASE_URL}
        aria-label="Refresh hella.rich homepage"
      >
        <img
          src={base + "brand-patch.png"}
          width="194"
          height="120"
          alt="hella.rich. We want control. San Francisco, CA"
        />
      </a>
      <div className="hr-film-controls" role="group" aria-label="Film playback">
        <button
          className="hr-pause"
          onClick={togglePause}
          aria-label={paused ? "Play film" : "Pause film"}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            {paused ? (
              <path d="M5 3 13 8 5 13Z" fill="currentColor" />
            ) : (
              <path d="M4 3h3v10H4zm5 0h3v10H9z" fill="currentColor" />
            )}
          </svg>
        </button>
        <button
          onClick={() => switchFilm(-1)}
          aria-label="Play previous film"
          disabled={transitioning || films.length < 2}
        >
          PREV
        </button>
        <button
          onClick={() => switchFilm(1)}
          aria-label="Play next film"
          disabled={transitioning || films.length < 2}
        >
          NEXT
        </button>
        <button
          className={muted ? "hr-sound-tube" : hint ? "hr-sound-hint" : ""}
          aria-label={muted ? "Turn sound on" : "Turn sound off"}
          aria-pressed={!muted}
          onClick={toggleSound}
        >
          SOUND {muted ? "ON" : "OFF"}
        </button>
        <button
          onClick={() => changeVolume(-0.1)}
          aria-label="Decrease film volume"
          disabled={volume === 0}
        >
          −
        </button>
        <output aria-label="Film volume">{Math.round(volume * 100)}%</output>
        <button
          onClick={() => changeVolume(0.1)}
          aria-label="Increase film volume"
          disabled={volume === 1}
        >
          +
        </button>
      </div>
      {failed && (
        <div className="hr-film-error" role="status">
          Film unavailable. Try the next film.
        </div>
      )}
      <span className="hr-sr-only" role="status">
        Film {film + 1} of {films.length}
      </span>

    </section>
  );
}
