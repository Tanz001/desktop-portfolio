import React, { Suspense, lazy } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { OSProvider, useOS } from './context/OSContext';
import { WallpaperBackground } from './components/WallpaperBackground';
import { Desktop } from './components/Desktop';
import { Taskbar } from './components/Taskbar';
import { WindowFrame } from './components/WindowFrame';
import { BootScreen } from './components/BootScreen';

// Lazy-load every application bundle for optimal performance
const AboutApp = lazy(() => import('./apps/About'));
const ProjectsApp = lazy(() => import('./apps/Projects'));
const TerminalApp = lazy(() => import('./apps/Terminal'));
const MessagesApp = lazy(() => import('./apps/Messages'));
const DevSearchApp = lazy(() => import('./apps/DevSearch'));
const ResumeApp = lazy(() => import('./apps/Resume'));
const SettingsApp = lazy(() => import('./apps/Settings'));
const SnakeApp = lazy(() => import('./apps/Snake'));
const MusicApp = lazy(() => import('./apps/Music'));

const AppFallback: React.FC = () => (
  <div className="h-full w-full flex items-center justify-center p-6 font-mono text-xs text-[var(--slate)]">
    Loading module...
  </div>
);

const TanzOSShell: React.FC = () => {
  const { windows, hasVisibleWindow, isMobile, reducedMotion } = useOS();

  const showDimScrim =
    hasVisibleWindow &&
    !isMobile &&
    !windows.about.isOpen &&
    !windows.projects.isOpen;

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      {/* Dynamic SVG/CSS Wallpaper */}
      <WallpaperBackground />

      {/* Desktop Home Screen */}
      <Desktop />

      {/* Desktop Dimming Scrim (35% black when a window is open) */}
      <AnimatePresence>
        {showDimScrim && (
          <motion.div
            key="desktop-dim-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.08 : 0.2 }}
            aria-hidden="true"
            className="fixed inset-0 z-15 pointer-events-none"
            style={{ backgroundColor: 'var(--window-dim)' }}
          />
        )}
      </AnimatePresence>

      {/* Standard Draggable Windows */}
      <AnimatePresence>
        {windows.terminal.isOpen && !windows.terminal.isMinimized && (
          <WindowFrame key="win-terminal" win={windows.terminal} noPadding>
            <Suspense fallback={<AppFallback />}>
              <TerminalApp />
            </Suspense>
          </WindowFrame>
        )}

        {windows.messages.isOpen && !windows.messages.isMinimized && (
          <WindowFrame key="win-messages" win={windows.messages} noPadding>
            <Suspense fallback={<AppFallback />}>
              <MessagesApp />
            </Suspense>
          </WindowFrame>
        )}

        {windows.devsearch.isOpen && !windows.devsearch.isMinimized && (
          <WindowFrame key="win-devsearch" win={windows.devsearch} noPadding>
            <Suspense fallback={<AppFallback />}>
              <DevSearchApp />
            </Suspense>
          </WindowFrame>
        )}

        {windows.resume.isOpen && !windows.resume.isMinimized && (
          <WindowFrame key="win-resume" win={windows.resume} noPadding>
            <Suspense fallback={<AppFallback />}>
              <ResumeApp />
            </Suspense>
          </WindowFrame>
        )}

        {windows.settings.isOpen && !windows.settings.isMinimized && (
          <WindowFrame key="win-settings" win={windows.settings} noPadding>
            <Suspense fallback={<AppFallback />}>
              <SettingsApp />
            </Suspense>
          </WindowFrame>
        )}

        {windows.snake.isOpen && !windows.snake.isMinimized && (
          <WindowFrame key="win-snake" win={windows.snake}>
            <Suspense fallback={<AppFallback />}>
              <SnakeApp />
            </Suspense>
          </WindowFrame>
        )}

        {windows.music.isOpen && !windows.music.isMinimized && (
          <WindowFrame key="win-music" win={windows.music}>
            <Suspense fallback={<AppFallback />}>
              <MusicApp />
            </Suspense>
          </WindowFrame>
        )}

        {/* Custom-Chrome Full Experiences: About Me Notebook & Projects.exe */}
        {windows.about.isOpen && !windows.about.isMinimized && (
          <Suspense key="win-about" fallback={null}>
            <AboutApp />
          </Suspense>
        )}

        {windows.projects.isOpen && !windows.projects.isMinimized && (
          <Suspense key="win-projects" fallback={null}>
            <ProjectsApp />
          </Suspense>
        )}
      </AnimatePresence>

      {/* Bottom Taskbar / Mobile Dock */}
      <Taskbar />

      {/* BIOS + Splash Boot Sequence */}
      <BootScreen />
    </div>
  );
};

export default function App() {
  return (
    <OSProvider>
      <TanzOSShell />
    </OSProvider>
  );
}
