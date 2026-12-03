import React, { useState } from 'react';
import {
  Check,
  Info,
  LayoutPanelLeft,
  Moon,
  Palette,
  RotateCcw,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useOS } from '../../context/OSContext';
import { WallpaperThumbnail } from '../../components/WallpaperBackground';
import { soundManager } from '../../lib/sound';
import type { AccentId, WallpaperId } from '../../types/os';

type SettingsTab = 'personalize' | 'taskbar' | 'sound' | 'about';

const WALLPAPERS: { id: WallpaperId; label: string }[] = [
  { id: 'blueprint', label: 'Blueprint' },
  { id: 'midnight-code', label: 'Midnight Code' },
  { id: 'circuit-board', label: 'Circuit Board' },
  { id: 'sandstone', label: 'Sandstone' },
  { id: 'terminal-green', label: 'Terminal Green' },
];

const ACCENTS: { id: AccentId; label: string; hex: string }[] = [
  { id: 'cobalt', label: 'Cobalt', hex: '#2F5DFF' },
  { id: 'teal', label: 'Teal', hex: '#17A589' },
  { id: 'amber', label: 'Amber', hex: '#F2A93B' },
  { id: 'red', label: 'Crimson', hex: '#E04848' },
];

export const SettingsApp: React.FC = () => {
  const { settings, updateSettings, rebootOS } = useOS();
  const [tab, setTab] = useState<SettingsTab>('personalize');

  const tabs: { id: SettingsTab; label: string; Icon: React.FC<{ className?: string }> }[] = [
    { id: 'personalize', label: 'Personalize', Icon: Palette },
    { id: 'taskbar', label: 'Taskbar', Icon: LayoutPanelLeft },
    { id: 'sound', label: 'Sound', Icon: Volume2 },
    { id: 'about', label: 'About', Icon: Info },
  ];

  return (
    <div className="h-full flex flex-col sm:flex-row bg-[var(--paper)] min-h-0">
      {/* Left Sidebar Tabs */}
      <aside className="sm:w-48 p-3 border-b-2 sm:border-b-0 sm:border-r-2 border-[var(--ink)] bg-[var(--paper-elevated)] flex sm:flex-col gap-1.5 overflow-x-auto shrink-0">
        {tabs.map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                soundManager.playClick();
                setTab(id);
              }}
              className={`px-3.5 py-2 rounded-full text-xs font-mono font-bold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors border-2 ${
                active
                  ? 'bg-[#2F5DFF] text-white border-[var(--ink)] shadow-[2px_2px_0_var(--shadow-ink)]'
                  : 'border-transparent text-[var(--ink)] hover:bg-[var(--paper)]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </aside>

      {/* Main Content Panel */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {tab === 'personalize' && (
          <>
            {/* Theme Light / Dark Toggle */}
            <section className="space-y-2.5">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--slate)]">
                Appearance Mode
              </h3>
              <div className="grid grid-cols-2 gap-3 max-w-sm">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    updateSettings({ theme: 'light' });
                  }}
                  className={`py-2.5 px-4 rounded-xl text-xs font-mono font-bold border-2 border-[var(--ink)] flex items-center justify-center gap-2 ${
                    settings.theme === 'light'
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-[2px_2px_0_var(--shadow-ink)]'
                      : 'tanz-btn'
                  }`}
                >
                  <Sun className="w-4 h-4" /> Light Desk
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    updateSettings({ theme: 'dark' });
                  }}
                  className={`py-2.5 px-4 rounded-xl text-xs font-mono font-bold border-2 border-[var(--ink)] flex items-center justify-center gap-2 ${
                    settings.theme === 'dark'
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-[2px_2px_0_var(--shadow-ink)]'
                      : 'tanz-btn'
                  }`}
                >
                  <Moon className="w-4 h-4" /> Midnight Dark
                </button>
              </div>
            </section>

            {/* Accent Color Picker */}
            <section className="space-y-2.5">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--slate)]">
                Accent Colour
              </h3>
              <div className="flex flex-wrap gap-3">
                {ACCENTS.map((acc) => {
                  const selected = settings.accent === acc.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        soundManager.playClick();
                        updateSettings({ accent: acc.id });
                      }}
                      aria-label={`Select ${acc.label} accent`}
                      className={`px-3 py-2 rounded-xl border-2 border-[var(--ink)] flex items-center gap-2 text-xs font-mono font-bold transition-transform ${
                        selected
                          ? 'bg-[var(--paper-elevated)] shadow-[3px_3px_0_var(--shadow-ink)] -translate-y-0.5'
                          : 'bg-[var(--paper)] opacity-80 hover:opacity-100'
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full border-2 border-[var(--ink)] flex items-center justify-center"
                        style={{ backgroundColor: acc.hex }}
                      >
                        {selected && (
                          <Check
                            className={`w-3 h-3 ${
                              acc.id === 'amber' ? 'text-[#141A2A]' : 'text-white'
                            }`}
                            strokeWidth={3.5}
                          />
                        )}
                      </span>
                      <span>{acc.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Wallpaper Picker (5 Generated Options) */}
            <section className="space-y-2.5">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--slate)]">
                Desktop Wallpaper
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {WALLPAPERS.map((wp) => {
                  const selected = settings.wallpaper === wp.id;
                  return (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() => {
                        soundManager.playClick();
                        updateSettings({ wallpaper: wp.id });
                      }}
                      aria-label={`Select ${wp.label} wallpaper`}
                      className={`group text-left rounded-xl border-2 border-[var(--ink)] overflow-hidden transition-transform ${
                        selected
                          ? 'ring-2 ring-[var(--accent)] shadow-[4px_4px_0_var(--shadow-ink)] -translate-y-0.5'
                          : 'shadow-[2px_2px_0_var(--shadow-ink)] hover:-translate-y-0.5'
                      }`}
                    >
                      <div className="h-20 w-full relative border-b-2 border-[var(--ink)]">
                        <WallpaperThumbnail id={wp.id} />
                        {selected && (
                          <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] border-2 border-[var(--ink)] flex items-center justify-center">
                            <Check className="w-3.5 h-3.5" strokeWidth={3} />
                          </span>
                        )}
                      </div>
                      <div className="px-2.5 py-1.5 bg-[var(--paper-elevated)] text-[11px] font-mono font-bold text-[var(--ink)] truncate">
                        {wp.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {tab === 'taskbar' && (
          <div className="space-y-6">
            <section className="space-y-2.5">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--slate)]">
                Dock Icon Alignment
              </h3>
              <div className="grid grid-cols-2 gap-3 max-w-xs">
                {(['left', 'center'] as const).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      updateSettings({ taskbarPosition: pos });
                    }}
                    className={`py-2.5 px-4 rounded-xl text-xs font-mono font-bold capitalize border-2 border-[var(--ink)] ${
                      settings.taskbarPosition === pos
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-[2px_2px_0_var(--shadow-ink)]'
                        : 'tanz-btn'
                    }`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-2.5">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--slate)]">
                System Tray Display
              </h3>
              <label className="flex items-center justify-between max-w-sm p-3.5 rounded-xl bg-[var(--paper-elevated)] border-2 border-[var(--ink)] shadow-[3px_3px_0_var(--shadow-ink)] cursor-pointer">
                <span className="text-xs font-mono font-bold text-[var(--ink)]">
                  Show Clock &amp; Date
                </span>
                <input
                  type="checkbox"
                  checked={settings.showClock}
                  onChange={(e) => {
                    soundManager.playClick();
                    updateSettings({ showClock: e.target.checked });
                  }}
                  className="w-5 h-5 accent-[var(--cobalt)]"
                />
              </label>
            </section>
          </div>
        )}

        {tab === 'sound' && (
          <div className="space-y-6 max-w-md">
            <section className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono font-bold">
                <label htmlFor="sys-vol">System Volume (UI Synth)</label>
                <span className="tabular-nums text-[var(--accent)]">
                  {settings.muted
                    ? 'Muted'
                    : `${Math.round(settings.systemVolume * 100)}%`}
                </span>
              </div>
              <input
                id="sys-vol"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.muted ? 0 : settings.systemVolume}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  updateSettings({ systemVolume: v, muted: false });
                }}
                className="w-full tanz-striped-slider"
              />
            </section>

            <section className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono font-bold">
                <label htmlFor="music-vol">Music Volume (Cassette Deck)</label>
                <span className="tabular-nums text-[var(--teal)]">
                  {settings.muted
                    ? 'Muted'
                    : `${Math.round(settings.musicVolume * 100)}%`}
                </span>
              </div>
              <input
                id="music-vol"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.muted ? 0 : settings.musicVolume}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  updateSettings({ musicVolume: v, muted: false });
                }}
                className="w-full tanz-striped-slider"
              />
            </section>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => updateSettings({ muted: !settings.muted })}
                className="tanz-btn px-4 py-2 rounded-xl text-xs font-mono font-bold inline-flex items-center gap-2"
              >
                {settings.muted ? (
                  <>
                    <Volume2 className="w-4 h-4" /> Unmute Audio
                  </>
                ) : (
                  <>
                    <VolumeX className="w-4 h-4" /> Mute Everything
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => soundManager.playSuccess()}
                className="tanz-btn-accent px-4 py-2 rounded-xl text-xs font-mono font-bold"
              >
                Test Synth Chime
              </button>
            </div>
          </div>
        )}

        {tab === 'about' && (
          <div className="space-y-5 max-w-md">
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-2xl bg-[#1E2A44] text-[#F6F4EF] border-[3px] border-[var(--ink)] shadow-[4px_4px_0_var(--shadow-ink)] flex items-center justify-center text-2xl font-extrabold shrink-0"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                TQ
              </div>
              <div>
                <h3
                  className="text-2xl font-extrabold text-[var(--ink)]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  TanzOS v1.0
                </h3>
                <p className="text-xs font-mono text-[var(--slate)]">
                  Midnight Workshop Edition
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--paper-elevated)] border-2 border-[var(--ink)] shadow-[3px_3px_0_var(--shadow-ink)] space-y-2 text-xs font-mono leading-relaxed">
              <p className="font-bold text-[var(--ink)]">
                TanzOS v1.0 — built with React, TypeScript &amp; too much coffee.
              </p>
              <p className="text-[var(--slate)]">
                Crafted by Tanzeel Qaiser. Powered by Vite, Tailwind CSS, Framer
                Motion, Matter.js, Pixelarticons, Open-Meteo, and procedural Web
                Audio synthesis.
              </p>
            </div>

            <button
              type="button"
              onClick={rebootOS}
              className="tanz-btn px-4 py-2 rounded-xl text-xs font-mono font-bold inline-flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Replay Boot Sequence
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsApp;
