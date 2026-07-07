import { NavigationItem } from './navigation-item';

export const NAVIGATION_ITEMS: readonly NavigationItem[] = [
  {
    path: 'overview',
    label: 'Overview',
    description: 'Personal brand, profile, and current focus.',
    icon: '01',
  },
  {
    path: 'experience',
    label: 'Experience',
    description: 'Career path, impact, and delivery history.',
    icon: '02',
  },
  {
    path: 'projects',
    label: 'Projects',
    description: 'Selected case studies and product work.',
    icon: '03',
  },
  {
    path: 'skills',
    label: 'Skills',
    description: 'Technical capabilities and toolchain depth.',
    icon: '04',
  },
  {
    path: 'education',
    label: 'Education',
    description: 'Formal training and continuous learning.',
    icon: '05',
  },
  {
    path: 'contact',
    label: 'Contact',
    description: 'Availability, channels, and collaboration notes.',
    icon: '06',
  },
  {
    path: 'admin',
    label: 'Admin / Private Area',
    description: 'Private dashboard for drafts and portfolio management.',
    icon: '07',
    requiredRole: 'admin',
  },
];
