/**
 * hella.rich — App Router
 * Design: Cinematic Product Lab
 *
 * All products hosted internally. Heavy product pages are lazy-loaded.
 * Router base is import.meta.env.BASE_URL: "/" on live (hella.rich),
 * "/hella-rich-hub/" on the GitHub Pages staging build.
 */
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch, Router as WouterRouter, useLocation } from "wouter";
import { Fragment, Suspense, lazy, useState } from "react";
import ErrorBoundary from "./components/ErrorBoundary";
import { HellaRichNav } from "./components/HellaRichNav";
import { IntroSplash, shouldShowIntro, markIntroSeen } from "./components/IntroSplash";
import { ThemeProvider } from "./contexts/ThemeContext";

// Only the hub and 404 page are on the initial route graph. Every product
// loads on demand so mobile can paint the hub without evaluating unrelated
// animation, audio, canvas, or WebGL code.
import Landing from "./pages/Landing";
import NotFound from "./pages/NotFound";

// Product experiences — lazy loaded on demand
const TheEyePage     = lazy(() => import("./pages/TheEyePage"));
const SpaceDronePage = lazy(() => import("./pages/SpaceDronePage"));
const AetherPage     = lazy(() => import("./pages/AetherPage"));
const OrbPage        = lazy(() => import("./pages/OrbPage"));
const DeadAirPage    = lazy(() => import("./pages/DeadAirPage"));
const FourcastPage   = lazy(() => import("./pages/FourcastPage"));
const RadioPage      = lazy(() => import("./pages/RadioPage"));
const HellaFmPage    = lazy(() => import("./pages/HellaFmPage"));
const HellaDeckPage  = lazy(() => import("./pages/HellaDeckPage"));
const HellaVoxPage = lazy(() => import("./pages/HellaVoxPage"));
const HellaSynthPage = lazy(() => import("./pages/HellaSynthPage"));
const ToolsConvertPage = lazy(() => import("./pages/ToolsConvertPage"));
const ToolsEffectsPage = lazy(() => import("./pages/ToolsEffectsPage"));
const HappyHumanPage = lazy(() => import("./pages/happy-human/HappyHumanPage"));

function PageFallback() {
  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: '#0a0908',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        fontFamily: "'DM Mono', monospace",
        fontSize: 'clamp(8px, 0.85vw, 10px)',
        letterSpacing: '0.22em',
        color: 'rgba(255,255,255,0.18)',
        textTransform: 'uppercase',
      }}>
        loading
      </div>
    </div>
  );
}

// wouter's base must not have a trailing slash; BASE_URL has one (e.g. "/hella-rich-hub/").
const ROUTER_BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

function AppRoutes() {
  const [location] = useLocation();
  const [introActive, setIntroActive] = useState(() => shouldShowIntro());
  const Container = location === '/' ? 'div' : Fragment;
  const containerProps = location === '/' ? { inert: introActive || undefined } : {};

  const handleIntroComplete = () => {
    markIntroSeen();
    window.scrollTo(0, 0);
    setIntroActive(false);
    window.dispatchEvent(new Event("hella:intro-complete"));
  };

  return (
    <>
      {introActive && <IntroSplash onComplete={handleIntroComplete} />}
      <Container {...containerProps}>
      <Suspense fallback={<PageFallback />}>
        <Switch>
          <Route path="/" component={Landing} />
          <Route path="/the-eye" component={TheEyePage} />
          <Route path="/space-drone" component={SpaceDronePage} />
          <Route path="/aether" component={AetherPage} />
          <Route path="/orb" component={OrbPage} />
          <Route path="/dead-air" component={DeadAirPage} />
          <Route path="/fourcast" component={FourcastPage} />
          <Route path="/radio" component={RadioPage} />
          <Route path="/radio/" component={RadioPage} />
          <Route path="/hella.fm" component={HellaFmPage} />
          <Route path="/hella.fm/" component={HellaFmPage} />
          <Route path="/vox" component={HellaVoxPage} />
          <Route path="/vox/" component={HellaVoxPage} />
          <Route path="/deck" component={HellaDeckPage} />
          <Route path="/deck/" component={HellaDeckPage} />
          <Route path="/synth" component={HellaSynthPage} />
          <Route path="/synth/" component={HellaSynthPage} />
          <Route path="/hella.synth" component={HellaSynthPage} />
          <Route path="/hella.synth/" component={HellaSynthPage} />
          <Route path="/tools/convert" component={ToolsConvertPage} />
          <Route path="/tools/convert/" component={ToolsConvertPage} />
          <Route path="/tools/effects" component={ToolsEffectsPage} />
          <Route path="/tools/effects/" component={ToolsEffectsPage} />
          <Route path="/happy-human" component={HappyHumanPage} />
          <Route path="/happy-human/" component={HappyHumanPage} />
          <Route component={NotFound} />
        </Switch>
      </Suspense>
      </Container>
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <WouterRouter base={ROUTER_BASE}>
            <HellaRichNav />
            <AppRoutes />
          </WouterRouter>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
