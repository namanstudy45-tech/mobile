export const CAUSTIC_BG_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrCydCAQc7LsYZM_kZdkhhPvmScacDdS3e0hLnH2z-Ywm0C9dfpghYKSVns4GywYsM221J0ffd9qrPERAiUZEOYuihOAMePB1zaH-Nt63eKDabFzoq7BuBvj095TUBX2OrPljZ9uTyfX33Z8YYeRNQP_nOyPny0kGd9zhDGRcZoJGskJ_RmIDAKurT39-6qDWb2sa4MLok6eLg7dDbKsWfgGiEGlzJiMUjJXrN0qpU1bmDqFV3nukXplDChHACy7sA';

export const TOTAL_SLIDES = 6;
export const INTRO_DURATION = 9.8;
export const AUTO_ADVANCE_MS = 4200;

export interface AgendaItem {
  id: string;
  num: string;
  title: string;
  description: string;
  elite?: boolean;
  icon: 'compass' | 'users' | 'layers' | 'clock';
}

export interface PersonCard {
  id: string;
  initials: string;
  name: string;
  role: string;
}

export interface StrategicPillar {
  id: string;
  tag: string;
  title: string;
  description: string;
  foot: string;
  icon: 'box' | 'share' | 'trend';
}

export const AGENDA_ITEMS: AgendaItem[] = [
  {
    id: 'opening',
    num: '01 · OPENING',
    title: 'Opening & Vision',
    description: 'Reflecting on our foundation and aligning on KLYVEN’s direction.',
    elite: true,
    icon: 'compass',
  },
  {
    id: 'people',
    num: '02 · PEOPLE',
    title: 'Leadership & Team',
    description: 'Recognizing the founders and core leads driving execution.',
    icon: 'users',
  },
  {
    id: 'strategy',
    num: '03 · STRATEGY',
    title: '2027 Strategic Priorities',
    description: 'Product architecture, brand growth, and operational focus.',
    icon: 'layers',
  },
  {
    id: 'closing',
    num: '04 · CLOSING',
    title: 'Open Discussion & Closing',
    description: 'Team Q&A, next milestones, and key commitments.',
    icon: 'clock',
  },
];

export const FOUNDERS: PersonCard[] = [
  {
    id: 'ns',
    initials: 'NS',
    name: 'Naman Sharma',
    role: 'Founder',
  },
  {
    id: 'am',
    initials: 'AM',
    name: 'Ayush Mishra',
    role: 'Founder',
  },
];

export const CORE_TEAM: PersonCard[] = [
  {
    id: 'af',
    initials: 'AF',
    name: 'Alina Farooqui',
    role: 'HR',
  },
  {
    id: 'vp',
    initials: 'VP',
    name: 'Vinayak Pandey',
    role: 'Marketing Leader',
  },
  {
    id: 'kk',
    initials: 'KK',
    name: 'Kritarth Kesarwani',
    role: 'Marketing & Creative',
  },
];

export const STRATEGIC_PILLARS: StrategicPillar[] = [
  {
    id: 'create',
    tag: 'CREATE',
    title: 'Product & AI Systems',
    description: 'Build intentional technology with clear architecture and precision.',
    foot: 'Systems & Architecture',
    icon: 'box',
  },
  {
    id: 'connect',
    tag: 'CONNECT',
    title: 'Brand & Presence',
    description: 'Grow KLYVEN’s voice through cohesive creative and market outreach.',
    foot: 'Brand & Market Voice',
    icon: 'share',
  },
  {
    id: 'elevate',
    tag: 'ELEVATE',
    title: 'Team & Craft',
    description: 'Raise the bar on execution, communication, and leadership.',
    foot: 'Craft & Execution',
    icon: 'trend',
  },
];
