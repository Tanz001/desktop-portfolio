import React from 'react';
import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PORTFOLIO } from '../../data/portfolio';
import { useOS } from '../../context/OSContext';
import { soundManager } from '../../lib/sound';

const TapeReel: React.FC<{ spinning: boolean }> = ({ spinning }) => (
  <div
    className={`w-14 h-14 rounded-full bg-[#F6F4EF] border-[3px] border-[#141A2A] flex items-center justify-center relative ${
      spinning ? 'animate-reel-spin' : ''
    }`}
  >
    <div className="w-5 h-5 rounded-full bg-[#1E2A44] border-2 border-[#141A2A]" />
    {[0, 60, 120, 180, 240, 300].map((deg) => (
      <span
        key={deg}
        style={{ transform: `rotate(${deg}deg) translateY(-14px)` }}
        className="absolute w-1.5 h-3 bg-[#141A2A] rounded-full"
      />
    ))}
  </div>
);

export const MusicApp: React.FC = () => {
  const {
    isMusicPlaying,
    currentTrackIndex,
    toggleMusicPlay,
    nextTrack,
    prevTrack,
    selectTrack,
    settings,
    updateSettings,
    reducedMotion,
  } = useOS();

  const track = PORTFOLIO.playlist[currentTrackIndex];
  const volumeAngle = -135 + (settings.muted ? 0 : settings.musicVolume) * 270;

  const stepVolume = (delta: number) => {
    soundManager.playClick();
    const next = Math.max(0, Math.min(1, Number((settings.musicVolume + delta).toFixed(2))));
    updateSettings({ musicVolume: next, muted: next === 0 });
  };

  return (
    <div className="h-full flex flex-col gap-4 bg-[var(--paper)]">
      {/* Walkman Navy & Amber Chassis */}
      <div className="rounded-2xl bg-[#1E2A44] text-[#F6F4EF] border-[3px] border-[var(--ink)] shadow-[5px_5px_0_var(--shadow-ink)] p-4 space-y-4">
        {/* Top Walkman Brand Strip */}
        <div className="flex items-center justify-between text-[11px] font-mono">
          <span className="font-bold tracking-widest text-[#F2A93B]">
            TANZ-WALKMAN MK-I
          </span>
          <span className="text-[#9BA5B8] tabular-nums">
            SIDE A · {track.bpm} BPM
          </span>
        </div>

        {/* Cassette Tape Window */}
        <div className="rounded-xl bg-[#F2A93B] border-[2.5px] border-[#0E1422] p-3 text-[#141A2A]">
          <div className="flex items-center justify-between text-[10px] font-mono font-bold mb-2 px-1">
            <span>C-60 LO-FI CODING MIX</span>
            <span>STEREO</span>
          </div>

          <div className="rounded-lg bg-[#141A2A] px-4 py-3 flex items-center justify-between gap-3">
            <TapeReel spinning={isMusicPlaying && !reducedMotion} />
            <div className="flex-1 h-7 rounded bg-[#24314D] border border-[#F2A93B]/40 flex items-center justify-center px-2 overflow-hidden">
              <div className="h-1.5 w-full bg-[#F2A93B]/70 rounded-full" />
            </div>
            <TapeReel spinning={isMusicPlaying && !reducedMotion} />
          </div>
        </div>

        {/* LED Track Display */}
        <div className="rounded-xl bg-[#0D1422] border-2 border-[#0A0E19] px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-mono font-bold text-[#45E3C2] truncate">
              {track.title}
            </div>
            <div className="text-[11px] font-mono text-[#9BA5B8] truncate">
              {track.artist}
            </div>
          </div>
          <span className="text-[11px] font-mono font-bold text-[#F2A93B] tabular-nums shrink-0">
            {isMusicPlaying ? 'PLAYING' : 'PAUSED'}
          </span>
        </div>

        {/* Transport Controls + Rotary Volume Knob */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevTrack}
              aria-label="Previous track"
              className="w-11 h-11 rounded-xl bg-[#F6F4EF] text-[#141A2A] border-2 border-[#0A0E19] shadow-[3px_3px_0_#0A0E19] active:translate-y-0.5 flex items-center justify-center"
            >
              <SkipBack className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={toggleMusicPlay}
              aria-label={isMusicPlaying ? 'Pause music' : 'Play music'}
              className="w-12 h-12 rounded-xl bg-[#F2A93B] text-[#141A2A] border-2 border-[#0A0E19] shadow-[3px_3px_0_#0A0E19] active:translate-y-0.5 flex items-center justify-center"
            >
              {isMusicPlaying ? (
                <Pause className="w-6 h-6" />
              ) : (
                <Play className="w-6 h-6 ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={nextTrack}
              aria-label="Next track"
              className="w-11 h-11 rounded-xl bg-[#F6F4EF] text-[#141A2A] border-2 border-[#0A0E19] shadow-[3px_3px_0_#0A0E19] active:translate-y-0.5 flex items-center justify-center"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>

          {/* Rotary Volume Knob */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => stepVolume(-0.1)}
              aria-label="Decrease music volume"
              className="w-7 h-7 rounded-lg bg-[#141A2A] border border-white/20 text-xs font-mono font-bold hover:bg-[#2F5DFF]"
            >
              −
            </button>
            <button
              type="button"
              onClick={() =>
                updateSettings({ muted: !settings.muted })
              }
              title={`Music volume: ${Math.round(settings.musicVolume * 100)}% (click to mute)`}
              aria-label="Toggle music mute"
              className="relative w-12 h-12 rounded-full bg-[#2B3B5E] border-[3px] border-[#0A0E19] shadow-[2px_2px_0_#0A0E19] flex items-center justify-center"
            >
              <span
                style={{ transform: `rotate(${volumeAngle}deg)` }}
                className="absolute inset-1 rounded-full transition-transform duration-150"
              >
                <span className="block w-1.5 h-3 bg-[#F2A93B] rounded-full mx-auto" />
              </span>
              {settings.muted ? (
                <VolumeX className="w-3.5 h-3.5 text-[#E04848]" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-[#F6F4EF]/75" />
              )}
            </button>
            <button
              type="button"
              onClick={() => stepVolume(0.1)}
              aria-label="Increase music volume"
              className="w-7 h-7 rounded-lg bg-[#141A2A] border border-white/20 text-xs font-mono font-bold hover:bg-[#2F5DFF]"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Playlist Selector */}
      <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
        <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--slate)] px-1">
          Tape Playlist ({PORTFOLIO.playlist.length} tracks)
        </div>
        {PORTFOLIO.playlist.map((item, idx) => {
          const active = idx === currentTrackIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                soundManager.playClick();
                selectTrack(idx, true);
              }}
              className={`w-full px-3 py-2 rounded-xl border-2 text-left flex items-center justify-between gap-2 text-xs font-mono transition-colors ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--ink)] shadow-[2px_2px_0_var(--shadow-ink)]'
                  : 'bg-[var(--paper-elevated)] text-[var(--ink)] border-[var(--ink)]/25 hover:border-[var(--ink)]'
              }`}
            >
              <span className="truncate font-bold">
                {String(idx + 1).padStart(2, '0')}. {item.title}
              </span>
              <span className="text-[11px] opacity-80 tabular-nums shrink-0">
                {item.duration}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MusicApp;
