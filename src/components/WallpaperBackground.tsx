import React from 'react';
import { useOS } from '../context/OSContext';
import type { WallpaperId } from '../types/os';

export const WallpaperThumbnail: React.FC<{ id: WallpaperId }> = ({ id }) => {
  switch (id) {
    case 'blueprint':
      return (
        <div
          className="w-full h-full relative overflow-hidden"
          style={{
            backgroundColor: '#E8E6E1',
            backgroundImage:
              'linear-gradient(to right, rgba(20,26,42,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,26,42,0.12) 1px, transparent 1px)',
            backgroundSize: '12px 12px',
          }}
        >
          <svg
            viewBox="0 0 120 72"
            className="w-full h-full opacity-35 text-[#1E2A44]"
            fill="none"
          >
            <path
              d="M8 52 H36 L48 34 H88"
              stroke="currentColor"
              strokeWidth="2"
            />
            <circle cx="88" cy="34" r="3" fill="currentColor" />
            <path
              d="M22 18 Q36 8 50 18 T78 18"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
          </svg>
        </div>
      );
    case 'midnight-code':
      return (
        <div className="w-full h-full bg-[#0F172A] p-2 flex flex-col justify-center gap-1.5 overflow-hidden">
          <div className="h-1.5 w-14 rounded bg-[#2F5DFF]/50" />
          <div className="h-1.5 w-20 rounded bg-[#17A589]/40 ml-3" />
          <div className="h-1.5 w-12 rounded bg-[#F2A93B]/40 ml-3" />
          <div className="h-1.5 w-16 rounded bg-[#E6E9F0]/25" />
        </div>
      );
    case 'circuit-board':
      return (
        <div className="w-full h-full bg-[#111E28] relative overflow-hidden">
          <svg viewBox="0 0 120 72" className="w-full h-full text-[#17A589]" fill="none">
            <path
              d="M10 18 H44 L56 30 H110 M10 54 H30 L42 42 H76 L88 54 H112"
              stroke="currentColor"
              strokeWidth="2"
              strokeOpacity="0.65"
            />
            <circle cx="44" cy="18" r="3" fill="currentColor" />
            <circle cx="76" cy="42" r="3" fill="currentColor" />
            <circle cx="30" cy="54" r="2.5" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>
      );
    case 'sandstone':
      return (
        <div
          className="w-full h-full"
          style={{
            backgroundColor: '#EDE5D8',
            backgroundImage: 'radial-gradient(rgba(30,42,68,0.22) 1.4px, transparent 1.4px)',
            backgroundSize: '10px 10px',
          }}
        />
      );
    case 'terminal-green':
      return (
        <div
          className="w-full h-full bg-[#07150F] relative overflow-hidden"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(23,165,137,0.16) 0px, rgba(23,165,137,0.16) 1px, transparent 1px, transparent 4px)',
          }}
        >
          <span className="absolute bottom-1.5 left-2 text-[9px] font-mono text-[#2CE6A6]/75">
            &gt;_
          </span>
        </div>
      );
  }
};

export const WallpaperBackground: React.FC = () => {
  const { settings } = useOS();
  const { wallpaper, theme } = settings;
  const isDark = theme === 'dark';

  if (wallpaper === 'midnight-code') {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none select-none overflow-hidden transition-colors duration-300"
        style={{
          backgroundColor: isDark ? '#0B101D' : '#161F33',
          backgroundImage:
            'radial-gradient(circle at 20% 25%, rgba(47,93,255,0.14), transparent 45%), radial-gradient(circle at 80% 75%, rgba(23,165,137,0.12), transparent 45%)',
        }}
      >
        <div className="absolute inset-0 opacity-[0.09] font-mono text-xs text-[#9DB4FF] leading-7 p-10 whitespace-pre overflow-hidden">
          {Array.from({ length: 28 }).map((_, i) => (
            <div key={i}>
              {i % 4 === 0 &&
                `const tanzOS = createWorkspace({ owner: "Tanzeel Qaiser", coffee: Infinity });`}
              {i % 4 === 1 &&
                `  await shipFeature({ performance: "60fps", bugs: 0, craft: "high" });`}
              {i % 4 === 2 &&
                `// circuit-bus::0x${(i * 17 + 1024).toString(16)}  latency=0.4ms  ok`}
              {i % 4 === 3 && `export default function buildNextThing() { return "🚀"; }`}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (wallpaper === 'circuit-board') {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none select-none overflow-hidden transition-colors duration-300"
        style={{
          backgroundColor: isDark ? '#0B161E' : '#DCE7E5',
        }}
      >
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="pcb-pattern"
              width="140"
              height="140"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 30 H40 L55 45 H100 M100 45 L115 30 H140 M30 140 V95 L50 75 H90 L110 95 V140 M0 110 H20"
                fill="none"
                stroke="#17A589"
                strokeWidth="1.5"
                strokeOpacity={isDark ? '0.22' : '0.2'}
              />
              <circle
                cx="40"
                cy="30"
                r="3"
                fill="#17A589"
                fillOpacity={isDark ? '0.32' : '0.26'}
              />
              <circle
                cx="100"
                cy="45"
                r="3.5"
                fill="none"
                stroke="#17A589"
                strokeWidth="1.5"
                strokeOpacity={isDark ? '0.35' : '0.28'}
              />
              <circle
                cx="50"
                cy="75"
                r="3"
                fill="#17A589"
                fillOpacity={isDark ? '0.32' : '0.26'}
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#pcb-pattern)" />
        </svg>
      </div>
    );
  }

  if (wallpaper === 'sandstone') {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none select-none transition-colors duration-300"
        style={{
          backgroundColor: isDark ? '#1A1816' : '#ECE5D8',
          backgroundImage: isDark
            ? 'radial-gradient(rgba(242,169,59,0.16) 1.5px, transparent 1.5px)'
            : 'radial-gradient(rgba(30,42,68,0.14) 1.5px, transparent 1.5px)',
          backgroundSize: '22px 22px',
        }}
      />
    );
  }

  if (wallpaper === 'terminal-green') {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none select-none overflow-hidden transition-colors duration-300"
        style={{
          backgroundColor: '#07140E',
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(23,165,137,0.12) 0px, rgba(23,165,137,0.12) 1px, transparent 1px, transparent 4px), radial-gradient(circle at 50% 40%, rgba(23,165,137,0.16), transparent 65%)',
        }}
      />
    );
  }

  // Default: "Blueprint" — warm concrete off-white (or dark navy in dark mode) + faint blueprint grid + hand-drawn circuit traces & squiggles at ~8% opacity
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none select-none overflow-hidden transition-colors duration-300"
      style={{
        backgroundColor: 'var(--desk-bg)',
        backgroundImage: `
          linear-gradient(to right, var(--grid-line) 1px, transparent 1px),
          linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)
        `,
        backgroundSize: '28px 28px',
      }}
    >
      <svg
        className="w-full h-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g
          stroke={isDark ? '#E6E9F0' : '#1E2A44'}
          strokeOpacity="0.08"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Top-left to center circuit trace */}
          <path d="M 80 120 H 230 L 270 160 H 460" />
          <circle cx="80" cy="120" r="5" />
          <circle cx="460" cy="160" r="5" />
          <path d="M 270 160 V 260 L 310 300 H 390" />
          <circle cx="390" cy="300" r="4" />

          {/* Hand-drawn squiggle bottom-left */}
          <path d="M 90 680 Q 130 645 170 680 T 250 680 T 330 680" />
          <path d="M 110 712 Q 145 688 180 712 T 250 712" strokeDasharray="6 8" />

          {/* Right side schematic lines */}
          <path d="M 1360 210 H 1190 L 1140 260 V 420 L 1185 465 H 1330" />
          <circle cx="1360" cy="210" r="5" />
          <circle cx="1330" cy="465" r="5" />
          <rect x="1098" y="318" width="22" height="44" rx="4" />

          {/* Bottom-right dotted arc & nodes */}
          <path d="M 880 760 H 1040 L 1090 710 H 1260" />
          <circle cx="880" cy="760" r="4.5" />
          <circle cx="1260" cy="710" r="5" />
          <path d="M 620 90 C 660 65, 700 125, 745 92 C 785 65, 825 115, 865 88" />

          {/* Subtle resistor & capacitor blueprint glyphs */}
          <path d="M 520 790 H 555 L 563 778 L 575 802 L 587 778 L 599 802 L 607 790 H 642" />
          <path d="M 960 140 V 185 M 942 185 H 978 M 942 197 H 978 M 960 197 V 242" />
        </g>
      </svg>
    </div>
  );
};
