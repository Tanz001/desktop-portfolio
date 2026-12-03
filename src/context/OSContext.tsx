import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { PORTFOLIO } from '../data/portfolio';
import { musicEngine } from '../lib/musicEngine';
import { soundManager } from '../lib/sound';
import type { AppId, SettingsState, WindowState } from '../types/os';

const SETTINGS_STORAGE_KEY = 'tanzos_settings_v1';

const DEFAULT_SETTINGS: SettingsState = {
  theme: 'light',
  wallpaper: 'blueprint',
  accent: 'cobalt',
  taskbarPosition: 'left',
  showClock: true,
  systemVolume: 0.6,
  musicVolume: 0.45,
  muted: false,
};

function loadSettings(): SettingsState {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SettingsState>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

interface AppPreset {
  title: string;
  width: number;
  height: number;
  fullScreen?: boolean;
  customChrome?: boolean;
}

export const APP_PRESETS: Record<AppId, AppPreset> = {
  about: {
    title: "Engineer's Field Notebook",
    width: 980,
    height: 660,
    customChrome: true,
  },
  projects: {
    title: 'Projects.exe',
    width: 1180,
    height: 760,
    fullScreen: true,
    customChrome: true,
  },
  terminal: {
    title: 'tanzeel@tanzos — Terminal',
    width: 760,
    height: 500,
  },
  messages: {
    title: 'Messages — Tanzeel Qaiser',
    width: 520,
    height: 580,
  },
  devsearch: {
    title: 'DevSearch — devsearch.io',
    width: 820,
    height: 580,
  },
  resume: {
    title: 'Tanzeel_Qaiser_Resume.pdf',
    width: 820,
    height: 640,
  },
  settings: {
    title: 'System Settings',
    width: 720,
    height: 520,
  },
  snake: {
    title: 'Bored? Beat my high score.',
    width: 490,
    height: 585,
  },
  music: {
    title: 'TanzWalkman — Tape Deck',
    width: 460,
    height: 520,
  },
};

function buildInitialWindows(): Record<AppId, WindowState> {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
  const entries = Object.entries(APP_PRESETS) as [AppId, AppPreset][];

  const map = {} as Record<AppId, WindowState>;
  entries.forEach(([id, preset], idx) => {
    const w = Math.min(preset.width, Math.max(340, vw - 48));
    const h = Math.min(preset.height, Math.max(360, vh - 108));
    const offset = (idx % 4) * 24 - 36;
    const x = Math.max(20, Math.round((vw - w) / 2 + offset));
    const y = Math.max(20, Math.round((vh - 64 - h) / 2 + offset * 0.6));

    map[id] = {
      id,
      title: preset.title,
      isOpen: false,
      isMinimized: false,
      zIndex: 20 + idx,
      x,
      y,
      width: w,
      height: h,
      fullScreen: preset.fullScreen,
      customChrome: preset.customChrome,
    };
  });
  return map;
}

interface OSContextValue {
  settings: SettingsState;
  updateSettings: (patch: Partial<SettingsState>) => void;
  windows: Record<AppId, WindowState>;
  activeAppId: AppId | null;
  hasVisibleWindow: boolean;
  openApp: (id: AppId, payload?: WindowState['payload']) => void;
  closeApp: (id: AppId) => void;
  minimizeApp: (id: AppId) => void;
  focusApp: (id: AppId) => void;
  toggleAppFromTaskbar: (id: AppId) => void;
  updateWindowPosition: (id: AppId, x: number, y: number) => void;
  isMobile: boolean;
  reducedMotion: boolean;
  // Persistent Music State
  isMusicPlaying: boolean;
  currentTrackIndex: number;
  toggleMusicPlay: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  selectTrack: (index: number, autoPlay?: boolean) => void;
  // Boot Replay
  showBoot: boolean;
  finishBoot: () => void;
  rebootOS: () => void;
}

const OSContext = createContext<OSContextValue | null>(null);

export const OSProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [settings, setSettings] = useState<SettingsState>(loadSettings);
  const [windows, setWindows] = useState<Record<AppId, WindowState>>(
    buildInitialWindows
  );
  const zCounterRef = useRef<number>(40);

  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  // Boot state persisted in sessionStorage
  const [showBoot, setShowBoot] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('tanzos_booted') !== '1';
    } catch {
      return true;
    }
  });

  // Persistent Music state
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);

  // Sync theme, accent, and localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.setAttribute('data-accent', settings.accent);

    soundManager.configure(settings.systemVolume, settings.muted);
    musicEngine.setVolume(settings.musicVolume, settings.muted);

    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore quota errors
    }
  }, [settings]);

  // Listen to viewport & reduced motion
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotion = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };

    window.addEventListener('resize', handleResize);
    mq.addEventListener('change', handleMotion);
    return () => {
      window.removeEventListener('resize', handleResize);
      mq.removeEventListener('change', handleMotion);
    };
  }, []);

  const updateSettings = useCallback((patch: Partial<SettingsState>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const openApp = useCallback(
    (id: AppId, payload?: WindowState['payload']) => {
      soundManager.playWindowOpen();
      zCounterRef.current += 1;
      const nextZ = zCounterRef.current;

      setWindows((prev) => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const preset = APP_PRESETS[id];
        const current = prev[id];
        const w = Math.min(preset.width, Math.max(320, vw - 40));
        const h = Math.min(preset.height, Math.max(340, vh - 104));

        // Re-center if opening fresh or out of bounds
        let nextX = current.x;
        let nextY = current.y;
        if (!current.isOpen || nextX + 120 > vw || nextY + 80 > vh - 64) {
          const openCount = Object.values(prev).filter((win) => win.isOpen).length;
          const cascade = (openCount % 4) * 24 - 24;
          nextX = Math.max(16, Math.round((vw - w) / 2 + cascade));
          nextY = Math.max(16, Math.round((vh - 68 - h) / 2 + cascade * 0.6));
        }

        return {
          ...prev,
          [id]: {
            ...current,
            isOpen: true,
            isMinimized: false,
            zIndex: nextZ,
            x: nextX,
            y: nextY,
            width: w,
            height: h,
            payload: payload ?? current.payload,
          },
        };
      });
    },
    []
  );

  const closeApp = useCallback((id: AppId) => {
    soundManager.playWindowClose();
    setWindows((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        isOpen: false,
        isMinimized: false,
        payload: undefined,
      },
    }));
  }, []);

  const minimizeApp = useCallback((id: AppId) => {
    soundManager.playClick();
    setWindows((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        isMinimized: true,
      },
    }));
  }, []);

  const focusApp = useCallback((id: AppId) => {
    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;
    setWindows((prev) => {
      if (!prev[id].isOpen) return prev;
      return {
        ...prev,
        [id]: {
          ...prev[id],
          isMinimized: false,
          zIndex: nextZ,
        },
      };
    });
  }, []);

  const activeAppId = useMemo<AppId | null>(() => {
    const visible = Object.values(windows).filter(
      (w) => w.isOpen && !w.isMinimized
    );
    if (visible.length === 0) return null;
    visible.sort((a, b) => b.zIndex - a.zIndex);
    return visible[0].id;
  }, [windows]);

  const hasVisibleWindow = activeAppId !== null;

  const toggleAppFromTaskbar = useCallback(
    (id: AppId) => {
      const target = windows[id];
      if (!target.isOpen) {
        openApp(id);
      } else if (target.isMinimized) {
        soundManager.playWindowOpen();
        focusApp(id);
      } else if (activeAppId === id) {
        minimizeApp(id);
      } else {
        soundManager.playClick();
        focusApp(id);
      }
    },
    [windows, activeAppId, openApp, focusApp, minimizeApp]
  );

  const updateWindowPosition = useCallback((id: AppId, x: number, y: number) => {
    setWindows((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        x,
        y,
      },
    }));
  }, []);

  // Close active window on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeAppId) {
        // Allow Projects lightbox or inner popovers to handle Escape if they stopPropagation
        closeApp(activeAppId);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeAppId, closeApp]);

  // Persistent Music Handlers
  const toggleMusicPlay = useCallback(() => {
    soundManager.playClick();
    setIsMusicPlaying((prev) => {
      const next = !prev;
      if (next) {
        musicEngine.play(PORTFOLIO.playlist[currentTrackIndex]);
      } else {
        musicEngine.pause();
      }
      return next;
    });
  }, [currentTrackIndex]);

  const selectTrack = useCallback((index: number, autoPlay = true) => {
    const len = PORTFOLIO.playlist.length;
    const normalized = ((index % len) + len) % len;
    setCurrentTrackIndex(normalized);
    if (autoPlay) {
      setIsMusicPlaying(true);
      musicEngine.play(PORTFOLIO.playlist[normalized]);
    }
  }, []);

  const nextTrack = useCallback(() => {
    soundManager.playClick();
    const nextIdx = (currentTrackIndex + 1) % PORTFOLIO.playlist.length;
    setCurrentTrackIndex(nextIdx);
    if (isMusicPlaying) {
      musicEngine.play(PORTFOLIO.playlist[nextIdx]);
    }
  }, [currentTrackIndex, isMusicPlaying]);

  const prevTrack = useCallback(() => {
    soundManager.playClick();
    const len = PORTFOLIO.playlist.length;
    const prevIdx = (currentTrackIndex - 1 + len) % len;
    setCurrentTrackIndex(prevIdx);
    if (isMusicPlaying) {
      musicEngine.play(PORTFOLIO.playlist[prevIdx]);
    }
  }, [currentTrackIndex, isMusicPlaying]);

  const finishBoot = useCallback(() => {
    try {
      sessionStorage.setItem('tanzos_booted', '1');
    } catch {
      // ignore
    }
    setShowBoot(false);
  }, []);

  const rebootOS = useCallback(() => {
    soundManager.playWindowClose();
    setWindows(buildInitialWindows());
    try {
      sessionStorage.removeItem('tanzos_booted');
    } catch {
      // ignore
    }
    setShowBoot(true);
  }, []);

  const value = useMemo<OSContextValue>(
    () => ({
      settings,
      updateSettings,
      windows,
      activeAppId,
      hasVisibleWindow,
      openApp,
      closeApp,
      minimizeApp,
      focusApp,
      toggleAppFromTaskbar,
      updateWindowPosition,
      isMobile,
      reducedMotion,
      isMusicPlaying,
      currentTrackIndex,
      toggleMusicPlay,
      nextTrack,
      prevTrack,
      selectTrack,
      showBoot,
      finishBoot,
      rebootOS,
    }),
    [
      settings,
      updateSettings,
      windows,
      activeAppId,
      hasVisibleWindow,
      openApp,
      closeApp,
      minimizeApp,
      focusApp,
      toggleAppFromTaskbar,
      updateWindowPosition,
      isMobile,
      reducedMotion,
      isMusicPlaying,
      currentTrackIndex,
      toggleMusicPlay,
      nextTrack,
      prevTrack,
      selectTrack,
      showBoot,
      finishBoot,
      rebootOS,
    ]
  );

  return <OSContext.Provider value={value}>{children}</OSContext.Provider>;
};

export function useOS() {
  const ctx = useContext(OSContext);
  if (!ctx) {
    throw new Error('useOS must be used inside OSProvider');
  }
  return ctx;
}
