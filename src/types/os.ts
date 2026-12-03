export type AppId =
  | 'about'
  | 'projects'
  | 'terminal'
  | 'messages'
  | 'devsearch'
  | 'resume'
  | 'settings'
  | 'snake'
  | 'music';

export type WallpaperId =
  | 'blueprint'
  | 'midnight-code'
  | 'circuit-board'
  | 'sandstone'
  | 'terminal-green';

export type AccentId = 'cobalt' | 'teal' | 'amber' | 'red';

export interface WindowState {
  id: AppId;
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  zIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  fullScreen?: boolean;
  customChrome?: boolean;
  payload?: {
    projectId?: string;
  };
}

export interface SettingsState {
  theme: 'light' | 'dark';
  wallpaper: WallpaperId;
  accent: AccentId;
  taskbarPosition: 'left' | 'center';
  showClock: boolean;
  systemVolume: number; // 0 to 1
  musicVolume: number; // 0 to 1
  muted: boolean;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  category: 'Web Apps' | 'Mobile' | 'AI / ML' | 'Open Source';
  tech: string[];
  features: string[];
  caseStudy: {
    challenge: string;
    architecture: string;
    outcome: string;
  };
  image: string;
  color: string;
  liveUrl: string;
  githubUrl: string;
  year: string;
}

export interface ExperienceItem {
  hash: string;
  role: string;
  company: string;
  start: string;
  end: string;
  branch: string;
  summary: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  year: string;
  note: string;
  comingSoon?: boolean;
}

export interface SkillGroup {
  category: 'Frontend' | 'Backend' | 'DevOps' | 'Tools';
  items: { name: string; level: number }[];
}

export interface TrackItem {
  id: string;
  title: string;
  artist: string;
  duration: string;
  url: string;
  bpm: number;
  rootNote: number;
}
