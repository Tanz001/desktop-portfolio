import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  ExternalLink,
  Github,
  Globe,
  GitBranch,
  Star,
  FolderGit2,
  X,
  ArrowLeft,
} from 'lucide-react';
import { PORTFOLIO } from '../../data/portfolio';
import { useOS } from '../../context/OSContext';
import { soundManager } from '../../lib/sound';
import type { ProjectItem } from '../../types/os';

type CategoryFilter = 'All' | 'Web Apps' | 'Mobile' | 'AI / ML' | 'Open Source';

const CATEGORIES: CategoryFilter[] = [
  'Web Apps',
  'Mobile',
  'AI / ML',
  'Open Source',
  'All',
];

const HEATMAP_SHADES = [
  'bg-[var(--ink)]/10',
  'bg-[#17A589]/30',
  'bg-[#17A589]/55',
  'bg-[#17A589]/80',
  'bg-[#17A589]',
];

export const ProjectsApp: React.FC = () => {
  const { closeApp, windows, reducedMotion, isMobile } = useOS();
  const [filter, setFilter] = useState<CategoryFilter>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [showCaseStudy, setShowCaseStudy] = useState(false);

  const payloadProjectId = windows.projects.payload?.projectId;
  const zIndex = windows.projects.zIndex;

  // Support deep-link from Terminal `open <name>`
  useEffect(() => {
    if (payloadProjectId) {
      const found = PORTFOLIO.projects.find(
        (p) =>
          p.id === payloadProjectId ||
          p.slug.toLowerCase() === payloadProjectId.toLowerCase()
      );
      if (found) {
        setFilter('All');
        setSelectedProject(found);
        setShowCaseStudy(false);
      }
    }
  }, [payloadProjectId]);

  const filteredProjects = useMemo(() => {
    if (filter === 'All') return PORTFOLIO.projects;
    return PORTFOLIO.projects.filter((p) => p.category === filter);
  }, [filter]);

  // Escape closes project detail modal first, before closing full-screen app
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedProject) {
        e.stopPropagation();
        soundManager.playClick();
        setSelectedProject(null);
        setShowCaseStudy(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [selectedProject]);

  const handleSelectProject = (project: ProjectItem) => {
    soundManager.playClick();
    setSelectedProject(project);
    setShowCaseStudy(false);
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Projects.exe"
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
      animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      style={{ zIndex: zIndex + 10 }}
      className="fixed inset-0 bg-[var(--paper)] text-[var(--ink)] flex flex-col overflow-hidden"
    >
      {/* Top Header Bar */}
      <header className="px-4 sm:px-8 py-3.5 border-b-[3px] border-[var(--ink)] bg-[var(--paper-elevated)] flex flex-wrap items-center justify-between gap-4 shrink-0">
        {/* Brand Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            className="w-9 h-9 rounded-lg bg-[#1E2A44] text-[#F6F4EF] border-2 border-[var(--ink)] shadow-[2px_2px_0_var(--shadow-ink)] flex items-center justify-center font-extrabold text-sm"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            TQ
          </div>
          <span className="font-mono font-bold text-sm sm:text-base whitespace-nowrap">
            Projects.exe
          </span>
        </div>

        {/* Interactive Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex items-center gap-1.5 overflow-x-auto py-0.5"
        >
          {CATEGORIES.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setFilter(cat);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold whitespace-nowrap shrink-0 border-2 border-[var(--ink)] transition-colors ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-[2px_2px_0_var(--shadow-ink)]'
                    : 'bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--paper-elevated)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={() => closeApp('projects')}
          aria-label="Close Projects"
          className="w-10 h-10 rounded-full bg-[var(--danger)] text-white border-2 border-[var(--ink)] shadow-[2px_2px_0_var(--shadow-ink)] flex items-center justify-center hover:brightness-110 active:translate-y-0.5 shrink-0"
        >
          <X className="w-5 h-5" strokeWidth={3} />
        </button>
      </header>

      {/* Main Scrollable Stage */}
      <div className="flex-1 overflow-y-auto px-5 sm:px-10 py-6 sm:py-8 flex flex-col justify-between gap-8 max-w-[1340px] w-full mx-auto">
        {/* Top Editorial Hero + GitHub Stats Widget */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            <h1
              className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.03] text-[var(--ink)]"
              style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
            >
              Things I&apos;ve Built (and Debugged)
            </h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm font-mono text-[var(--slate)] leading-relaxed">
              <p>{PORTFOLIO.projectsIntro.left}</p>
              <p>{PORTFOLIO.projectsIntro.right}</p>
            </div>
          </div>

          {/* GitHub Stats Widget */}
          <aside className="lg:col-span-4 p-4 rounded-2xl bg-[var(--paper-elevated)] border-2 border-[var(--ink)] shadow-[5px_5px_0_var(--shadow-ink)]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold">
                <Github className="w-4 h-4 text-[var(--ink)]" />
                <span>@{PORTFOLIO.githubStats.username}</span>
              </div>
              <a
                href={PORTFOLIO.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-mono text-[var(--accent)] hover:underline inline-flex items-center gap-1"
              >
                Profile <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* Teal Contribution Heatmap */}
            <div
              aria-label="GitHub contribution heatmap"
              className="grid grid-flow-col gap-1 overflow-hidden mb-3"
            >
              {PORTFOLIO.githubStats.heatmap.map((week, wIdx) => (
                <div key={wIdx} className="grid grid-rows-7 gap-1">
                  {week.map((level, dIdx) => (
                    <span
                      key={dIdx}
                      className={`w-3 h-3 rounded-[2px] ${HEATMAP_SHADES[level]}`}
                    />
                  ))}
                </div>
              ))}
            </div>

            {/* Repos / Stars / Commits */}
            <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-[var(--ink)]/15 text-xs font-mono tabular-nums">
              <div>
                <div className="flex items-center gap-1 text-[var(--slate)] text-[10px]">
                  <FolderGit2 className="w-3 h-3" /> Repos
                </div>
                <div className="font-bold text-sm">
                  {PORTFOLIO.githubStats.repos}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1 text-[var(--slate)] text-[10px]">
                  <Star className="w-3 h-3 text-[var(--amber)]" /> Stars
                </div>
                <div className="font-bold text-sm">
                  {PORTFOLIO.githubStats.stars}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1 text-[var(--slate)] text-[10px]">
                  <GitBranch className="w-3 h-3 text-[var(--teal)]" /> Commits
                </div>
                <div className="font-bold text-sm">
                  {PORTFOLIO.githubStats.commitsThisYear.toLocaleString()}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Fanned Overlapping Repository Cards Pile */}
        <section
          aria-label="Project repository cards"
          className="pt-4 pb-6 sm:pt-8 sm:pb-10"
        >
          <div className="flex flex-wrap md:flex-nowrap items-end justify-center gap-5 md:gap-0">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, idx) => {
                const count = filteredProjects.length;
                const mid = (count - 1) / 2;
                const spreadAngle = isMobile ? 0 : (idx - mid) * 5.5;
                const spreadY = isMobile ? 0 : Math.abs(idx - mid) * 14;

                return (
                  <motion.article
                    key={project.id}
                    layout
                    initial={
                      reducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 40, scale: 0.9 }
                    }
                    animate={{
                      opacity: 1,
                      y: spreadY,
                      scale: 1,
                      rotate: reducedMotion ? 0 : spreadAngle,
                    }}
                    exit={
                      reducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 30, scale: 0.9 }
                    }
                    whileHover={
                      reducedMotion
                        ? undefined
                        : {
                            y: spreadY - 28,
                            rotate: 0,
                            scale: 1.04,
                            zIndex: 30,
                          }
                    }
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    onClick={() => handleSelectProject(project)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectProject(project);
                      }
                    }}
                    aria-label={`Inspect project ${project.title}`}
                    style={{
                      borderColor: project.color,
                      marginLeft: !isMobile && idx > 0 ? '-38px' : '0px',
                    }}
                    className="relative w-full sm:w-[300px] lg:w-[325px] shrink-0 rounded-2xl bg-[var(--paper-elevated)] border-[4px] shadow-[7px_7px_0_var(--shadow-ink)] overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                  >
                    {/* Mini Repo Header */}
                    <div
                      className="px-3.5 py-2 flex items-center justify-between text-white text-xs font-mono font-bold"
                      style={{ backgroundColor: project.color }}
                    >
                      <span className="truncate">
                        {project.slug}.repo
                      </span>
                      <span className="opacity-90 text-[10px]">
                        {project.category} · {project.year}
                      </span>
                    </div>

                    {/* Framed Screenshot */}
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#1E2A44] border-b-2 border-[var(--ink)]">
                      <img
                        src={project.image}
                        alt={`${project.title} preview screenshot`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Card Caption */}
                    <div className="p-4">
                      <h3
                        className="text-xl font-extrabold text-[var(--ink)] leading-tight"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {project.title}
                      </h3>
                      <p className="text-xs font-mono text-[var(--slate)] mt-1 line-clamp-2">
                        {project.tagline}
                      </p>
                      <div className="mt-3 text-[11px] font-mono text-[var(--slate)] truncate">
                        {project.tech.slice(0, 3).join(' · ')}
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        </section>
      </div>

      {/* Selected Project Spotlight + Detail Panel */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            key="project-detail-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                soundManager.playClick();
                setSelectedProject(null);
              }
            }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[3px] flex items-center justify-center p-4 sm:p-8 overflow-y-auto"
          >
            <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center my-auto">
              {/* Highlighted Project Card springing to center */}
              <motion.div
                initial={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.85, rotate: -4 }
                }
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                style={{ borderColor: selectedProject.color }}
                className="lg:col-span-6 rounded-2xl bg-[var(--paper-elevated)] border-[4px] shadow-[8px_8px_0_var(--shadow-ink)] overflow-hidden"
              >
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-white text-xs font-mono font-bold"
                  style={{ backgroundColor: selectedProject.color }}
                >
                  <span>{selectedProject.slug}.repo</span>
                  <span>
                    {selectedProject.category} · {selectedProject.year}
                  </span>
                </div>
                <div className="aspect-[4/3] bg-[#1E2A44]">
                  <img
                    src={selectedProject.image}
                    alt={selectedProject.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </motion.div>

              {/* Sliding Detail Panel */}
              <motion.div
                initial={
                  reducedMotion ? { opacity: 0 } : { opacity: 0, x: 40 }
                }
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                className="lg:col-span-6 rounded-2xl bg-[var(--paper)] border-[3px] border-[var(--ink)] shadow-[8px_8px_0_var(--shadow-ink)] p-6 space-y-4 relative"
              >
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setSelectedProject(null);
                  }}
                  aria-label="Close project details"
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[var(--danger)] text-white border-2 border-[var(--ink)] flex items-center justify-center"
                >
                  <X className="w-4 h-4" strokeWidth={3} />
                </button>

                <div>
                  <h2
                    className="text-3xl font-extrabold text-[var(--ink)] pr-10"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {selectedProject.title}
                  </h2>
                  <p className="text-xs sm:text-sm font-mono font-bold text-[var(--accent)] mt-1">
                    {selectedProject.tagline}
                  </p>
                </div>

                {!showCaseStudy ? (
                  <>
                    <p className="text-xs sm:text-sm font-mono text-[var(--ink)]/90 leading-relaxed">
                      {selectedProject.description}
                    </p>

                    {/* Tech Stack Tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {selectedProject.tech.map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[var(--paper-elevated)] border-2 border-[var(--ink)] text-[var(--ink)]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    {/* Key Features */}
                    <div>
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--slate)] mb-2">
                        Key Features
                      </h3>
                      <ul className="space-y-1.5 text-xs font-mono text-[var(--ink)]">
                        {selectedProject.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <span
                              className="font-bold shrink-0"
                              style={{ color: selectedProject.color }}
                            >
                              →
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3 text-xs font-mono leading-relaxed">
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playClick();
                        setShowCaseStudy(false);
                      }}
                      className="inline-flex items-center gap-1.5 text-[var(--accent)] font-bold hover:underline"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Back to overview
                    </button>
                    <div className="p-3 rounded-xl bg-[var(--paper-elevated)] border-2 border-[var(--ink)]">
                      <div className="font-bold text-[var(--danger)] mb-1">
                        The Challenge
                      </div>
                      <p>{selectedProject.caseStudy.challenge}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--paper-elevated)] border-2 border-[var(--ink)]">
                      <div className="font-bold text-[var(--cobalt)] mb-1">
                        Architecture
                      </div>
                      <p>{selectedProject.caseStudy.architecture}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--paper-elevated)] border-2 border-[var(--ink)]">
                      <div className="font-bold text-[var(--teal)] mb-1">
                        Outcome
                      </div>
                      <p>{selectedProject.caseStudy.outcome}</p>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="pt-2 flex flex-wrap items-center gap-2.5">
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => soundManager.playClick()}
                    className="tanz-btn-accent px-4 py-2 rounded-xl text-xs font-mono font-bold inline-flex items-center gap-2"
                  >
                    <Globe className="w-4 h-4" /> Live Demo
                  </a>
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => soundManager.playClick()}
                    className="tanz-btn px-4 py-2 rounded-xl text-xs font-mono font-bold inline-flex items-center gap-2"
                  >
                    <Github className="w-4 h-4" /> GitHub
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      setShowCaseStudy((prev) => !prev);
                    }}
                    className="tanz-btn px-4 py-2 rounded-xl text-xs font-mono font-bold inline-flex items-center gap-2"
                  >
                    <BookOpen className="w-4 h-4" />
                    {showCaseStudy ? 'Overview' : 'Read Case Study'}
                  </button>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default ProjectsApp;
