// What people do. Each has a dyed colour and a badge drawn on seven by seven tiles, the same everywhere.
export const CRAFTS = {
  code: { name: 'Code', ground: '#1F318F', thread: '#B3C2FF', icon: '......./..#.#../.#...#./#.....#/.#...#./..#.#../.......' },
  design: { name: 'Design', ground: '#92261F', thread: '#FFBBAA', icon: '#####../#...#../#.#####/#.#.#.#/#####.#/..#...#/..#####' },
  arabic: { name: 'Arabic', ground: '#0C6038', thread: '#8BE6B6', icon: '..####./.#...../..###../.#...../#....../#.....#/.#####.' },
  testing: { name: 'Testing', ground: '#64205F', thread: '#F5B3EA', icon: '......./......#/.....##/#...##./##.##../.###.../..#....' },
  money: { name: 'Money', ground: '#7A4A00', thread: '#FFD070', icon: '..###../.#...#./#..#..#/#.###.#/#..#..#/.#...#./..###..' },
  writing: { name: 'Writing', ground: '#0D5563', thread: '#A2E8EE', icon: '#######/......./#####../......./#######/......./###....' }
};
export const icon = (key) => CRAFTS[key].icon.split('/');
export const badge = (key) => `<svg class="badge ${key}" viewBox="-1 -1 9 9" aria-hidden="true"><path fill="${CRAFTS[key].thread}" d="M-1-1h9v9h-9z"/><path fill="${CRAFTS[key].ground}" d="${icon(key).flatMap((r, y) => [...r].map((c, x) => (c === '#' ? `M${x} ${y}h1v1h-1z` : ''))).join('')}"/></svg>`;
