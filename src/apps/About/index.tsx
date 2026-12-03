import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Sparkles, GitCommitHorizontal } from 'lucide-react';
import { PORTFOLIO } from '../../data/portfolio';
import { useOS } from '../../context/OSContext';
import { soundManager } from '../../lib/sound';

const SPARKLE_SEEDS = [
  { id: 1, x: -240, y: -180, color: '#2F5DFF', size: 10 },
  { id: 2, x: 260, y: -150, color: '#17A589', size: 8 },
  { id: 3, x: -280, y: 120, color: '#F2A93B', size: 11 },
  { id: 4, x: 290, y: 140, color: '#2F5DFF', size: 9 },
  { id: 5, x: -40, y: -230, color: '#F2A93B', size: 10 },
  { id: 6, x: 80, y: 220, color: '#17A589', size: 8 },
  { id: 7, x: -160, y: 200, color: '#E04848', size: 7 },
  { id: 8, x: 180, y: -210, color: '#2F5DFF', size: 9 },
];

const ToolkitBadge: React.FC<{ id: string; name: string; color: string }> = ({
  id,
  name,
  color,
}) => {
  const glyphMap: Record<string, string> = {
    typescript: 'TS',
    react: '⚛',
    nodejs: 'JS',
    python: 'Py',
    postgresql: 'PG',
    docker: '🐳',
    git: '⎇',
    aws: '☁',
    vscode: '</>',
    figma: 'Fg',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-1 p-2 rounded-lg bg-[var(--paper-elevated)] border-2 border-[var(--ink)] shadow-[2px_2px_0_var(--shadow-ink)]">
      <div
        className="w-7 h-7 rounded-md flex items-center justify-center text-white font-mono font-bold text-xs border border-[var(--ink)]"
        style={{ backgroundColor: color }}
      >
        {glyphMap[id] ?? name.slice(0, 2)}
      </div>
      <span className="text-[10px] font-mono font-bold text-[var(--ink)] text-center leading-tight">
        {name}
      </span>
    </div>
  );
};

export const AboutApp: React.FC = () => {
  const { closeApp, reducedMotion, isMobile, windows } = useOS();
  const [isOpenBook, setIsOpenBook] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [bursting, setBursting] = useState(false);

  const zIndex = windows.about.zIndex;

  useEffect(() => {
    // On mobile go straight to readable open log
    if (isMobile) {
      setIsOpenBook(true);
    }
  }, [isMobile]);

  const handleOpenBook = () => {
    if (isOpenBook) return;
    soundManager.playPageTurn();
    setIsOpenBook(true);
    if (!reducedMotion) {
      setBursting(true);
      window.setTimeout(() => setBursting(false), 900);
    }
  };

  const handleClose = () => {
    if (isClosing) return;
    if (!isOpenBook || reducedMotion || isMobile) {
      closeApp('about');
      return;
    }
    soundManager.playPageTurn();
    setIsClosing(true);
    setIsOpenBook(false);
    window.setTimeout(() => {
      closeApp('about');
    }, 440);
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="About Me — Engineer's Field Notebook"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      style={{ zIndex: zIndex + 10 }}
      className="fixed inset-0 flex items-center justify-center p-3 sm:p-6 bg-black/45 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      {/* External Close Button */}
      <button
        type="button"
        onClick={handleClose}
        aria-label="Close Engineer's Field Notebook"
        className="fixed top-4 right-4 sm:top-6 sm:right-6 z-50 w-11 h-11 rounded-full bg-[var(--danger)] text-white border-[2.5px] border-[var(--ink)] shadow-[3px_3px_0_var(--shadow-ink)] flex items-center justify-center hover:brightness-110 active:translate-y-0.5"
      >
        <X className="w-5 h-5" strokeWidth={3} />
      </button>

      {/* Drifting Sparkle Particles when opening */}
      <AnimatePresence>
        {bursting && !reducedMotion && (
          <div className="pointer-events-none fixed inset-0 flex items-center justify-center z-40">
            {SPARKLE_SEEDS.map((s) => (
              <motion.span
                key={s.id}
                initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 0 }}
                animate={{
                  opacity: 0,
                  x: s.x,
                  y: s.y,
                  scale: 1.3,
                  rotate: 180,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
                style={{
                  width: s.size,
                  height: s.size,
                  backgroundColor: s.color,
                }}
                className="absolute rounded-[2px] border border-[#141A2A]"
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* 3D Perspective Stage */}
      <div
        className="relative w-full max-w-[1040px] max-h-[88vh] flex items-center justify-center"
        style={{ perspective: '1800px' }}
      >
        <AnimatePresence mode="wait">
          {!isOpenBook ? (
            /* CLOSED HARDCOVER NOTEBOOK */
            <motion.button
              key="closed-notebook"
              type="button"
              onClick={handleOpenBook}
              aria-label="Open Tanzeel's Dev Log notebook"
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.88, rotateY: -20 }
              }
              animate={
                reducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, scale: 1, rotateY: 0 }
              }
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : {
                      rotateY: -125,
                      opacity: 0,
                      transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
                    }
              }
              whileHover={reducedMotion ? undefined : { y: -6, rotate: -1 }}
              style={{ transformOrigin: 'left center' }}
              className="relative w-[320px] sm:w-[370px] h-[470px] sm:h-[520px] rounded-r-2xl rounded-l-md bg-[#1E2A44] border-[3px] border-[#0C1220] shadow-[12px_12px_0_rgba(10,14,24,0.85)] text-left p-7 pl-11 flex flex-col justify-between overflow-hidden focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            >
              {/* Leather Spine Ridge */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-7 bg-[#141D32] border-r-2 border-[#0C1220]"
              />
              {/* Elastic Notebook Band */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 right-5 w-3.5 bg-[#0F172A] border-x border-white/10"
              />

              {/* Top Laptop-style Stickers on Cover */}
              <div className="relative z-10 flex flex-wrap items-center gap-2.5 pt-2">
                <span className="px-2.5 py-1 rounded-md bg-[#3178C6] text-white font-mono text-xs font-bold border-2 border-[#0C1220] -rotate-3 shadow-[2px_2px_0_#0C1220]">
                  TS
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#141A2A] text-[#61DAFB] font-mono text-xs font-bold border-2 border-[#61DAFB] rotate-2 shadow-[2px_2px_0_#0C1220]">
                  ⚛ React
                </span>
                <span className="px-2.5 py-1 rounded-md bg-[#F05032] text-white font-mono text-xs font-bold border-2 border-[#0C1220] -rotate-2 shadow-[2px_2px_0_#0C1220]">
                  git init
                </span>
              </div>

              {/* Embossed Center Label */}
              <div className="relative z-10 my-auto py-5 px-4 rounded-xl bg-[#162038] border-2 border-[#F2A93B]/60 shadow-inner">
                <div className="text-[10px] font-mono tracking-widest text-[#F2A93B] uppercase mb-1">
                  Engineer&apos;s Field Notebook
                </div>
                <h2
                  className="text-3xl font-extrabold text-[#F6F4EF] tracking-tight leading-tight"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Tanzeel&apos;s Dev Log
                </h2>
                <p
                  className="text-xl text-[#9DB4FF] mt-1"
                  style={{ fontFamily: 'var(--font-hand)' }}
                >
                  notes, builds &amp; caffeine math
                </p>
              </div>

              {/* Bottom Stickers + Click Prompt */}
              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-1 rounded-lg bg-[#F2A93B] text-[#141A2A] font-mono text-xs font-bold border-2 border-[#0C1220] rotate-2">
                    ☕ coffee++
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#17A589] text-white font-mono text-xs font-bold border-2 border-[#0C1220] -rotate-3">
                    🐛 0 bugs*
                  </span>
                </div>

                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#2F5DFF] text-white text-xs font-mono font-bold border-2 border-[#0C1220] shadow-[3px_3px_0_#0C1220]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Click cover to open</span>
                </div>
              </div>
            </motion.button>
          ) : (
            /* OPEN TWO-PAGE GRAPH PAPER SPREAD */
            <motion.div
              key="open-spread"
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, rotateY: 28, scale: 0.94 }
              }
              animate={
                reducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, rotateY: 0, scale: 1 }
              }
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, rotateY: -30, scale: 0.92 }
              }
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-h-[86vh] overflow-y-auto md:overflow-hidden rounded-2xl bg-[#1E2A44] p-2 sm:p-3 border-[3px] border-[#0C1220] shadow-[10px_10px_0_rgba(10,14,24,0.85)]"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 relative rounded-xl overflow-hidden border-2 border-[var(--ink)] bg-[var(--paper)] md:h-[78vh] md:max-h-[670px]">
                {/* Center Spiral Binding (Desktop) */}
                <div
                  aria-hidden="true"
                  className="hidden md:flex flex-col justify-evenly items-center absolute inset-y-3 left-1/2 -translate-x-1/2 w-8 z-20 pointer-events-none"
                >
                  {Array.from({ length: 13 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="w-7 h-2.5 rounded-full bg-gradient-to-b from-[#9BA5B8] via-[#E6E9F0] to-[#5B6475] border border-[#141A2A] shadow-sm"
                    />
                  ))}
                </div>

                {/* LEFT PAGE */}
                <div className="graph-paper p-5 sm:p-7 md:pr-9 overflow-y-auto space-y-5 border-b-2 md:border-b-0 md:border-r-2 border-[var(--ink)]/20">
                  {/* Top Row: Taped Photo + About Tab */}
                  <div className="flex flex-col sm:flex-row items-start gap-5">
                    <div className="relative shrink-0">
                      <div
                        aria-hidden="true"
                        className="masking-tape absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-5 -rotate-3 z-10"
                      />
                      <div className="w-32 h-40 p-1.5 bg-[#FAF8F2] border-2 border-[var(--ink)] shadow-[4px_4px_0_var(--shadow-ink)] -rotate-2">
                        <img
                          src={PORTFOLIO.photos.portrait}
                          alt="Tanzeel Qaiser"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {/* Pakistan Flag Sticker */}
                      <div
                        title="Lahore, Pakistan"
                        className="absolute -bottom-2 -right-3 px-2 py-0.5 rounded-md bg-[#01411C] text-white text-[10px] font-mono font-bold border-2 border-[var(--ink)] rotate-3 shadow-[2px_2px_0_var(--shadow-ink)] flex items-center gap-1"
                      >
                        <span className="inline-block w-1.5 h-3 bg-white -ml-1 mr-0.5" />
                        <span>PK</span>
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 pt-1">
                      <span className="inline-block px-3 py-1 rounded-t-lg rounded-br-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-mono font-bold border-2 border-[var(--ink)] shadow-[2px_2px_0_var(--shadow-ink)]">
                        About Me
                      </span>
                      <h3
                        className="mt-2.5 text-2xl font-extrabold text-[var(--ink)] tracking-tight"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {PORTFOLIO.name}
                      </h3>
                      <p className="text-xs font-mono text-[var(--teal)] font-bold mt-1">
                        {`// born: ${PORTFOLIO.born}`}
                      </p>
                      <p className="text-xs font-mono text-[var(--slate)] mt-0.5">
                        {PORTFOLIO.location}
                      </p>
                    </div>
                  </div>

                  {/* Torn-Paper Intro Card */}
                  <div className="relative bg-[var(--paper-elevated)] p-4 border-2 border-[var(--ink)] shadow-[4px_4px_0_var(--shadow-ink)] rounded-sm">
                    <div
                      aria-hidden="true"
                      className="masking-tape absolute -top-2.5 right-6 w-14 h-4 rotate-3"
                    />
                    <p className="text-xs sm:text-[13px] font-mono leading-relaxed text-[var(--ink)]">
                      {PORTFOLIO.bio}
                    </p>
                  </div>

                  {/* Education Polaroids + Dashed Hand-Drawn Arrow */}
                  <div>
                    <h4
                      className="text-xl font-bold text-[var(--ink)] mb-3"
                      style={{ fontFamily: 'var(--font-hand)' }}
                    >
                      Education &amp; Next Steps ↓
                    </h4>

                    <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                      {PORTFOLIO.education.map((edu, idx) => (
                        <div
                          key={edu.degree}
                          className={`p-3 pb-4 bg-[#FAF8F2] text-[#141A2A] border-2 border-[var(--ink)] shadow-[4px_4px_0_var(--shadow-ink)] rounded-sm ${
                            idx === 0 ? '-rotate-1' : 'rotate-2'
                          }`}
                        >
                          <div
                            className={`h-16 mb-2.5 rounded-sm border border-[#141A2A]/20 flex flex-col items-center justify-center px-2 text-center ${
                              edu.comingSoon
                                ? 'bg-[#F2A93B]/25 border-dashed'
                                : 'bg-[#1E2A44] text-[#F6F4EF]'
                            }`}
                          >
                            <span className="text-[11px] font-mono font-bold">
                              {edu.year}
                            </span>
                            <span className="text-[10px] font-mono opacity-80">
                              {edu.institution}
                            </span>
                          </div>
                          <div className="font-mono font-bold text-xs leading-snug">
                            {edu.degree}
                          </div>
                          <p
                            className="text-base text-[#5B6475] leading-tight mt-1"
                            style={{ fontFamily: 'var(--font-hand)' }}
                          >
                            {edu.note}
                          </p>
                        </div>
                      ))}

                      {/* Dashed Hand-Drawn Curved Arrow Between Polaroids */}
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 80 34"
                        className="hidden sm:block absolute left-1/2 -translate-x-1/2 -top-4 w-16 h-8 text-[var(--accent)] pointer-events-none"
                        fill="none"
                      >
                        <path
                          d="M4 26 Q40 2 72 20"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeDasharray="5 4"
                          strokeLinecap="round"
                        />
                        <path
                          d="M65 14 L74 21 L64 25"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* RIGHT PAGE */}
                <div className="graph-paper p-5 sm:p-7 md:pl-9 overflow-y-auto space-y-5">
                  {/* How it started Story Card */}
                  <div className="relative bg-[var(--paper-elevated)] p-4 border-2 border-[var(--ink)] shadow-[4px_4px_0_var(--shadow-ink)] rounded-lg">
                    <div className="flex items-start gap-3">
                      <div className="flex-1">
                        <h4
                          className="text-2xl font-bold text-[var(--accent)] leading-none mb-2"
                          style={{ fontFamily: 'var(--font-hand)' }}
                        >
                          How it started...
                        </h4>
                        <p className="text-xs font-mono leading-relaxed text-[var(--ink)]">
                          {PORTFOLIO.originStory}
                        </p>
                      </div>
                      <div className="hidden sm:block w-20 h-20 shrink-0 rounded-md overflow-hidden border-2 border-[var(--ink)] rotate-2 bg-[#1E2A44]">
                        <img
                          src={PORTFOLIO.photos.workstation}
                          alt="Workstation desk"
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Experience Timeline styled like git log --graph + Stamped Badge */}
                  <div className="relative">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[var(--ink)]">
                        <GitCommitHorizontal className="w-4 h-4 text-[var(--teal)]" />
                        <span>git log --graph --experience</span>
                      </div>

                      {/* Stamped Experience Badge */}
                      <div className="px-2.5 py-1 rounded-md border-2 border-dashed border-[var(--danger)] text-[var(--danger)] font-mono text-[10px] font-bold uppercase tracking-wider -rotate-2 shrink-0">
                        {PORTFOLIO.yearsExperience}+ Years Exp
                      </div>
                    </div>

                    <div className="relative pl-5 space-y-3.5 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-[2.5px] before:bg-[var(--teal)]">
                      {PORTFOLIO.experience.map((job, idx) => (
                        <div key={job.hash} className="relative">
                          <span
                            aria-hidden="true"
                            className={`absolute -left-5 top-1 w-4 h-4 rounded-full border-2 border-[var(--ink)] ${
                              idx === 0
                                ? 'bg-[var(--accent)]'
                                : 'bg-[var(--teal)]'
                            }`}
                          />
                          <div className="text-[11px] font-mono flex flex-wrap items-center gap-x-2">
                            <span className="text-[var(--amber)] font-bold">
                              {job.hash}
                            </span>
                            <span className="font-bold text-[var(--ink)]">
                              {job.role}
                            </span>
                            <span className="text-[var(--slate)]">
                              @ {job.company}
                            </span>
                            <span className="text-[var(--slate)] tabular-nums">
                              | {job.start} – {job.end}
                            </span>
                          </div>
                          <p className="text-[11px] font-mono text-[var(--slate)] mt-0.5 leading-relaxed">
                            {job.summary}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* My Daily Toolkit */}
                  <div>
                    <h4 className="text-xs font-mono font-bold text-[var(--ink)] mb-2.5">
                      My Daily Toolkit
                    </h4>
                    <div className="grid grid-cols-5 gap-2">
                      {PORTFOLIO.toolkit.map((tool) => (
                        <ToolkitBadge
                          key={tool.id}
                          id={tool.id}
                          name={tool.name}
                          color={tool.color}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Amber Fun-Facts Sticky Note */}
                  <div className="relative bg-[#F9D67A] text-[#141A2A] p-4 border-2 border-[#141A2A] shadow-[4px_4px_0_var(--shadow-ink)] rotate-1 rounded-sm">
                    <div
                      aria-hidden="true"
                      className="masking-tape absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4 -rotate-2"
                    />
                    <div
                      className="text-xl font-bold mb-1"
                      style={{ fontFamily: 'var(--font-hand)' }}
                    >
                      Quick Fun Facts
                    </div>
                    <ul className="space-y-1 text-xs font-mono">
                      {PORTFOLIO.funFacts.map((fact) => (
                        <li key={fact}>{fact}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default AboutApp;
