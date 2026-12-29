import React from 'react';

export interface DieConfig {
  id: string;
  name: string;
  sides: number;
  icon: React.ReactNode;
}

export const DICE_CONFIG: DieConfig[] = [
  {
    id: 'd4',
    name: 'D4',
    sides: 4,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 3 2 21 22 21 12 3" />
        <line x1="12" y1="3" x2="12" y2="21" />
      </svg>
    ),
  },
  {
    id: 'd6',
    name: 'D6',
    sides: 6,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8" cy="8" r="1.5" fill="currentColor" />
        <circle cx="16" cy="16" r="1.5" fill="currentColor" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'd8',
    name: 'D8',
    sides: 8,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 21 12 12 22 3 12 12 2" />
        <line x1="3" y1="12" x2="21" y2="12" />
        <line x1="12" y1="2" x2="12" y2="22" />
      </svg>
    ),
  },
  {
    id: 'd10',
    name: 'D10',
    sides: 10,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 21 9 17 21 7 21 3 9 12 2" />
        <line x1="12" y1="2" x2="12" y2="21" />
        <line x1="3" y1="9" x2="21" y2="9" />
      </svg>
    ),
  },
  {
    id: 'd12',
    name: 'D12',
    sides: 12,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 20.5 8 17.5 18 6.5 18 3.5 8 12 2" />
        <circle cx="12" cy="11" r="3" />
      </svg>
    ),
  },
  {
    id: 'd20',
    name: 'D20',
    sides: 20,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 21.5 7.5 21.5 16.5 12 22 2.5 16.5 2.5 7.5 12 2" />
        <polygon points="12 2 17 12 12 22 7 12 12 2" />
        <line x1="2.5" y1="7.5" x2="21.5" y2="7.5" />
        <line x1="2.5" y1="16.5" x2="21.5" y2="16.5" />
      </svg>
    ),
  },
  {
    id: 'd100',
    name: 'D100',
    sides: 100,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3a9 9 0 0 1 0 18" />
        <line x1="3" y1="12" x2="21" y2="12" />
      </svg>
    ),
  },
];
