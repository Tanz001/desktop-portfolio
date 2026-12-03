import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { soundManager } from '../../lib/sound';

const GRID_SIZE = 16;
const HIGH_SCORE_KEY = 'tanzos_snake_highscore_v1';

interface Point {
  x: number;
  y: number;
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const INITIAL_SNAKE: Point[] = [
  { x: 8, y: 8 },
  { x: 7, y: 8 },
  { x: 6, y: 8 },
];

function spawnBug(occupied: Point[]): Point {
  const occupiedSet = new Set(occupied.map((p) => `${p.x},${p.y}`));
  const free: Point[] = [];
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (!occupiedSet.has(`${x},${y}`)) {
        free.push({ x, y });
      }
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  return free[Math.floor(Math.random() * free.length)];
}

export const SnakeApp: React.FC = () => {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [bug, setBug] = useState<Point>(() => spawnBug(INITIAL_SNAKE));
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(HIGH_SCORE_KEY) ?? 0);
    } catch {
      return 0;
    }
  });
  const [isPaused, setIsPaused] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);

  const dirRef = useRef<Direction>('RIGHT');
  const nextDirRef = useRef<Direction>('RIGHT');
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const queueDirection = useCallback((next: Direction) => {
    const cur = dirRef.current;
    if (
      (cur === 'UP' && next === 'DOWN') ||
      (cur === 'DOWN' && next === 'UP') ||
      (cur === 'LEFT' && next === 'RIGHT') ||
      (cur === 'RIGHT' && next === 'LEFT')
    ) {
      return;
    }
    nextDirRef.current = next;
  }, []);

  const restart = useCallback(() => {
    soundManager.playClick();
    dirRef.current = 'RIGHT';
    nextDirRef.current = 'RIGHT';
    setSnake(INITIAL_SNAKE);
    setBug(spawnBug(INITIAL_SNAKE));
    setScore(0);
    setIsGameOver(false);
    setIsPaused(false);
  }, []);

  // Keyboard Controls (Arrows + WASD + Space pause)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') {
        e.preventDefault();
        queueDirection('UP');
      } else if (k === 'arrowdown' || k === 's') {
        e.preventDefault();
        queueDirection('DOWN');
      } else if (k === 'arrowleft' || k === 'a') {
        e.preventDefault();
        queueDirection('LEFT');
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault();
        queueDirection('RIGHT');
      } else if (k === ' ') {
        e.preventDefault();
        if (isGameOver) {
          restart();
        } else {
          setIsPaused((p) => !p);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [queueDirection, isGameOver, restart]);

  // Game Loop
  useEffect(() => {
    if (isPaused || isGameOver) return;

    const speed = Math.max(82, 155 - score * 4);

    const tick = window.setInterval(() => {
      setSnake((prev) => {
        const dir = nextDirRef.current;
        dirRef.current = dir;
        const head = prev[0];
        const nextHead: Point = {
          x:
            dir === 'LEFT'
              ? head.x - 1
              : dir === 'RIGHT'
                ? head.x + 1
                : head.x,
          y:
            dir === 'UP'
              ? head.y - 1
              : dir === 'DOWN'
                ? head.y + 1
                : head.y,
        };

        // Wall collision
        if (
          nextHead.x < 0 ||
          nextHead.x >= GRID_SIZE ||
          nextHead.y < 0 ||
          nextHead.y >= GRID_SIZE
        ) {
          soundManager.playGameOver();
          setIsGameOver(true);
          return prev;
        }

        const ateBug = nextHead.x === bug.x && nextHead.y === bug.y;
        const bodyToCheck = ateBug ? prev : prev.slice(0, -1);

        // Self collision
        if (
          bodyToCheck.some(
            (seg) => seg.x === nextHead.x && seg.y === nextHead.y
          )
        ) {
          soundManager.playGameOver();
          setIsGameOver(true);
          return prev;
        }

        const grown = [nextHead, ...prev];
        if (ateBug) {
          soundManager.playEat();
          setScore((s) => {
            const nextScore = s + 1;
            setHighScore((hs) => {
              const best = Math.max(hs, nextScore);
              try {
                localStorage.setItem(HIGH_SCORE_KEY, String(best));
              } catch {
                // ignore
              }
              return best;
            });
            return nextScore;
          });
          setBug(spawnBug(grown));
          return grown;
        }

        grown.pop();
        return grown;
      });
    }, speed);

    return () => window.clearInterval(tick);
  }, [isPaused, isGameOver, bug, score]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      queueDirection(dx > 0 ? 'RIGHT' : 'LEFT');
    } else {
      queueDirection(dy > 0 ? 'DOWN' : 'UP');
    }
    touchStartRef.current = null;
  };

  const snakeMap = new Map<string, number>();
  snake.forEach((p, idx) => snakeMap.set(`${p.x},${p.y}`, idx));

  return (
    <div className="h-full flex flex-col items-center justify-between gap-3 bg-[var(--paper)] select-none">
      {/* Scoreboard & Controls */}
      <div className="w-full flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
          <div className="px-2.5 py-1 rounded-lg bg-[var(--paper-elevated)] border-2 border-[var(--ink)]">
            <span className="text-[var(--slate)]">Bugs: </span>
            <span className="font-bold text-[var(--teal)]">{score}</span>
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-[var(--paper-elevated)] border-2 border-[var(--ink)]">
            <span className="text-[var(--slate)]">Best: </span>
            <span className="font-bold text-[var(--amber)]">{highScore}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setIsPaused((p) => !p);
            }}
            disabled={isGameOver}
            aria-label={isPaused ? 'Resume game' : 'Pause game'}
            className="tanz-btn p-2 rounded-lg disabled:opacity-40"
          >
            {isPaused ? (
              <Play className="w-4 h-4" />
            ) : (
              <Pause className="w-4 h-4" />
            )}
          </button>
          <button
            type="button"
            onClick={restart}
            aria-label="Restart game"
            className="tanz-btn p-2 rounded-lg"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Retro Pixel Grid Board */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full max-w-[336px] aspect-square rounded-xl bg-[#0F172A] border-[3px] border-[var(--ink)] shadow-[5px_5px_0_var(--shadow-ink)] p-2 overflow-hidden"
      >
        <div
          className="w-full h-full grid gap-[2px]"
          style={{
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const key = `${x},${y}`;
            const segIdx = snakeMap.get(key);
            const isBug = bug.x === x && bug.y === y;

            if (isBug) {
              return (
                <div
                  key={key}
                  className="bg-[#18233C] rounded-[2px] flex items-center justify-center"
                >
                  {/* Pixel Bug Sprite */}
                  <svg
                    viewBox="0 0 8 8"
                    className="w-full h-full p-[1px]"
                    shapeRendering="crispEdges"
                    aria-hidden="true"
                  >
                    <rect x="2" y="2" width="4" height="4" fill="#E04848" />
                    <rect x="3" y="1" width="2" height="1" fill="#F2A93B" />
                    <rect x="1" y="2" width="1" height="1" fill="#F2A93B" />
                    <rect x="6" y="2" width="1" height="1" fill="#F2A93B" />
                    <rect x="1" y="5" width="1" height="1" fill="#F2A93B" />
                    <rect x="6" y="5" width="1" height="1" fill="#F2A93B" />
                  </svg>
                </div>
              );
            }

            if (segIdx !== undefined) {
              return (
                <div
                  key={key}
                  className={`rounded-[2px] ${
                    segIdx === 0
                      ? 'bg-[#45E3C2]'
                      : 'bg-[#17A589]'
                  }`}
                />
              );
            }

            return <div key={key} className="bg-[#162038] rounded-[2px]" />;
          })}
        </div>

        {/* Game Over / Paused Overlay */}
        {(isGameOver || isPaused) && (
          <div className="absolute inset-0 bg-[#0B101D]/82 flex flex-col items-center justify-center text-center p-4 gap-3">
            <div
              className="text-2xl font-extrabold text-[#F6F4EF]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {isGameOver ? 'Bug Overflow!' : 'Paused'}
            </div>
            <p className="text-xs font-mono text-[#9BA5B8]">
              {isGameOver
                ? `You squashed ${score} ${score === 1 ? 'bug' : 'bugs'}.`
                : 'Take a sip of coffee and jump back in.'}
            </p>
            <button
              type="button"
              onClick={isGameOver ? restart : () => setIsPaused(false)}
              className="tanz-btn-accent px-4 py-2 rounded-xl text-xs font-mono font-bold"
            >
              {isGameOver ? 'Play Again' : 'Resume'}
            </button>
          </div>
        )}
      </div>

      {/* Caption + On-Screen Mobile/Click Controls */}
      <div className="w-full flex flex-col items-center gap-2">
        <p className="text-[11px] font-mono text-[var(--slate)]">
          eat the bugs! · Arrow keys / WASD or tap below
        </p>

        <div className="grid grid-cols-3 gap-1.5">
          <div />
          <button
            type="button"
            onClick={() => queueDirection('UP')}
            aria-label="Move Up"
            className="tanz-btn w-11 h-11 rounded-xl flex items-center justify-center"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <div />
          <button
            type="button"
            onClick={() => queueDirection('LEFT')}
            aria-label="Move Left"
            className="tanz-btn w-11 h-11 rounded-xl flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => queueDirection('DOWN')}
            aria-label="Move Down"
            className="tanz-btn w-11 h-11 rounded-xl flex items-center justify-center"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => queueDirection('RIGHT')}
            aria-label="Move Right"
            className="tanz-btn w-11 h-11 rounded-xl flex items-center justify-center"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SnakeApp;
