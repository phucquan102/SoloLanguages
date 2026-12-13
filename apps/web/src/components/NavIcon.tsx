const icons = {
  home: 'm3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  roadmap: 'm3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zm6-3v15m6-12v15',
  vocabulary: 'M4 19a2 2 0 0 1 2-2h14M4 19a2 2 0 0 0 2 2h14V3H6a2 2 0 0 0-2 2zm4-12h8m-8 4h5',
  practice: 'M3 14v-2a9 9 0 1 1 18 0v2M3 14a2 2 0 0 1 2-2h2v7H5a2 2 0 0 1-2-2zm18 0a2 2 0 0 0-2-2h-2v7h2a2 2 0 0 0 2-2z',
  review: 'M20 7a8.5 8.5 0 0 0-14-2L3 8m0-5v5h5m-4 9a8.5 8.5 0 0 0 14 2l3-3m0 5v-5h-5',
  exams: 'M8 5H5v16h14V5h-3M9 3h6a1 1 0 0 1 1 1v2H8V4a1 1 0 0 1 1-1zm-1 8 1 1 2-2m2 1h3m-8 5 1 1 2-2m2 1h3',
  achievements: 'M8 4h8v5a4 4 0 0 1-8 0zm0 2H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 1v5m-4 2h8m-6-2h4',
  support: 'M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.5-3.7A8.5 8.5 0 1 1 21 11.5zM8.5 10h7m-7 4h4',
  settings: 'M4 7h9m4 0h3M4 17h3m4 0h9m-5-13v6M9 14v6',
  personal: 'M5 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
  chevron: 'm9 6 6 6-6 6',
  sidebar: 'M4 4h16v16H4zM9 4v16m7-11-3 3 3 3',
  check: 'm5 12 4 4L19 6',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zm4.6-1.9 4.4 4.4',
  close: 'm6 6 12 12M18 6 6 18',
  bell: 'M5 17h14l-2-3V9a5 5 0 1 0-10 0v5zm5 3a2 2 0 0 0 4 0',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-13v4l3 2',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  flame: 'M12 22a7 7 0 0 0 7-7c0-4-2.5-7.5-5.5-10.5.3 3-1 5-2.5 5.5C10.5 7 9 4.5 8 3c.5 4-3 7.5-3 12a7 7 0 0 0 7 7zM9.5 18a2.5 2.5 0 0 0 5 0c0-1.5-1-2.5-2.5-4-1.5 1.5-2.5 2.5-2.5 4z',
  zap: 'm13 2-9 12h7l-1 8 10-12h-7z',
} as const;

export type NavIconName = keyof typeof icons;

export function NavIcon({ name }: { readonly name: NavIconName }) {
  return <svg className="app-nav-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
    strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d={icons[name]} />
  </svg>;
}
