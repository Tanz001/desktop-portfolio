import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Folder,
  Terminal,
  MessageText,
  Search,
  FileText,
  Coffee,
} from 'pixelarticons/react';
import { CloudSun } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';
import { useOS } from '../context/OSContext';
import type { AppId } from '../types/os';

interface DesktopIconDef {
  id: AppId;
  label: string;
  accent: string;
  Icon: React.FC<React.SVGProps<SVGSVGElement>>;
}

const DESKTOP_ICONS: DesktopIconDef[] = [
  { id: 'about', label: 'About Me', accent: '#2F5DFF', Icon: BookOpen },
  { id: 'projects', label: 'Projects', accent: '#17A589', Icon: Folder },
  { id: 'terminal', label: 'Terminal', accent: '#1E2A44', Icon: Terminal },
  { id: 'messages', label: 'Messages', accent: '#F2A93B', Icon: MessageText },
  { id: 'devsearch', label: 'DevSearch', accent: '#2F5DFF', Icon: Search },
  { id: 'resume', label: 'Resume', accent: '#E04848', Icon: FileText },
];

export const Desktop: React.FC = () => {
  const { openApp, isMobile, reducedMotion } = useOS();
  const deskRef = useRef<HTMLDivElement>(null);

  // Typewriter cycling state
  const [titleIdx, setTitleIdx] = useState(0);
  const [displayed, setDisplayed] = useState(PORTFOLIO.rotatingTitles[0]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [polaroidsHovered, setPolaroidsHovered] = useState(false);

  // Mobile header live clock
  const [mobileTime, setMobileTime] = useState(() =>
    new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setMobileTime(
        new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
      );
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setDisplayed(PORTFOLIO.rotatingTitles[0]);
      return;
    }

    const full = PORTFOLIO.rotatingTitles[titleIdx];
    let delay = isDeleting ? 45 : 85;

    if (!isDeleting && displayed === full) {
      delay = 1900;
    } else if (isDeleting && displayed === '') {
      delay = 320;
    }

    const timer = window.setTimeout(() => {
      if (!isDeleting) {
        if (displayed.length < full.length) {
          setDisplayed(full.slice(0, displayed.length + 1));
        } else {
          setIsDeleting(true);
        }
      } else {
        if (displayed.length > 0) {
          setDisplayed(full.slice(0, displayed.length - 1));
        } else {
          setIsDeleting(false);
          setTitleIdx((prev) => (prev + 1) % PORTFOLIO.rotatingTitles.length);
        }
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [displayed, isDeleting, titleIdx, reducedMotion]);

  // Mobile scrollable home screen (<768px)
  if (isMobile) {
    return (
      <main className="relative z-10 min-h-screen pb-24 px-4 pt-3 flex flex-col gap-6 overflow-y-auto">
        {/* Top tray info */}
        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[var(--paper)] border-2 border-[var(--ink)] shadow-[3px_3px_0_var(--shadow-ink)] text-xs font-mono">
          <span className="font-bold text-[var(--ink)]">TanzOS</span>
          <div className="flex items-center gap-2 text-[var(--slate)]">
            <CloudSun className="w-4 h-4 text-[var(--amber)]" />
            <span>{PORTFOLIO.city}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums font-bold text-[var(--ink)]">
              {mobileTime}
            </span>
          </div>
        </div>

        {/* 3-Column Icon Grid */}
        <section aria-label="Desktop applications">
          <div className="grid grid-cols-3 gap-3">
            {DESKTOP_ICONS.map(({ id, label, accent, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => openApp(id)}
                aria-label={`Open ${label}`}
                className="flex flex-col items-center justify-center gap-2 p-3 min-h-[84px] rounded-2xl bg-[var(--paper)] border-2 border-[var(--ink)] shadow-[3px_3px_0_var(--shadow-ink)] active:translate-y-0.5 active:shadow-none"
              >
                <div
                  className="w-11 h-11 rounded-xl border-2 border-[var(--ink)] flex items-center justify-center text-white"
                  style={{ backgroundColor: accent }}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-mono font-bold text-[var(--ink)] leading-tight">
                  {label}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Hero Section */}
        <section className="px-1 pt-2">
          <p
            className="text-3xl text-[var(--accent)] leading-none mb-1"
            style={{ fontFamily: 'var(--font-hand)' }}
          >
            Hello, I&apos;m
          </p>
          <h1
            className="text-4xl font-extrabold tracking-tight leading-[0.98] text-[var(--ink)]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {PORTFOLIO.name.toUpperCase()}
          </h1>
          <div className="mt-3 flex items-center gap-1.5 text-sm font-mono font-medium text-[var(--slate)]">
            <span>{displayed}</span>
            <span
              aria-hidden="true"
              className="inline-block w-2.5 h-4 bg-[var(--accent)] animate-block-blink"
            />
          </div>
        </section>

        {/* Polaroids */}
        <section
          aria-label="Photos of Tanzeel and workstation"
          className="grid grid-cols-2 gap-3 pb-4"
        >
          <figure className="bg-[#FAF8F2] text-[#141A2A] p-2 pb-4 border-2 border-[var(--ink)] shadow-[4px_4px_0_var(--shadow-ink)] -rotate-1 rounded-sm">
            <div className="aspect-[3/4] overflow-hidden border border-[#141A2A]/20 bg-[#1E2A44]">
              <img
                src={PORTFOLIO.photos.portrait}
                alt="Portrait of Tanzeel Qaiser"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption
              className="mt-2 text-lg leading-tight text-center"
              style={{ fontFamily: 'var(--font-hand)' }}
            >
              {PORTFOLIO.photos.portraitCaption}
            </figcaption>
          </figure>

          <figure className="bg-[#FAF8F2] text-[#141A2A] p-2 pb-4 border-2 border-[var(--ink)] shadow-[4px_4px_0_var(--shadow-ink)] rotate-2 rounded-sm mt-4">
            <div className="aspect-[4/3] overflow-hidden border border-[#141A2A]/20 bg-[#1E2A44]">
              <img
                src={PORTFOLIO.photos.workstation}
                alt="Tanzeel Qaiser's coding workstation desk"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption
              className="mt-2 text-base leading-tight text-center"
              style={{ fontFamily: 'var(--font-hand)' }}
            >
              {PORTFOLIO.photos.workstationCaption}
            </figcaption>
          </figure>
        </section>
      </main>
    );
  }

  // Desktop OS Canvas (>=768px)
  return (
    <main
      ref={deskRef}
      className="relative z-10 h-[calc(100vh-64px)] w-full overflow-hidden select-none p-6 lg:p-10"
    >
      {/* Top-right subtle signature */}
      <div className="absolute top-6 right-8 text-xs font-mono text-[var(--slate)] tracking-tight">
        {PORTFOLIO.desktopTagline}
      </div>

      {/* Top-left Desktop Icons Grid */}
      <nav
        aria-label="Desktop applications"
        className="relative z-20 grid grid-cols-2 gap-x-4 gap-y-5 w-[216px]"
      >
        {DESKTOP_ICONS.map(({ id, label, accent, Icon }) => (
          <motion.button
            key={id}
            type="button"
            onClick={() => openApp(id)}
            aria-label={`Open ${label}`}
            whileHover={reducedMotion ? undefined : { y: -3 }}
            whileTap={reducedMotion ? undefined : { scale: 0.94 }}
            className="group flex flex-col items-center gap-1.5 p-2 rounded-xl focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          >
            <div
              className="w-14 h-14 rounded-2xl border-[2.5px] border-[var(--ink)] shadow-[4px_4px_0_var(--shadow-ink)] group-hover:shadow-[5px_6px_0_var(--shadow-ink)] transition-shadow flex items-center justify-center text-white relative"
              style={{ backgroundColor: accent }}
            >
              <Icon className="w-7 h-7" />
            </div>
            <span className="px-2 py-0.5 rounded-md text-xs font-mono font-bold text-[var(--ink)] bg-[var(--paper)]/85 border border-[var(--ink)]/20 group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-contrast)] group-hover:border-[var(--ink)] transition-colors whitespace-nowrap">
              {label}
            </span>
          </motion.button>
        ))}
      </nav>

      {/* Hero Center-Left + Polaroids Right */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-8 lg:pl-[275px] lg:pr-14 xl:pr-24 pb-8">
        {/* Hero Copy */}
        <div className="pointer-events-auto max-w-2xl z-10">
          <p
            className="text-3xl lg:text-4xl text-[var(--accent)] font-semibold mb-1 -rotate-1 inline-block"
            style={{ fontFamily: 'var(--font-hand)' }}
          >
            Hello, I&apos;m
          </p>
          <h1
            className="text-5xl lg:text-7xl xl:text-[5.25rem] font-extrabold tracking-tight leading-[0.94] text-[var(--ink)]"
            style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
          >
            TANZEEL
            <br />
            QAISER
          </h1>

          {/* Typewriter line */}
          <div className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--paper)] border-2 border-[var(--ink)] shadow-[4px_4px_0_var(--shadow-ink)]">
            <span className="text-xs font-mono font-bold text-[var(--teal)]">
              &gt;
            </span>
            <span className="text-base lg:text-lg font-mono font-medium text-[var(--ink)] min-w-[215px]">
              {displayed}
            </span>
            <span
              aria-hidden="true"
              className="inline-block w-2.5 h-5 bg-[var(--accent)] animate-block-blink"
            />
          </div>

          <p className="mt-4 text-xs font-mono text-[var(--slate)] max-w-md">
            Click any desktop icon or open Terminal to explore my work, field
            notebook, and playground.
          </p>
        </div>

        {/* Right Side: Stacked Polaroids held by Masking Tape */}
        <div
          className="pointer-events-auto relative hidden md:block w-[290px] lg:w-[340px] h-[390px] shrink-0 z-10"
          onMouseEnter={() => setPolaroidsHovered(true)}
          onMouseLeave={() => setPolaroidsHovered(false)}
        >
          {/* Masking Tape holding both polaroids together */}
          <div
            aria-hidden="true"
            className="masking-tape absolute -top-3 left-1/2 -translate-x-1/2 w-28 h-8 -rotate-6 z-30 pointer-events-none"
          />

          {/* Card 2 (Workstation — sits slightly behind & lower right) */}
          <motion.figure
            animate={
              reducedMotion
                ? undefined
                : polaroidsHovered
                  ? { rotate: 11, x: 44, y: 24 }
                  : { rotate: 6, x: 18, y: 26 }
            }
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            onClick={() => openApp('projects')}
            className="cursor-pointer absolute top-24 left-8 w-[225px] lg:w-[250px] bg-[#FAF8F2] text-[#141A2A] p-3 pb-5 border-[2.5px] border-[var(--ink)] shadow-[6px_6px_0_var(--shadow-ink)] rounded-[3px] z-10"
          >
            <div className="aspect-[4/3] w-full overflow-hidden border border-[#141A2A]/20 bg-[#1E2A44]">
              <img
                src={PORTFOLIO.photos.workstation}
                alt="Tanzeel Qaiser's workstation setup"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption
              className="mt-2.5 text-lg text-[#141A2A] leading-tight text-center"
              style={{ fontFamily: 'var(--font-hand)' }}
            >
              {PORTFOLIO.photos.workstationCaption}
            </figcaption>
          </motion.figure>

          {/* Card 1 (Portrait — sits in front & slightly tilted left) */}
          <motion.figure
            animate={
              reducedMotion
                ? undefined
                : polaroidsHovered
                  ? { rotate: -8, x: -34, y: -12 }
                  : { rotate: -4, x: -8, y: 0 }
            }
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            onClick={() => openApp('about')}
            className="cursor-pointer absolute top-2 left-0 w-[210px] lg:w-[235px] bg-[#FAF8F2] text-[#141A2A] p-3 pb-5 border-[2.5px] border-[var(--ink)] shadow-[6px_6px_0_var(--shadow-ink)] rounded-[3px] z-20"
          >
            <div className="aspect-[4/5] w-full overflow-hidden border border-[#141A2A]/20 bg-[#1E2A44]">
              <img
                src={PORTFOLIO.photos.portrait}
                alt="Tanzeel Qaiser portrait"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption
              className="mt-2.5 text-xl text-[#141A2A] leading-tight text-center"
              style={{ fontFamily: 'var(--font-hand)' }}
            >
              {PORTFOLIO.photos.portraitCaption}
            </figcaption>
          </motion.figure>
        </div>
      </div>

      {/* Draggable Laptop Stickers scattered on the desktop */}
      {/* Sticker 1: React Atom */}
      <motion.div
        drag={!reducedMotion}
        dragConstraints={deskRef}
        dragElastic={0.12}
        whileHover={reducedMotion ? undefined : { scale: 1.07, rotate: -6 }}
        whileDrag={{ scale: 1.12, zIndex: 35 }}
        title="Drag me around!"
        className="hidden lg:flex items-center gap-2 px-3 py-2 rounded-full bg-[#1E2A44] text-[#61DAFB] border-[2.5px] border-white shadow-[4px_4px_0_var(--shadow-ink)] absolute bottom-10 left-[295px] -rotate-6 cursor-grab active:cursor-grabbing z-20"
      >
        <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
          <circle cx="16" cy="16" r="2.7" fill="#61DAFB" />
          <ellipse
            cx="16"
            cy="16"
            rx="13"
            ry="5"
            stroke="#61DAFB"
            strokeWidth="1.8"
          />
          <ellipse
            cx="16"
            cy="16"
            rx="13"
            ry="5"
            stroke="#61DAFB"
            strokeWidth="1.8"
            transform="rotate(60 16 16)"
          />
          <ellipse
            cx="16"
            cy="16"
            rx="13"
            ry="5"
            stroke="#61DAFB"
            strokeWidth="1.8"
            transform="rotate(120 16 16)"
          />
        </svg>
        <span className="font-mono text-xs font-bold text-[#F6F4EF]">
          React + TS
        </span>
      </motion.div>

      {/* Sticker 2: git push --force warning */}
      <motion.div
        drag={!reducedMotion}
        dragConstraints={deskRef}
        dragElastic={0.12}
        whileHover={reducedMotion ? undefined : { scale: 1.07, rotate: 4 }}
        whileDrag={{ scale: 1.12, zIndex: 35 }}
        title="Drag me around!"
        className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#F2A93B] text-[#141A2A] border-[2.5px] border-[#141A2A] shadow-[4px_4px_0_var(--shadow-ink)] absolute bottom-14 left-[490px] rotate-3 cursor-grab active:cursor-grabbing z-20"
      >
        <span className="text-sm font-extrabold">⚠</span>
        <span className="font-mono text-[11px] font-bold tracking-tight">
          git push --force
        </span>
      </motion.div>

      {/* Sticker 3: Coffee Fuel */}
      <motion.div
        drag={!reducedMotion}
        dragConstraints={deskRef}
        dragElastic={0.12}
        whileHover={reducedMotion ? undefined : { scale: 1.08, rotate: -3 }}
        whileDrag={{ scale: 1.12, zIndex: 35 }}
        title="Drag me around!"
        className="hidden xl:flex items-center gap-2 px-3 py-2 rounded-2xl bg-[#FAF8F2] text-[#141A2A] border-[2.5px] border-[#141A2A] shadow-[4px_4px_0_var(--shadow-ink)] absolute top-14 left-[410px] rotate-6 cursor-grab active:cursor-grabbing z-20"
      >
        <Coffee className="w-5 h-5 text-[#1E2A44]" />
        <span
          className="text-lg font-bold leading-none"
          style={{ fontFamily: 'var(--font-hand)' }}
        >
          fueled by coffee
        </span>
      </motion.div>
    </main>
  );
};
