import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { TooltipProvider } from './components/ui/tooltip';
import { ThemeProvider } from './contexts/ThemeContext';
import { VideoHero } from './components/VideoHero';
import './index.css';
import './components/video-hero.css';
import './two-paths.css';

const Labs = lazy(() => import('./pages/Landing'));
type Path = 'film' | 'labs' | 'shop';
const readPath = (): Path => /^\/labs\/?$/.test(location.pathname) ? 'labs' : /^\/shop\/?$/.test(location.pathname) ? 'shop' : 'film';
function Arrow() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m12 5-7 7 7 7M5 12h15" /></svg>;
}
export function TwoPaths() {
  const [path, setPath] = useState<Path>(readPath);
  const [visitedLabs, setVisitedLabs] = useState(path === 'labs');
  const [visitedShop, setVisitedShop] = useState(path === 'shop');
  const home = useRef<HTMLDivElement>(null);
  const labs = useRef<HTMLDivElement>(null);
  const shop = useRef<HTMLDivElement>(null);
  const shopFrame = useRef<HTMLIFrameElement>(null);
  const focusAfterNavigation = useRef(false);
  const labScroll = useRef(0);

  const go = (next: Path) => {
    if (next === path) return;
    if (path === 'labs') labScroll.current = window.scrollY;
    history.pushState({ localHellaPath: next }, '', next === 'film' ? '/' : `/${next}`);
    focusAfterNavigation.current = true;
    setPath(next);
  };
  useEffect(() => {
    const back = () => {
      if (path === 'labs') labScroll.current = window.scrollY;
      focusAfterNavigation.current = true;
      setPath(readPath());
    };
    const message = (event: MessageEvent) => {
      if (event.origin === location.origin && event.source === shopFrame.current?.contentWindow && event.data?.type === 'hella:return-to-film') go('film');
    };
    window.addEventListener('popstate', back);
    window.addEventListener('message', message);
    return () => { window.removeEventListener('popstate', back); window.removeEventListener('message', message); };
  }, [path]);
  useEffect(() => {
    if (path === 'labs') setVisitedLabs(true);
    if (path === 'shop') setVisitedShop(true);
    document.documentElement.dataset.destination = path;
    document.title = `HELLA.RICH / ${path === 'film' ? 'Film' : path === 'labs' ? 'Labs' : 'Shop'}`;
    // Keep the film's viewport geometry stable while removing hidden paths
    // from focus and accessibility traversal. The player is never unmounted.
    home.current!.inert = path !== 'film';
    if (labs.current) labs.current.inert = path !== 'labs';
    if (shop.current) shop.current.inert = path !== 'shop';
    window.scrollTo(0, path === 'labs' ? labScroll.current : 0);
    if (focusAfterNavigation.current) {
      requestAnimationFrame(() => {
        if (path === 'film') home.current?.querySelector<HTMLAnchorElement>('.path-pill a')?.focus({ preventScroll: true });
        if (path === 'labs') labs.current?.querySelector<HTMLButtonElement>('.path-back')?.focus({ preventScroll: true });
        if (path === 'shop') shopFrame.current?.focus({ preventScroll: true });
      });
      focusAfterNavigation.current = false;
    }
  }, [path, visitedLabs, visitedShop]);

  return <>
    <div ref={home} className={`film-home ${path !== 'film' ? 'film-home--away' : ''}`} aria-hidden={path !== 'film' || undefined}>
      <VideoHero active={path === 'film'} />
      <nav className="path-pill" aria-label="Explore hella.rich">
        <a className="path-primary" href="/shop" onClick={event => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); go('shop'); } }}>Shop</a>
        <a href="/labs" onClick={event => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); go('labs'); } }}>Labs</a>
      </nav>
    </div>
    <div ref={labs} className="labs-path" hidden={path !== 'labs'}>
      {visitedLabs && <>
        <header className="labs-identity"><button className="path-back" onClick={() => go('film')} aria-label="Back to the film"><Arrow /></button><h1>HELLA.RICH <span>LABS</span></h1></header>
        <Suspense fallback={<p className="path-loading" role="status">Opening Labs…</p>}><Labs /></Suspense>
      </>}
    </div>
    <div ref={shop} className="shop-path" hidden={path !== 'shop'}>
      {visitedShop && <iframe ref={shopFrame} src="/shop-embed/" title="HELLA.RICH Shop" onLoad={() => {
        if (path === 'shop') shopFrame.current?.contentDocument?.querySelector<HTMLAnchorElement>('.film-back')?.focus({ preventScroll: true });
      }} />}
    </div>
  </>;
}

