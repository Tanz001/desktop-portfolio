import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Minus, X } from 'lucide-react';
import { useOS } from '../context/OSContext';
import type { WindowState } from '../types/os';

interface WindowFrameProps {
  win: WindowState;
  children: React.ReactNode;
  noPadding?: boolean;
}

export const WindowFrame: React.FC<WindowFrameProps> = ({
  win,
  children,
  noPadding = false,
}) => {
  const {
    activeAppId,
    focusApp,
    closeApp,
    minimizeApp,
    updateWindowPosition,
    isMobile,
    reducedMotion,
  } = useOS();

  const containerRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const isActive = activeAppId === win.id;

  // Focus trap inside the active window
  useEffect(() => {
    if (!isActive || !containerRef.current) return;
    const node = containerRef.current;

    const getFocusable = () =>
      Array.from(
        node.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const focusable = getFocusable();
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first || !node.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last || !node.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    node.addEventListener('keydown', handleTab);
    return () => node.removeEventListener('keydown', handleTab);
  }, [isActive]);

  const handleTitlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile) return;
    if ((e.target as HTMLElement).closest('button')) return;
    focusApp(win.id);

    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: win.x,
      origY: win.y,
    };

    const onMove = (moveEvent: PointerEvent) => {
      const ds = dragStateRef.current;
      if (!ds) return;
      const dx = moveEvent.clientX - ds.startX;
      const dy = moveEvent.clientY - ds.startY;
      const maxX = Math.max(20, window.innerWidth - 140);
      const maxY = Math.max(20, window.innerHeight - 120);
      const clampedX = Math.min(maxX, Math.max(-win.width + 140, ds.origX + dx));
      const clampedY = Math.min(maxY, Math.max(8, ds.origY + dy));
      updateWindowPosition(win.id, clampedX, clampedY);
    };

    const onUp = () => {
      dragStateRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Mobile: full-screen bottom sheet
  if (isMobile) {
    return (
      <motion.section
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-label={win.title}
        initial={reducedMotion ? { opacity: 0 } : { y: '100%', opacity: 0.5 }}
        animate={reducedMotion ? { opacity: 1 } : { y: 0, opacity: 1 }}
        exit={reducedMotion ? { opacity: 0 } : { y: '100%', opacity: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
        style={{ zIndex: win.zIndex + 20 }}
        className="fixed inset-0 bg-[var(--paper)] flex flex-col overflow-hidden"
      >
        <header className="flex items-center justify-between px-4 py-3 border-b-[3px] border-[var(--ink)] bg-[var(--paper-elevated)] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full border-2 border-[var(--ink)] shrink-0" />
            <h2 className="font-mono font-bold text-sm truncate text-[var(--ink)]">
              {win.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => closeApp(win.id)}
            aria-label={`Close ${win.title}`}
            className="w-11 h-11 rounded-full bg-[var(--danger)] text-white border-2 border-[var(--ink)] shadow-[2px_2px_0_var(--shadow-ink)] flex items-center justify-center shrink-0 active:translate-y-0.5"
          >
            <X className="w-5 h-5" strokeWidth={2.75} />
          </button>
        </header>
        <div className={`flex-1 overflow-auto ${noPadding ? '' : 'p-4'}`}>
          {children}
        </div>
      </motion.section>
    );
  }

  // Desktop: draggable retro neo-brutalist window
  return (
    <motion.section
      ref={containerRef}
      role="dialog"
      aria-label={win.title}
      onPointerDown={() => {
        if (!isActive) focusApp(win.id);
      }}
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
      animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.88 }}
      transition={
        reducedMotion
          ? { duration: 0.16 }
          : { type: 'spring', stiffness: 420, damping: 30, mass: 0.85 }
      }
      style={{
        zIndex: win.zIndex,
        left: win.x,
        top: win.y,
        width: win.width,
        height: win.height,
      }}
      className={`fixed tanz-window flex flex-col overflow-hidden ${
        isActive ? 'ring-2 ring-[var(--accent)]/40' : ''
      }`}
    >
      {/* Window Title Bar */}
      <div
        onPointerDown={handleTitlePointerDown}
        className="h-11 px-3.5 border-b-[3px] border-[var(--ink)] bg-[var(--paper-elevated)] flex items-center justify-between select-none shrink-0 cursor-grab active:cursor-grabbing"
      >
        {/* Left: three small hollow circles + minimize action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => minimizeApp(win.id)}
            aria-label={`Minimize ${win.title}`}
            title="Minimize to taskbar"
            className="w-4 h-4 rounded-full border-2 border-[var(--ink)] hover:bg-[var(--amber)] transition-colors flex items-center justify-center group"
          >
            <Minus className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 text-[#141A2A]" />
          </button>
          <span
            aria-hidden="true"
            className="w-3.5 h-3.5 rounded-full border-2 border-[var(--ink)]"
          />
          <span
            aria-hidden="true"
            className="w-3.5 h-3.5 rounded-full border-2 border-[var(--ink)]"
          />
        </div>

        {/* Centered bold JetBrains Mono title */}
        <h2 className="font-mono font-bold text-xs sm:text-sm text-[var(--ink)] truncate px-3 text-center">
          {win.title}
        </h2>

        {/* Right: round red close button (--danger, white X) */}
        <button
          type="button"
          onClick={() => closeApp(win.id)}
          aria-label={`Close ${win.title}`}
          title="Close (Esc)"
          className="w-7 h-7 rounded-full bg-[var(--danger)] text-white border-2 border-[var(--ink)] shadow-[2px_2px_0_var(--shadow-ink)] hover:brightness-110 active:translate-y-0.5 active:shadow-none flex items-center justify-center transition-transform shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
        >
          <X className="w-4 h-4" strokeWidth={3} />
        </button>
      </div>

      {/* Window Content */}
      <div
        className={`flex-1 overflow-auto min-h-0 ${
          noPadding ? '' : 'p-4 sm:p-5'
        }`}
      >
        {children}
      </div>
    </motion.section>
  );
};
