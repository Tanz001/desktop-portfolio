import React, { useEffect, useRef, useState } from 'react';
import { PORTFOLIO } from '../../data/portfolio';
import { useOS } from '../../context/OSContext';
import { soundManager } from '../../lib/sound';

interface TerminalLine {
  id: number;
  type: 'command' | 'output' | 'error' | 'success' | 'info';
  content: React.ReactNode;
}

const ALL_COMMANDS = [
  'help',
  'about',
  'whoami',
  'skills',
  'projects',
  'open',
  'experience',
  'contact',
  'resume',
  'neofetch',
  'theme dark',
  'theme light',
  'sudo hire-me',
  'clear',
  'date',
  'echo',
  'ls',
  'cat about.txt',
];

const QUICK_SUGGESTIONS = [
  'help',
  'neofetch',
  'skills',
  'projects',
  'experience',
  'sudo hire-me',
];

function renderAsciiBar(percent: number): string {
  const filled = Math.round(percent / 10);
  return `[${'█'.repeat(filled)}${'░'.repeat(10 - filled)}] ${percent}%`;
}

export const TerminalApp: React.FC = () => {
  const { openApp, updateSettings, settings } = useOS();
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: 1,
      type: 'info',
      content: (
        <div className="space-y-1">
          <div className="text-[#45E3C2] font-bold">
            Welcome to TanzOS Interactive Shell (v1.0.0)
          </div>
          <div className="text-[#9BA5B8]">
            Type <span className="text-[#F2A93B] font-bold">help</span> to see
            available commands, or tap a suggestion below.
          </div>
        </div>
      ),
    },
  ]);

  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyCursor, setHistoryCursor] = useState<number>(-1);

  const idRef = useRef(2);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  const pushLines = (items: Omit<TerminalLine, 'id'>[]) => {
    setLines((prev) => [
      ...prev,
      ...items.map((item) => ({ ...item, id: idRef.current++ })),
    ]);
  };

  const executeCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    setHistory((prev) => [trimmed, ...prev]);
    setHistoryCursor(-1);

    const commandEcho: Omit<TerminalLine, 'id'> = {
      type: 'command',
      content: trimmed,
    };

    const lower = trimmed.toLowerCase();
    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1).join(' ');

    if (lower === 'clear') {
      setLines([]);
      return;
    }

    if (lower === 'help') {
      pushLines([
        commandEcho,
        {
          type: 'output',
          content: (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs py-1">
              {[
                ['about', 'Short engineer bio'],
                ['whoami', 'Current user identity'],
                ['skills', 'Grouped skills + ASCII bars'],
                ['projects', 'List built projects'],
                ['open <name>', 'Open project in Projects.exe'],
                ['experience', 'Git-log job history'],
                ['contact', 'Email & social links'],
                ['resume', 'Launch Resume viewer'],
                ['neofetch', 'TanzOS system overview'],
                ['theme dark|light', 'Switch OS appearance'],
                ['sudo hire-me', 'Unlock recruiter shortcut'],
                ['ls / cat about.txt', 'Inspect workspace files'],
                ['date / echo <txt>', 'Shell utilities'],
                ['clear', 'Clear terminal output'],
              ].map(([name, desc]) => (
                <div key={name} className="flex gap-2">
                  <span className="text-[#45E3C2] font-bold min-w-[145px]">
                    {name}
                  </span>
                  <span className="text-[#B8C4D9]">{desc}</span>
                </div>
              ))}
            </div>
          ),
        },
      ]);
      return;
    }

    if (lower === 'whoami') {
      pushLines([
        commandEcho,
        {
          type: 'success',
          content: `${PORTFOLIO.name} — ${PORTFOLIO.title}`,
        },
      ]);
      return;
    }

    if (lower === 'about' || lower === 'cat about.txt') {
      pushLines([
        commandEcho,
        {
          type: 'output',
          content: (
            <div className="space-y-1.5 text-[#E6E9F0] leading-relaxed">
              <div className="text-[#F2A93B] font-bold">
                {PORTFOLIO.name} · {PORTFOLIO.location}
              </div>
              <p>{PORTFOLIO.bio}</p>
            </div>
          ),
        },
      ]);
      return;
    }

    if (lower === 'ls') {
      pushLines([
        commandEcho,
        {
          type: 'output',
          content: (
            <div className="flex flex-wrap gap-4 text-xs">
              <span className="text-[#6EA8FE] font-bold">projects/</span>
              <span className="text-[#45E3C2]">about.txt</span>
              <span className="text-[#45E3C2]">resume.pdf</span>
              <span className="text-[#F2A93B]">coffee.service</span>
              <span className="text-[#9BA5B8]">.env.coffee</span>
            </div>
          ),
        },
      ]);
      return;
    }

    if (lower === 'date') {
      pushLines([
        commandEcho,
        {
          type: 'output',
          content: new Date().toString(),
        },
      ]);
      return;
    }

    if (cmd === 'echo') {
      pushLines([
        commandEcho,
        {
          type: 'output',
          content: args || '',
        },
      ]);
      return;
    }

    if (lower === 'skills') {
      pushLines([
        commandEcho,
        {
          type: 'output',
          content: (
            <div className="space-y-3 py-1">
              {PORTFOLIO.skills.map((group) => (
                <div key={group.category}>
                  <div className="text-[#F2A93B] font-bold mb-1">
                    {group.category}
                  </div>
                  <div className="space-y-0.5 pl-2">
                    {group.items.map((item) => (
                      <div key={item.name} className="flex items-center gap-3">
                        <span className="w-44 shrink-0 text-[#E6E9F0]">
                          {item.name}
                        </span>
                        <span className="text-[#17A589] tabular-nums">
                          {renderAsciiBar(item.level)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ),
        },
      ]);
      return;
    }

    if (lower === 'projects') {
      pushLines([
        commandEcho,
        {
          type: 'output',
          content: (
            <div className="space-y-2 py-1">
              {PORTFOLIO.projects.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-baseline gap-2"
                >
                  <button
                    type="button"
                    onClick={() => openApp('projects', { projectId: p.id })}
                    className="text-[#6EA8FE] font-bold hover:underline text-left"
                  >
                    {p.slug}
                  </button>
                  <span className="text-[#9BA5B8]">({p.category})</span>
                  <span className="text-[#E6E9F0]">— {p.tagline}</span>
                </div>
              ))}
              <div className="text-[#9BA5B8] pt-1">
                Tip: run{' '}
                <span className="text-[#45E3C2]">open pulseboard</span> (or click
                any project name above).
              </div>
            </div>
          ),
        },
      ]);
      return;
    }

    if (cmd === 'open') {
      const target = args.trim().toLowerCase();
      const match = PORTFOLIO.projects.find(
        (p) =>
          p.slug.toLowerCase() === target ||
          p.title.toLowerCase().includes(target)
      );
      if (target && match) {
        pushLines([
          commandEcho,
          {
            type: 'success',
            content: `Opening ${match.title} in Projects.exe...`,
          },
        ]);
        openApp('projects', { projectId: match.id });
      } else {
        pushLines([
          commandEcho,
          {
            type: 'error',
            content: `Project not found: "${args}". Try: open pulseboard | pocketledger | codelens | gridkit`,
          },
        ]);
      }
      return;
    }

    if (lower === 'experience') {
      pushLines([
        commandEcho,
        {
          type: 'output',
          content: (
            <div className="space-y-2 py-1">
              {PORTFOLIO.experience.map((job) => (
                <div key={job.hash} className="leading-relaxed">
                  <div>
                    <span className="text-[#17A589]">* </span>
                    <span className="text-[#F2A93B]">{job.hash}</span>{' '}
                    <span className="text-[#6EA8FE]">({job.branch})</span>{' '}
                    <span className="text-white font-bold">{job.role}</span>{' '}
                    <span className="text-[#9BA5B8]">
                      @ {job.company} [{job.start}–{job.end}]
                    </span>
                  </div>
                  <div className="text-[#9BA5B8] pl-4">{job.summary}</div>
                </div>
              ))}
            </div>
          ),
        },
      ]);
      return;
    }

    if (lower === 'contact') {
      pushLines([
        commandEcho,
        {
          type: 'output',
          content: (
            <div className="space-y-1 py-1">
              <div>
                <span className="text-[#45E3C2] w-20 inline-block">Email:</span>
                <a
                  href={`mailto:${PORTFOLIO.email}`}
                  className="text-[#6EA8FE] hover:underline"
                >
                  {PORTFOLIO.email}
                </a>
              </div>
              <div>
                <span className="text-[#45E3C2] w-20 inline-block">GitHub:</span>
                <a
                  href={PORTFOLIO.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#6EA8FE] hover:underline"
                >
                  {PORTFOLIO.github}
                </a>
              </div>
              <div>
                <span className="text-[#45E3C2] w-20 inline-block">
                  LinkedIn:
                </span>
                <a
                  href={PORTFOLIO.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#6EA8FE] hover:underline"
                >
                  {PORTFOLIO.linkedin}
                </a>
              </div>
            </div>
          ),
        },
      ]);
      return;
    }

    if (lower === 'resume') {
      pushLines([
        commandEcho,
        {
          type: 'success',
          content: 'Launching Tanzeel_Qaiser_Resume.pdf...',
        },
      ]);
      openApp('resume');
      return;
    }

    if (lower === 'neofetch') {
      const asciiArt = [
        ' ████████╗ ██████╗ ',
        ' ╚══██╔══╝██╔═══██╗',
        '    ██║   ██║   ██║',
        '    ██║   ██║▄▄ ██║',
        '    ██║   ╚██████╔╝',
        '    ╚═╝    ╚══▀▀═╝ ',
      ];
      pushLines([
        commandEcho,
        {
          type: 'output',
          content: (
            <div className="flex flex-col sm:flex-row gap-5 py-1.5 items-start">
              <pre className="text-[#2F5DFF] font-bold leading-tight text-xs select-none">
                {asciiArt.join('\n')}
              </pre>
              <div className="space-y-0.5 text-xs">
                <div className="text-[#45E3C2] font-bold">
                  tanzeel@tanzos
                </div>
                <div className="text-[#5B6475]">────────────────────</div>
                <div>
                  <span className="text-[#F2A93B] font-bold">OS:</span> TanzOS{' '}
                  {PORTFOLIO.osVersion} ({settings.theme})
                </div>
                <div>
                  <span className="text-[#F2A93B] font-bold">Uptime:</span>{' '}
                  {PORTFOLIO.age} years
                </div>
                <div>
                  <span className="text-[#F2A93B] font-bold">Location:</span>{' '}
                  {PORTFOLIO.location}
                </div>
                <div>
                  <span className="text-[#F2A93B] font-bold">Languages:</span>{' '}
                  TypeScript, JavaScript, Python, SQL
                </div>
                <div>
                  <span className="text-[#F2A93B] font-bold">Editor:</span> VS
                  Code + Neovim
                </div>
                <div>
                  <span className="text-[#F2A93B] font-bold">Coffee:</span>{' '}
                  <span className="text-[#E04848] font-bold">
                    CRITICAL (needs refill)
                  </span>
                </div>
              </div>
            </div>
          ),
        },
      ]);
      return;
    }

    if (lower === 'theme dark' || lower === 'theme light') {
      const mode = lower === 'theme dark' ? 'dark' : 'light';
      updateSettings({ theme: mode });
      pushLines([
        commandEcho,
        {
          type: 'success',
          content: `Theme switched to ${mode} mode.`,
        },
      ]);
      return;
    }

    if (lower === 'sudo hire-me') {
      soundManager.playSuccess();
      pushLines([
        commandEcho,
        {
          type: 'success',
          content: 'Permission granted ✔ Opening Messages...',
        },
      ]);
      window.setTimeout(() => {
        openApp('messages');
      }, 650);
      return;
    }

    pushLines([
      commandEcho,
      {
        type: 'error',
        content: `command not found: ${trimmed}. Type 'help'`,
      },
    ]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      soundManager.playClick();
      const val = input;
      setInput('');
      executeCommand(val);
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const next = Math.min(history.length - 1, historyCursor + 1);
      setHistoryCursor(next);
      setInput(history[next]);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyCursor <= 0) {
        setHistoryCursor(-1);
        setInput('');
      } else {
        const next = historyCursor - 1;
        setHistoryCursor(next);
        setInput(history[next]);
      }
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const val = input.trim().toLowerCase();
      if (!val) return;

      if (val.startsWith('open ')) {
        const partial = val.slice(5);
        const match = PORTFOLIO.projects.find((p) =>
          p.slug.startsWith(partial)
        );
        if (match) setInput(`open ${match.slug}`);
        return;
      }

      const match = ALL_COMMANDS.find((c) => c.startsWith(val));
      if (match) {
        setInput(match);
      }
      return;
    }

    if (e.key.length === 1 || e.key === 'Backspace') {
      soundManager.playKeyTick();
    }
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className="h-full w-full bg-[#0D1424] text-[#E6E9F0] font-mono text-xs sm:text-[13px] p-4 flex flex-col overflow-hidden"
    >
      {/* Scrollable Output Area */}
      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
        {/* Clickable Command Suggestions Bar */}
        <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-white/10">
          <span className="text-[11px] text-[#9BA5B8] mr-1">Try:</span>
          {QUICK_SUGGESTIONS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                soundManager.playClick();
                executeCommand(cmd);
              }}
              className="px-2 py-0.5 rounded bg-[#18233C] hover:bg-[#2F5DFF] text-[#B8F2E6] hover:text-white border border-white/15 text-[11px] transition-colors"
            >
              {cmd}
            </button>
          ))}
        </div>

        {/* History Lines */}
        {lines.map((line) => (
          <div key={line.id} className="leading-relaxed break-words">
            {line.type === 'command' && (
              <div className="flex items-start gap-2">
                <span className="text-[#17A589] font-bold shrink-0">
                  tanzeel@tanzos:~$
                </span>
                <span className="text-white">{line.content}</span>
              </div>
            )}
            {line.type === 'output' && (
              <div className="text-[#D4DCEB] pl-0.5">{line.content}</div>
            )}
            {line.type === 'info' && <div>{line.content}</div>}
            {line.type === 'success' && (
              <div className="text-[#45E3C2] font-bold">{line.content}</div>
            )}
            {line.type === 'error' && (
              <div className="text-[#FF7878]">{line.content}</div>
            )}
          </div>
        ))}

        {/* Active Prompt Input Row */}
        <div className="flex items-center gap-2 pt-1">
          <span className="text-[#17A589] font-bold shrink-0">
            tanzeel@tanzos:~$
          </span>
          <div className="relative flex-1 flex items-center">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
              spellCheck={false}
              autoComplete="off"
              aria-label="Terminal command input"
              className="w-full bg-transparent text-white outline-none caret-transparent font-mono"
            />
            {/* Visual text mirror + blinking block cursor */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center whitespace-pre overflow-hidden"
            >
              <span className="invisible">{input}</span>
              <span className="inline-block w-2 h-4 bg-[#45E3C2] animate-block-blink" />
            </div>
          </div>
        </div>

        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default TerminalApp;
