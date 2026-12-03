import React, { useState } from 'react';
import { Download, ExternalLink, FileText, Eye } from 'lucide-react';
import { PORTFOLIO } from '../../data/portfolio';
import { soundManager } from '../../lib/sound';

export const ResumeApp: React.FC = () => {
  const [viewMode, setViewMode] = useState<'pdf' | 'preview'>('pdf');

  return (
    <div className="h-full w-full flex flex-col bg-[var(--paper)]">
      {/* Toolbar */}
      <div className="px-4 py-2.5 border-b-2 border-[var(--ink)] bg-[var(--paper-elevated)] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setViewMode('pdf');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border-2 border-[var(--ink)] inline-flex items-center gap-1.5 ${
              viewMode === 'pdf'
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                : 'bg-[var(--paper)] text-[var(--ink)]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            PDF Viewer
          </button>
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setViewMode('preview');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border-2 border-[var(--ink)] inline-flex items-center gap-1.5 ${
              viewMode === 'preview'
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                : 'bg-[var(--paper)] text-[var(--ink)]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Quick Read
          </button>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={PORTFOLIO.resumePath}
            download="Tanzeel_Qaiser_Resume.pdf"
            onClick={() => soundManager.playClick()}
            className="tanz-btn-accent px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </a>
          <a
            href={PORTFOLIO.resumePath}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => soundManager.playClick()}
            className="tanz-btn px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold inline-flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open in new tab
          </a>
        </div>
      </div>

      {/* Viewer Surface */}
      <div className="flex-1 min-h-0 overflow-auto bg-[#1E2A44]/10 p-3 sm:p-4">
        {viewMode === 'pdf' ? (
          <div className="w-full h-full min-h-[420px] rounded-xl overflow-hidden border-2 border-[var(--ink)] bg-white shadow-[4px_4px_0_var(--shadow-ink)]">
            <iframe
              src={PORTFOLIO.resumePath}
              title="Tanzeel Qaiser Resume PDF"
              className="w-full h-full border-0"
            />
          </div>
        ) : (
          <div className="max-w-2xl mx-auto bg-white text-[#141A2A] p-6 sm:p-8 rounded-xl border-2 border-[var(--ink)] shadow-[5px_5px_0_var(--shadow-ink)] space-y-5 font-mono">
            <header className="border-b-2 border-[#141A2A] pb-3">
              <h1
                className="text-3xl font-extrabold tracking-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {PORTFOLIO.name}
              </h1>
              <p className="text-xs text-[#5B6475] mt-1">
                {PORTFOLIO.title} · {PORTFOLIO.location} · {PORTFOLIO.email}
              </p>
            </header>

            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#2F5DFF] mb-1.5">
                Summary
              </h2>
              <p className="text-xs leading-relaxed">{PORTFOLIO.bio}</p>
            </section>

            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#2F5DFF] mb-2">
                Experience
              </h2>
              <div className="space-y-3">
                {PORTFOLIO.experience.map((job) => (
                  <div key={job.hash}>
                    <div className="flex items-baseline justify-between gap-2 text-xs font-bold">
                      <span>
                        {job.role} — {job.company}
                      </span>
                      <span className="text-[#5B6475] tabular-nums">
                        {job.start} – {job.end}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#3B4254] mt-0.5 leading-relaxed">
                      {job.summary}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#2F5DFF] mb-1.5">
                Education
              </h2>
              {PORTFOLIO.education
                .filter((e) => !e.comingSoon)
                .map((edu) => (
                  <div
                    key={edu.degree}
                    className="flex items-baseline justify-between text-xs"
                  >
                    <span className="font-bold">
                      {edu.degree} — {edu.institution}
                    </span>
                    <span className="text-[#5B6475]">{edu.year}</span>
                  </div>
                ))}
            </section>

            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#2F5DFF] mb-1.5">
                Core Skills
              </h2>
              <div className="space-y-1 text-[11px]">
                {PORTFOLIO.skills.map((group) => (
                  <div key={group.category}>
                    <span className="font-bold">{group.category}: </span>
                    <span className="text-[#3B4254]">
                      {group.items.map((i) => i.name).join(', ')}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeApp;
