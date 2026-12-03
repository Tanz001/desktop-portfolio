import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PORTFOLIO } from '../data/portfolio';
import { useOS } from '../context/OSContext';

const BIOS_LINES = [
  'TanzOS v1.0 — booting...',
  '[ OK ] Loading coffee.service',
  '[ OK ] Compiling personality',
  '[ OK ] Mounting /projects',
  '[ OK ] Starting desktop environment',
];

export const BootScreen: React.FC = () => {
  const { showBoot, finishBoot, reducedMotion } = useOS();
  const [phase, setPhase] = useState<'bios' | 'splash' | 'done'>('bios');
  const [visibleLines, setVisibleLines] = useState<number>(0);
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    if (!showBoot) return;

    if (reducedMotion) {
      setVisibleLines(BIOS_LINES.length);
      const t1 = window.setTimeout(() => setPhase('splash'), 450);
      const t2 = window.setTimeout(() => setProgress(100), 550);
      const t3 = window.setTimeout(() => finishBoot(), 1100);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
        window.clearTimeout(t3);
      };
    }

    setPhase('bios');
    setVisibleLines(0);
    setProgress(0);

    const timers: number[] = [];

    // Type out BIOS lines across ~1.2s
    BIOS_LINES.forEach((_, idx) => {
      timers.push(
        window.setTimeout(() => {
          setVisibleLines(idx + 1);
        }, 140 + idx * 210)
      );
    });

    // Switch to splash monogram + cobalt bar
    timers.push(
      window.setTimeout(() => {
        setPhase('splash');
      }, 1300)
    );

    // Fill cobalt progress bar smoothly
    timers.push(
      window.setTimeout(() => {
        setProgress(38);
      }, 1420)
    );
    timers.push(
      window.setTimeout(() => {
        setProgress(76);
      }, 1780)
    );
    timers.push(
      window.setTimeout(() => {
        setProgress(100);
      }, 2120)
    );

    // Fade into desktop
    timers.push(
      window.setTimeout(() => {
        finishBoot();
      }, 2520)
    );

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [showBoot, finishBoot, reducedMotion]);

  return (
    <AnimatePresence>
      {showBoot && (
        <motion.div
          key="tanzos-boot"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="fixed inset-0 z-[200] bg-[#090D16] text-[#E6E9F0] flex flex-col justify-between p-6 sm:p-10 font-mono select-none"
          role="dialog"
          aria-modal="true"
          aria-label="TanzOS Boot Sequence"
        >
          {/* Top bar with BIOS header + Skip button */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#17A589]/80 tracking-wider">
              TANZ-BIOS 2026.12 · MEMORY OK
            </span>
            <button
              type="button"
              onClick={finishBoot}
              aria-label="Skip boot screen"
              className="px-3 py-1.5 text-xs font-medium text-[#E6E9F0] border border-[#E6E9F0]/30 rounded-md hover:border-[#2F5DFF] hover:text-white hover:bg-[#2F5DFF]/20 transition-colors focus-visible:outline-2 focus-visible:outline-[#2F5DFF]"
            >
              Skip →
            </button>
          </div>

          {/* Main center area */}
          <div className="flex-1 flex items-center justify-center">
            <AnimatePresence mode="wait">
              {phase === 'bios' ? (
                <motion.div
                  key="bios-log"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="w-full max-w-xl space-y-2.5 text-sm sm:text-base"
                >
                  {BIOS_LINES.slice(0, visibleLines).map((line, i) => {
                    const isOk = line.startsWith('[ OK ]');
                    return (
                      <div key={i} className="flex items-start gap-2 leading-relaxed">
                        {isOk ? (
                          <>
                            <span className="text-[#17A589] font-bold shrink-0">
                              [ OK ]
                            </span>
                            <span className="text-[#B8F2E6]">
                              {line.replace('[ OK ] ', '')}
                            </span>
                          </>
                        ) : (
                          <span className="text-[#45E3C2] font-bold">{line}</span>
                        )}
                      </div>
                    );
                  })}
                  <div className="inline-block w-2.5 h-4 bg-[#17A589] animate-block-blink mt-1" />
                </motion.div>
              ) : (
                <motion.div
                  key="splash-logo"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col items-center text-center gap-5 w-full max-w-xs"
                >
                  {/* TQ Monogram in rounded square */}
                  <div className="w-24 h-24 rounded-2xl bg-[#1E2A44] border-[3px] border-[#E6E9F0] shadow-[6px_6px_0_#2F5DFF] flex flex-col items-center justify-center relative">
                    <span
                      className="text-4xl font-extrabold tracking-tight text-[#F6F4EF]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      TQ
                    </span>
                    <span className="text-[10px] text-[#17A589] tracking-widest mt-0.5">
                      OS 1.0
                    </span>
                  </div>

                  <div>
                    <h1
                      className="text-2xl font-extrabold text-[#F6F4EF] tracking-tight"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {PORTFOLIO.firstName}&apos;s Workspace
                    </h1>
                    <p className="text-xs text-[#9BA5B8] mt-1">Loading...</p>
                  </div>

                  {/* Cobalt Progress Bar */}
                  <div className="w-full h-4 rounded-full bg-[#182033] border-2 border-[#E6E9F0]/80 p-0.5 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-[#2F5DFF]"
                      initial={{ width: '0%' }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.35, ease: 'easeOut' }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom hint */}
          <div className="text-center text-[11px] text-[#9BA5B8]/70">
            Press Skip anytime · Built for curious minds &amp; recruiters
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
