import React, { useCallback, useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  ExternalLink,
  Mic,
  RotateCw,
  Search,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { PORTFOLIO } from '../../data/portfolio';
import { useOS } from '../../context/OSContext';
import { soundManager } from '../../lib/sound';

const LOGO_LETTERS = 'DevSearch'.split('');

interface PhysicsPose {
  tx: number;
  ty: number;
  angle: number;
}

export const DevSearchApp: React.FC = () => {
  const { openApp, reducedMotion } = useOS();
  const [query, setQuery] = useState('Who is Tanzeel Qaiser?');
  const [page, setPage] = useState<'home' | 'results'>('home');
  const [gravityOn, setGravityOn] = useState(false);
  const [statusHint, setStatusHint] = useState<string | null>(null);
  const [poses, setPoses] = useState<Record<string, PhysicsPose>>({});

  const stageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});

  // Matter.js cleanup refs
  const engineRef = useRef<Matter.Engine | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);
  const rafRef = useRef<number | null>(null);
  const mouseOverlayRef = useRef<HTMLDivElement>(null);

  const registerRef = (key: string) => (el: HTMLElement | null) => {
    itemRefs.current[key] = el;
  };

  const stopGravity = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (runnerRef.current) {
      Matter.Runner.stop(runnerRef.current);
      runnerRef.current = null;
    }
    if (engineRef.current) {
      Matter.World.clear(engineRef.current.world, false);
      Matter.Engine.clear(engineRef.current);
      engineRef.current = null;
    }
    setGravityOn(false);
    setPoses({});
    setStatusHint(null);
  }, []);

  useEffect(() => {
    return () => {
      stopGravity();
    };
  }, [stopGravity]);

  const startGravity = () => {
    if (reducedMotion) {
      setStatusHint(
        'Gravity physics is paused because Reduced Motion is enabled on your system.'
      );
      return;
    }

    const stage = stageRef.current;
    if (!stage) return;

    soundManager.playWindowOpen();
    setPage('home');
    setStatusHint('Gravity enabled! Drag & toss elements around with your mouse.');

    // Wait a tick to ensure home elements are mounted & measured cleanly
    window.requestAnimationFrame(() => {
      const stageRect = stage.getBoundingClientRect();
      const width = stageRect.width;
      const height = stageRect.height;

      const engine = Matter.Engine.create({
        gravity: { x: 0, y: 1.25, scale: 0.001 },
      });
      const world = engine.world;
      engineRef.current = engine;

      // Static boundaries matching stage container
      const wallThick = 60;
      const walls = [
        Matter.Bodies.rectangle(
          width / 2,
          height + wallThick / 2 - 4,
          width + 120,
          wallThick,
          { isStatic: true, restitution: 0.6 }
        ),
        Matter.Bodies.rectangle(
          -wallThick / 2,
          height / 2,
          wallThick,
          height * 2,
          { isStatic: true, restitution: 0.6 }
        ),
        Matter.Bodies.rectangle(
          width + wallThick / 2,
          height / 2,
          wallThick,
          height * 2,
          { isStatic: true, restitution: 0.6 }
        ),
        Matter.Bodies.rectangle(
          width / 2,
          -wallThick / 2,
          width + 120,
          wallThick,
          { isStatic: true, restitution: 0.5 }
        ),
      ];
      Matter.Composite.add(world, walls);

      const tracked: {
        key: string;
        body: Matter.Body;
        origCx: number;
        origCy: number;
      }[] = [];

      Object.entries(itemRefs.current).forEach(([key, el]) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const origCx = rect.left - stageRect.left + rect.width / 2;
        const origCy = rect.top - stageRect.top + rect.height / 2;

        const body = Matter.Bodies.rectangle(
          origCx,
          origCy,
          rect.width,
          rect.height,
          {
            restitution: 0.55,
            friction: 0.25,
            frictionAir: 0.012,
          }
        );

        // Add slight playful initial spin/nudge
        Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.08);
        Matter.Body.setVelocity(body, {
          x: (Math.random() - 0.5) * 3,
          y: -1 - Math.random() * 2,
        });

        tracked.push({ key, body, origCx, origCy });
        Matter.Composite.add(world, body);
      });

      // Interactive Mouse Drag & Throw on stage
      const mouseTarget = mouseOverlayRef.current ?? stage;
      const mouse = Matter.Mouse.create(mouseTarget);
      const mouseConstraint = Matter.MouseConstraint.create(engine, {
        mouse,
        constraint: {
          stiffness: 0.22,
          render: { visible: false },
        },
      });
      Matter.Composite.add(world, mouseConstraint);

      const runner = Matter.Runner.create();
      runnerRef.current = runner;
      Matter.Runner.run(runner, engine);
      setGravityOn(true);

      const syncLoop = () => {
        const nextPoses: Record<string, PhysicsPose> = {};
        tracked.forEach(({ key, body, origCx, origCy }) => {
          nextPoses[key] = {
            tx: body.position.x - origCx,
            ty: body.position.y - origCy,
            angle: body.angle,
          };
        });
        setPoses(nextPoses);
        rafRef.current = requestAnimationFrame(syncLoop);
      };

      rafRef.current = requestAnimationFrame(syncLoop);
    });
  };

  const getPhysicsStyle = (key: string): React.CSSProperties | undefined => {
    const pose = poses[key];
    if (!gravityOn || !pose) return undefined;
    return {
      transform: `translate(${pose.tx.toFixed(1)}px, ${pose.ty.toFixed(
        1
      )}px) rotate(${pose.angle.toFixed(3)}rad)`,
      willChange: 'transform',
    };
  };

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (gravityOn) stopGravity();
    soundManager.playClick();
    setPage('results');
  };

  const addressValue =
    page === 'home'
      ? 'https://devsearch.io'
      : `https://devsearch.io/search?q=${encodeURIComponent(query)}`;

  return (
    <div
      ref={stageRef}
      className="relative h-full w-full flex flex-col bg-[var(--paper)] overflow-hidden select-none"
    >
      {/* Interactive Mouse Physics Layer when Gravity is Active */}
      <div
        ref={mouseOverlayRef}
        className={`absolute inset-0 z-20 ${
          gravityOn ? 'pointer-events-auto cursor-grab active:cursor-grabbing' : 'pointer-events-none'
        }`}
      />

      {/* Always-accessible Reset Gravity Floating Control */}
      {gravityOn && (
        <button
          type="button"
          onClick={() => {
            soundManager.playClick();
            stopGravity();
          }}
          className="absolute top-3 right-3 z-30 tanz-btn-accent px-3.5 py-2 rounded-xl text-xs font-mono font-bold inline-flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Gravity
        </button>
      )}

      {/* Browser Chrome Bar */}
      <div
        ref={registerRef('browser-bar')}
        style={getPhysicsStyle('browser-bar')}
        className="px-3 py-2.5 border-b-2 border-[var(--ink)] bg-[var(--paper-elevated)] flex items-center gap-2 shrink-0 relative z-10"
      >
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={page === 'home'}
            onClick={() => {
              soundManager.playClick();
              setPage('home');
            }}
            aria-label="Back"
            className="w-8 h-8 rounded-lg border-2 border-[var(--ink)] flex items-center justify-center hover:bg-[var(--paper)] disabled:opacity-40"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={page === 'results'}
            onClick={() => {
              soundManager.playClick();
              setPage('results');
            }}
            aria-label="Forward"
            className="w-8 h-8 rounded-lg border-2 border-[var(--ink)] flex items-center justify-center hover:bg-[var(--paper)] disabled:opacity-40"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              if (gravityOn) stopGravity();
            }}
            aria-label="Refresh"
            className="w-8 h-8 rounded-lg border-2 border-[var(--ink)] flex items-center justify-center hover:bg-[var(--paper)]"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Address Bar */}
        <div className="flex-1 px-3 py-1.5 rounded-full bg-[var(--paper)] border-2 border-[var(--ink)] text-xs font-mono text-[var(--slate)] truncate">
          {addressValue}
        </div>
      </div>

      {/* Browser Viewport Body */}
      {page === 'home' ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 gap-6 relative z-10">
          {/* Pixel-Glitter Gradient DevSearch Logo (Letter-by-Letter for Gravity!) */}
          <div
            aria-label="DevSearch"
            className="flex items-center justify-center flex-wrap"
          >
            {LOGO_LETTERS.map((ch, idx) => (
              <span
                key={`${ch}-${idx}`}
                ref={registerRef(`letter-${idx}`)}
                style={{
                  ...getPhysicsStyle(`letter-${idx}`),
                  fontFamily: 'var(--font-display)',
                }}
                className="inline-block text-5xl sm:text-6xl font-extrabold tracking-tight devsearch-logo-shine px-0.5 drop-shadow-[3px_3px_0_var(--shadow-ink)]"
              >
                {ch}
              </span>
            ))}
          </div>

          {/* Search Form Box */}
          <form
            onSubmit={handleSearch}
            className="w-full max-w-lg flex flex-col items-center gap-4"
          >
            <div
              ref={registerRef('search-box')}
              style={getPhysicsStyle('search-box')}
              className="w-full flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--paper-elevated)] border-[2.5px] border-[var(--ink)] shadow-[4px_4px_0_var(--shadow-ink)]"
            >
              <Search className="w-4 h-4 text-[var(--slate)] shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search DevSearch"
                className="flex-1 bg-transparent font-mono text-xs sm:text-sm text-[var(--ink)] outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setQuery('Is Tanzeel Qaiser available to hire?');
                }}
                aria-label="Voice search easter egg"
                title="Voice prompt"
                className="p-1.5 rounded-full hover:bg-[var(--paper)] text-[var(--cobalt)]"
              >
                <Mic className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setQuery('Tanzeel Qaiser workstation setup');
                }}
                aria-label="Visual search easter egg"
                title="Lens prompt"
                className="p-1.5 rounded-full hover:bg-[var(--paper)] text-[var(--teal)]"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                ref={registerRef('btn-search')}
                style={getPhysicsStyle('btn-search')}
                type="submit"
                className="tanz-btn-accent px-5 py-2.5 rounded-xl text-xs font-mono font-bold inline-flex items-center gap-2"
              >
                <Search className="w-3.5 h-3.5" />
                Search
              </button>
              <button
                ref={registerRef('btn-gravity')}
                style={getPhysicsStyle('btn-gravity')}
                type="button"
                onClick={() => (gravityOn ? stopGravity() : startGravity())}
                className="tanz-btn px-5 py-2.5 rounded-xl text-xs font-mono font-bold inline-flex items-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5 text-[var(--amber)]" />
                {gravityOn ? 'Reset Gravity' : 'Enable Gravity'}
              </button>
            </div>
          </form>

          {statusHint && (
            <p className="text-[11px] font-mono text-[var(--slate)] text-center max-w-md">
              {statusHint}
            </p>
          )}
        </div>
      ) : (
        /* FAKE SEARCH ENGINE RESULTS PAGE */
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 select-text">
          <form
            onSubmit={handleSearch}
            className="flex items-center gap-3 pb-4 mb-5 border-b-2 border-[var(--ink)]/15"
          >
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                setPage('home');
              }}
              className="text-xl font-extrabold devsearch-logo-shine shrink-0"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              DevSearch
            </button>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 px-3.5 py-1.5 rounded-full bg-[var(--paper-elevated)] border-2 border-[var(--ink)] text-xs font-mono"
            />
            <button
              type="submit"
              className="tanz-btn-accent px-3.5 py-1.5 rounded-full text-xs font-mono font-bold"
            >
              Go
            </button>
          </form>

          <p className="text-[11px] font-mono text-[var(--slate)] mb-5">
            About 42,000 results (0.04 seconds) for{' '}
            <span className="font-bold text-[var(--ink)]">&quot;{query}&quot;</span>
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Results Column */}
            <div className="lg:col-span-8 space-y-5">
              {/* Result 1: About Me */}
              <article className="space-y-1">
                <div className="text-[11px] font-mono text-[var(--teal)]">
                  tanzos.dev › about-me
                </div>
                <button
                  type="button"
                  onClick={() => openApp('about')}
                  className="text-left text-lg font-extrabold text-[var(--cobalt)] hover:underline"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Tanzeel Qaiser — Engineer&apos;s Field Notebook
                </button>
                <p className="text-xs font-mono text-[var(--slate)] leading-relaxed">
                  {PORTFOLIO.bio}
                </p>
              </article>

              {/* Result 2: Projects */}
              <article className="space-y-1">
                <div className="text-[11px] font-mono text-[var(--teal)]">
                  tanzos.dev › projects
                </div>
                <button
                  type="button"
                  onClick={() => openApp('projects')}
                  className="text-left text-lg font-extrabold text-[var(--cobalt)] hover:underline"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Projects.exe — PulseBoard, PocketLedger, CodeLens AI &amp; GridKit
                </button>
                <p className="text-xs font-mono text-[var(--slate)] leading-relaxed">
                  Explore 4 production-grade full-stack, mobile, AI/ML, and open
                  source engineering builds with interactive case studies.
                </p>
              </article>

              {/* Result 3: GitHub */}
              <article className="space-y-1">
                <div className="text-[11px] font-mono text-[var(--teal)]">
                  github.com › {PORTFOLIO.githubStats.username}
                </div>
                <a
                  href={PORTFOLIO.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg font-extrabold text-[var(--cobalt)] hover:underline inline-flex items-center gap-1.5"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Tanzeel Qaiser (@{PORTFOLIO.githubStats.username}) · GitHub
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <p className="text-xs font-mono text-[var(--slate)] leading-relaxed">
                  {PORTFOLIO.githubStats.repos} public repositories ·{' '}
                  {PORTFOLIO.githubStats.stars} stars ·{' '}
                  {PORTFOLIO.githubStats.commitsThisYear.toLocaleString()} commits
                  this year in TypeScript, React, Node.js, and Python.
                </p>
              </article>

              {/* Result 4: LinkedIn */}
              <article className="space-y-1">
                <div className="text-[11px] font-mono text-[var(--teal)]">
                  linkedin.com › in › tanzeelqaiser
                </div>
                <a
                  href={PORTFOLIO.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg font-extrabold text-[var(--cobalt)] hover:underline inline-flex items-center gap-1.5"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Tanzeel Qaiser — Senior Full-Stack Engineer | LinkedIn
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <p className="text-xs font-mono text-[var(--slate)] leading-relaxed">
                  {PORTFOLIO.yearsExperience}+ years shipping scalable web apps
                  and developer tools. Based in {PORTFOLIO.location}.
                </p>
              </article>
            </div>

            {/* Knowledge Panel */}
            <aside className="lg:col-span-4 p-4 rounded-2xl bg-[var(--paper-elevated)] border-2 border-[var(--ink)] shadow-[4px_4px_0_var(--shadow-ink)] space-y-3 h-fit">
              <div className="flex items-center gap-3">
                <img
                  src={PORTFOLIO.photos.portrait}
                  alt={PORTFOLIO.name}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-xl object-cover border-2 border-[var(--ink)]"
                />
                <div>
                  <div
                    className="font-extrabold text-base text-[var(--ink)]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {PORTFOLIO.name}
                  </div>
                  <div className="text-[11px] font-mono text-[var(--slate)]">
                    {PORTFOLIO.title}
                  </div>
                </div>
              </div>
              <div className="text-xs font-mono space-y-1.5 pt-2 border-t border-[var(--ink)]/15">
                <div>
                  <span className="font-bold">Location:</span> {PORTFOLIO.location}
                </div>
                <div>
                  <span className="font-bold">Experience:</span>{' '}
                  {PORTFOLIO.yearsExperience}+ years
                </div>
                <div>
                  <span className="font-bold">Core Stack:</span> TypeScript,
                  React, Node.js, Python
                </div>
              </div>
              <button
                type="button"
                onClick={() => openApp('messages')}
                className="w-full tanz-btn-accent py-2 rounded-xl text-xs font-mono font-bold"
              >
                Message Tanzeel
              </button>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
};

export default DevSearchApp;
