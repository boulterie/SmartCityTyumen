import React from 'react';

// Outline pictograms use the same stroke and colour as the header controls.
const paths: Record<string,string> = {
  chart: 'M3 3v18h18M8 16v-5m5 5V6m5 10V9',
  people: 'M2 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8M16 3a4 4 0 0 1 0 7m2 4a5 5 0 0 1 4 5v1',
  person: 'M4 21a8 7 0 0 1 16 0M12 11a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9',
  check: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 12l3 3 5-6',
  case: 'M3 7h18v13H3zM8 7V4h8v3M3 12l9 2 9-2M12 12v4',
  trend: 'M3 18l7-7 4 4 7-9m-6 0h6v6',
  date: 'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M7 14h2m4 0h2m-8 3h2',
  time: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l4 2',
  map: 'M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  idea: 'M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
  file: 'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6',
  design: 'M3 3h8v8H3zM13 13h8v8h-8zM17 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8ZM7 21a4 4 0 1 1 0-8 4 4 0 0 1 0 8Z',
  code: 'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
  star: 'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  vote: 'M5 12H3l-1 9h20l-1-9h-2M7 14h10M6 7l7-6 6 6-7 7z',
  cup: 'M6 3h12v5a6 6 0 0 1-12 0zM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 2v6m-5 1h10'
};

export function CityIcon({name}: {name:string}) {
  return <svg className="city-icon" aria-hidden="true" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[name] ?? paths.file}/>
  </svg>;
}
