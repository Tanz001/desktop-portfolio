import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Gear,
  Gamepad,
  Music,
  CloudSun,
  Volume2,
  VolumeX,
  Wifi,
  BookOpen,
  Folder,
  Terminal,
  MessageText,
  Search,
  FileText,
} from 'pixelarticons/react';
import {
  Droplets,
  Github,
  Linkedin,
  Mail,
  RefreshCw,
  RotateCcw,
  Sun,
  Moon,
  Wind,
  CloudRain,
} from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';
import { useOS } from '../context/OSContext';
import { soundManager } from '../lib/sound';
import type { AppId } from '../types/os';

interface WeatherState {
  temp: number;
  humidity: number;
  precipitation: number;
  wind: number;
  condition: string;
  loading: boolean;
  error: boolean;
}

function decodeWeatherCode(code: number): string {
  if (code === 0) return 'Clear Sky';
  if (code <= 3) return 'Partly Cloudy';
  if (code <= 48) return 'Hazy / Fog';
  if (code <= 67) return 'Rain Showers';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Heavy Rain';
  return 'Thunderstorm';
}

const ALL_APPS: {
  id: AppId;
  label: string;
  Icon: React.FC<React.SVGProps<SVGSVGElement>>;
}[] = [
  { id: 'about', label: 'About Me', Icon: BookOpen },
  { id: 'projects', label: 'Projects', Icon: Folder },
  { id: 'terminal', label: 'Terminal', Icon: Terminal },
  { id: 'messages', label: 'Messages', Icon: MessageText },
  { id: 'devsearch', label: 'DevSearch', Icon: Search },
  { id: 'resume', label: 'Resume', Icon: FileText },
  { id: 'settings', label: 'Settings', Icon: Gear },
  { id: 'snake', label: 'Snake', Icon: Gamepad },
  { id: 'music', label: 'Music', Icon: Music },
];

type PopoverKey = 'weather' | 'volume' | 'wifi' | 'start' | null;

export const Taskbar: React.FC = () => {
  const {
    settings,
    updateSettings,
    windows,
    activeAppId,
    openApp,
    toggleAppFromTaskbar,
    isMobile,
    isMusicPlaying,
    rebootOS,
  } = useOS();

  const [openPopover, setOpenPopover] = useState<PopoverKey>(null);
  const [now, setNow] = useState<Date>(() => new Date());
  const [weather, setWeather] = useState<WeatherState>({
    temp: 24,
    humidity: 48,
    precipitation: 0,
    wind: 9,
    condition: 'Clear Sky',
    loading: true,
    error: false,
  });

  const barRef = useRef<HTMLDivElement>(null);

  // Live clock
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Fetch live Open-Meteo weather for Lahore
  const fetchWeather = async () => {
    setWeather((w) => ({ ...w, loading: true, error: false }));
    try {
      const { latitude, longitude } = PORTFOLIO.cityCoords;
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Weather fetch failed');
      const data = await res.json();
      const cur = data.current;
      setWeather({
        temp: Math.round(cur.temperature_2m),
        humidity: Math.round(cur.relative_humidity_2m),
        precipitation: Number(cur.precipitation ?? 0),
        wind: Math.round(cur.wind_speed_10m),
        condition: decodeWeatherCode(Number(cur.weather_code ?? 0)),
        loading: false,
        error: false,
      });
    } catch {
      setWeather((w) => ({
        ...w,
        loading: false,
        error: true,
      }));
    }
  };

  useEffect(() => {
    fetchWeather();
  }, []);

  // Close popovers on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const togglePopover = (key: PopoverKey) => {
    soundManager.playClick();
    setOpenPopover((prev) => (prev === key ? null : key));
  };

  const formattedTime = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  const formattedDate = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(
    now.getDate()
  ).padStart(2, '0')}/${now.getFullYear()}`;

  const pinnedDockIds: AppId[] = ['settings', 'snake', 'music'];
  const openExtraWindows = (Object.keys(windows) as AppId[]).filter(
    (id) => windows[id].isOpen && !pinnedDockIds.includes(id)
  );

  // Mobile Bottom Dock
  if (isMobile) {
    const mobileApps: {
      id: AppId;
      label: string;
      Icon: React.FC<React.SVGProps<SVGSVGElement>>;
    }[] = [
      { id: 'terminal', label: 'Term', Icon: Terminal },
      { id: 'projects', label: 'Work', Icon: Folder },
      { id: 'music', label: 'Music', Icon: Music },
      { id: 'snake', label: 'Snake', Icon: Gamepad },
      { id: 'settings', label: 'Setup', Icon: Gear },
    ];

    return (
      <nav
        aria-label="Bottom dock"
        className="fixed bottom-3 left-3 right-3 z-50 h-16 px-2 rounded-2xl border-[2.5px] border-[var(--ink)] bg-[var(--taskbar-bg)] backdrop-blur-md shadow-[4px_4px_0_var(--shadow-ink)] flex items-center justify-around"
      >
        {mobileApps.map(({ id, label, Icon }) => {
          const isActive = activeAppId === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => openApp(id)}
              aria-label={`Open ${label}`}
              className={`min-w-[48px] min-h-[48px] px-2 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors ${
                isActive
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-2 border-[var(--ink)]'
                  : 'text-[var(--ink)]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-mono font-bold">{label}</span>
            </button>
          );
        })}
      </nav>
    );
  }

  return (
    <div ref={barRef} className="fixed bottom-0 inset-x-0 z-50 h-16 px-4">
      <div className="h-full w-full flex items-center justify-between gap-3 border-t-[3px] border-[var(--ink)] bg-[var(--taskbar-bg)] backdrop-blur-md -mx-4 px-4">
        {/* Left / Center Dock + Open Tabs */}
        <div
          className={`flex items-center gap-2 min-w-0 ${
            settings.taskbarPosition === 'center'
              ? 'flex-1 justify-center'
              : 'justify-start'
          }`}
        >
          {/* Pinned Utility Apps: Settings, Snake, Music */}
          {(
            [
              { id: 'settings' as AppId, label: 'System Settings', Icon: Gear },
              { id: 'snake' as AppId, label: 'Snake Game', Icon: Gamepad },
              { id: 'music' as AppId, label: 'Cassette Player', Icon: Music },
            ] as const
          ).map(({ id, label, Icon }) => {
            const win = windows[id];
            const isActive = activeAppId === id;
            return (
              <div key={id} className="relative group">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88, y: 2 }}
                  whileHover={{ y: -2 }}
                  onClick={() => toggleAppFromTaskbar(id)}
                  aria-label={label}
                  className={`relative w-11 h-11 rounded-xl border-2 border-[var(--ink)] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
                    isActive
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-[2px_2px_0_var(--shadow-ink)]'
                      : 'bg-[var(--paper-elevated)] text-[var(--ink)] shadow-[3px_3px_0_var(--shadow-ink)]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {win.isOpen && (
                    <span
                      aria-hidden="true"
                      className={`absolute -bottom-1.5 w-2 h-2 rounded-full border border-[var(--ink)] ${
                        isActive ? 'bg-[var(--amber)]' : 'bg-[var(--teal)]'
                      }`}
                    />
                  )}
                </motion.button>
                {/* Hover Tooltip */}
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-10 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-[var(--ink)] text-[var(--paper)] text-[11px] font-mono whitespace-nowrap shadow-md">
                  {label}
                </span>
              </div>
            );
          })}

          {/* Separator when extra apps are open */}
          {openExtraWindows.length > 0 && (
            <div
              aria-hidden="true"
              className="h-7 w-[2px] bg-[var(--ink)]/20 mx-1 shrink-0"
            />
          )}

          {/* Open Desktop App Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-[42vw]">
            {openExtraWindows.map((id) => {
              const appMeta = ALL_APPS.find((a) => a.id === id);
              if (!appMeta) return null;
              const Icon = appMeta.Icon;
              const isActive = activeAppId === id;
              return (
                <motion.button
                  key={id}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => toggleAppFromTaskbar(id)}
                  aria-label={`Switch to ${appMeta.label}`}
                  className={`h-10 px-3 rounded-xl border-2 border-[var(--ink)] flex items-center gap-2 text-xs font-mono font-bold whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-[2px_2px_0_var(--shadow-ink)]'
                      : 'bg-[var(--paper-elevated)] text-[var(--ink)] shadow-[3px_3px_0_var(--shadow-ink)]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{appMeta.label}</span>
                  <span
                    aria-hidden="true"
                    className={`w-2 h-2 rounded-full border border-[var(--ink)] ${
                      isActive ? 'bg-[var(--amber)]' : 'bg-[var(--teal)]'
                    }`}
                  />
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Right System Tray */}
        <div className="flex items-center gap-2 shrink-0 relative">
          {/* Active Music Equalizer Indicator */}
          {isMusicPlaying && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => openApp('music')}
              aria-label="Music playing — open cassette player"
              title="Now Playing — Open Music"
              className="h-10 px-2.5 rounded-xl border-2 border-[var(--ink)] bg-[#1E2A44] text-[#F2A93B] shadow-[2px_2px_0_var(--shadow-ink)] flex items-end gap-1 pb-2"
            >
              <span className="w-1 h-4 bg-[#F2A93B] rounded-sm origin-bottom eq-bar-1" />
              <span className="w-1 h-4 bg-[#17A589] rounded-sm origin-bottom eq-bar-2" />
              <span className="w-1 h-4 bg-[#2F5DFF] rounded-sm origin-bottom eq-bar-3" />
            </motion.button>
          )}

          {/* Weather Tray Button */}
          <div className="relative group">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => togglePopover('weather')}
              aria-label={`Weather in ${PORTFOLIO.city}: ${weather.temp} degrees Celsius`}
              className={`h-10 px-2.5 rounded-xl border-2 border-[var(--ink)] flex items-center gap-1.5 text-xs font-mono font-bold transition-colors ${
                openPopover === 'weather'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'bg-[var(--paper-elevated)] text-[var(--ink)] shadow-[2px_2px_0_var(--shadow-ink)]'
              }`}
            >
              <CloudSun className="w-4 h-4" />
              <span className="tabular-nums">{weather.temp}°C</span>
            </motion.button>
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md bg-[var(--ink)] text-[var(--paper)] text-[11px] font-mono whitespace-nowrap">
              {PORTFOLIO.city} Weather
            </span>
          </div>

          {/* Volume Tray Button */}
          <div className="relative group">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => togglePopover('volume')}
              aria-label="Volume controls"
              className={`w-10 h-10 rounded-xl border-2 border-[var(--ink)] flex items-center justify-center transition-colors ${
                openPopover === 'volume'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'bg-[var(--paper-elevated)] text-[var(--ink)] shadow-[2px_2px_0_var(--shadow-ink)]'
              }`}
            >
              {settings.muted || settings.systemVolume === 0 ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </motion.button>
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md bg-[var(--ink)] text-[var(--paper)] text-[11px] font-mono whitespace-nowrap">
              Volume
            </span>
          </div>

          {/* Wi-Fi Tray Button */}
          <div className="relative group">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => togglePopover('wifi')}
              aria-label="Wi-Fi status"
              className={`w-10 h-10 rounded-xl border-2 border-[var(--ink)] flex items-center justify-center transition-colors ${
                openPopover === 'wifi'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'bg-[var(--paper-elevated)] text-[var(--ink)] shadow-[2px_2px_0_var(--shadow-ink)]'
              }`}
            >
              <Wifi className="w-4 h-4" />
            </motion.button>
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md bg-[var(--ink)] text-[var(--paper)] text-[11px] font-mono whitespace-nowrap">
              Wi-Fi
            </span>
          </div>

          {/* Live Clock & Date */}
          {settings.showClock && (
            <div className="px-2.5 py-1 rounded-xl border-2 border-[var(--ink)] bg-[var(--paper-elevated)] text-right leading-tight tabular-nums select-none">
              <div className="text-xs font-mono font-bold text-[var(--ink)]">
                {formattedTime}
              </div>
              <div className="text-[10px] font-mono text-[var(--slate)]">
                {formattedDate}
              </div>
            </div>
          )}

          {/* Far-right TQ Logo Start Menu Button */}
          <div className="relative group">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => togglePopover('start')}
              aria-label="Open TanzOS Start menu"
              className={`h-11 px-3 rounded-xl border-2 border-[var(--ink)] font-extrabold text-sm tracking-tight flex items-center gap-1.5 shadow-[3px_3px_0_var(--shadow-ink)] transition-colors ${
                openPopover === 'start'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'bg-[#1E2A44] text-[#F6F4EF]'
              }`}
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <span>TQ</span>
            </motion.button>
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-10 right-0 px-2 py-1 rounded-md bg-[var(--ink)] text-[var(--paper)] text-[11px] font-mono whitespace-nowrap">
              Start Menu
            </span>
          </div>

          {/* POPOVERS */}
          <AnimatePresence>
            {openPopover === 'weather' && (
              <motion.div
                key="pop-weather"
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ duration: 0.16 }}
                className="absolute bottom-16 right-28 w-72 p-4 rounded-2xl bg-[var(--paper)] border-[3px] border-[var(--ink)] shadow-[6px_6px_0_var(--shadow-ink)] z-50"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="text-xs font-mono text-[var(--slate)]">
                      {PORTFOLIO.location}
                    </div>
                    <div
                      className="text-3xl font-extrabold text-[var(--ink)] tabular-nums"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {weather.temp}°C
                    </div>
                    <div className="text-xs font-mono font-bold text-[var(--teal)]">
                      {weather.condition}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={fetchWeather}
                    aria-label="Refresh weather"
                    className="tanz-btn p-2 rounded-lg"
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${weather.loading ? 'animate-spin' : ''}`}
                    />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-3 border-t-2 border-[var(--ink)]/15 text-xs font-mono">
                  <div>
                    <div className="flex items-center gap-1 text-[var(--slate)]">
                      <Droplets className="w-3.5 h-3.5 text-[var(--cobalt)]" />
                      <span>Hum</span>
                    </div>
                    <div className="font-bold tabular-nums mt-0.5">
                      {weather.humidity}%
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-[var(--slate)]">
                      <CloudRain className="w-3.5 h-3.5 text-[var(--teal)]" />
                      <span>Precip</span>
                    </div>
                    <div className="font-bold tabular-nums mt-0.5">
                      {weather.precipitation}mm
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-[var(--slate)]">
                      <Wind className="w-3.5 h-3.5 text-[var(--amber)]" />
                      <span>Wind</span>
                    </div>
                    <div className="font-bold tabular-nums mt-0.5">
                      {weather.wind}km/h
                    </div>
                  </div>
                </div>
                {weather.error && (
                  <p className="mt-2 text-[10px] text-[var(--slate)]">
                    Showing cached Lahore weather (offline fallback).
                  </p>
                )}
              </motion.div>
            )}

            {openPopover === 'volume' && (
              <motion.div
                key="pop-volume"
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ duration: 0.16 }}
                className="absolute bottom-16 right-20 w-64 p-4 rounded-2xl bg-[var(--paper)] border-[3px] border-[var(--ink)] shadow-[6px_6px_0_var(--shadow-ink)] z-50"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold text-[var(--ink)]">
                    Master Volume
                  </span>
                  <span className="text-xs font-mono font-bold tabular-nums text-[var(--accent)]">
                    {settings.muted
                      ? 'Muted'
                      : `${Math.round(settings.systemVolume * 100)}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  aria-label="Master volume"
                  value={settings.muted ? 0 : settings.systemVolume}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    updateSettings({ systemVolume: v, muted: v === 0 });
                  }}
                  className="w-full tanz-striped-slider mb-3"
                />
                <button
                  type="button"
                  onClick={() => {
                    updateSettings({ muted: !settings.muted });
                  }}
                  className="w-full tanz-btn py-1.5 px-3 rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-2"
                >
                  {settings.muted ? (
                    <>
                      <Volume2 className="w-4 h-4" /> Unmute Audio
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-4 h-4" /> Mute All
                    </>
                  )}
                </button>
              </motion.div>
            )}

            {openPopover === 'wifi' && (
              <motion.div
                key="pop-wifi"
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ duration: 0.16 }}
                className="absolute bottom-16 right-16 w-72 p-4 rounded-2xl bg-[var(--paper)] border-[3px] border-[var(--ink)] shadow-[6px_6px_0_var(--shadow-ink)] z-50"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--teal)] text-white border-2 border-[var(--ink)] flex items-center justify-center shrink-0">
                    <Wifi className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-mono font-bold text-[var(--ink)]">
                      Connected to: Coffee-Shop-5G
                    </div>
                    <div className="text-[11px] font-mono text-[var(--teal)] font-medium mt-0.5">
                      Strong signal · Caffeine secured
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {openPopover === 'start' && (
              <motion.div
                key="pop-start"
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ duration: 0.16 }}
                className="absolute bottom-16 right-0 w-80 p-4 rounded-2xl bg-[var(--paper)] border-[3px] border-[var(--ink)] shadow-[6px_6px_0_var(--shadow-ink)] z-50"
              >
                <div className="flex items-center justify-between pb-3 mb-3 border-b-2 border-[var(--ink)]/15">
                  <div>
                    <div
                      className="text-base font-extrabold text-[var(--ink)]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {PORTFOLIO.name}
                    </div>
                    <div className="text-[11px] font-mono text-[var(--slate)]">
                      {PORTFOLIO.osName} {PORTFOLIO.osVersion} · {PORTFOLIO.title}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      updateSettings({
                        theme: settings.theme === 'dark' ? 'light' : 'dark',
                      });
                    }}
                    aria-label="Toggle Light or Dark mode"
                    className="tanz-btn p-2 rounded-lg"
                  >
                    {settings.theme === 'dark' ? (
                      <Sun className="w-4 h-4 text-[var(--amber)]" />
                    ) : (
                      <Moon className="w-4 h-4 text-[var(--navy)]" />
                    )}
                  </button>
                </div>

                {/* All Apps List */}
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {ALL_APPS.map(({ id, label, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setOpenPopover(null);
                        openApp(id);
                      }}
                      className="flex flex-col items-center gap-1 p-2 rounded-xl border-2 border-transparent hover:border-[var(--ink)] hover:bg-[var(--paper-elevated)] transition-colors text-center"
                    >
                      <Icon className="w-5 h-5 text-[var(--accent)]" />
                      <span className="text-[11px] font-mono font-bold text-[var(--ink)] leading-tight">
                        {label}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Social Links + Reboot */}
                <div className="pt-3 border-t-2 border-[var(--ink)]/15 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <a
                      href={PORTFOLIO.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub profile"
                      className="tanz-btn p-2 rounded-lg inline-flex items-center justify-center"
                    >
                      <Github className="w-4 h-4" />
                    </a>
                    <a
                      href={PORTFOLIO.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn profile"
                      className="tanz-btn p-2 rounded-lg inline-flex items-center justify-center"
                    >
                      <Linkedin className="w-4 h-4" />
                    </a>
                    <a
                      href={`mailto:${PORTFOLIO.email}`}
                      aria-label="Send email"
                      className="tanz-btn p-2 rounded-lg inline-flex items-center justify-center"
                    >
                      <Mail className="w-4 h-4" />
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setOpenPopover(null);
                      rebootOS();
                    }}
                    className="tanz-btn px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-bold flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reboot
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
