// What people do. Each has a badge drawn on seven by seven tiles, the same everywhere. Colour belongs to the person, not to the work.
export const CRAFTS = {
  code: { name: 'Code', icon: '......./..#.#../.#...#./#.....#/.#...#./..#.#../.......' },
  design: { name: 'Design', icon: '#####../#...#../#.#####/#.#.#.#/#####.#/..#...#/..#####' },
  arabic: { name: 'Arabic', icon: '..####./.#...../..###../.#...../#....../#.....#/.#####.' },
  testing: { name: 'Testing', icon: '......./......#/.....##/#...##./##.##../.###.../..#....' },
  money: { name: 'Money', icon: '..###../.#...#./#..#..#/#.###.#/#..#..#/.#...#./..###..' },
  writing: { name: 'Writing', icon: '#######/......./#####../......./#######/......./###....' }
};
export const icon = (key) => CRAFTS[key].icon.split('/');
export const badge = (key) => `<svg class="badge" viewBox="-1 -1 9 9" aria-hidden="true"><path fill="#F2E9D8" d="M-1-1h9v9h-9z"/><path fill="#0A0A0A" d="${icon(key).flatMap((row, y) => [...row.matchAll(/#+/g)].map((m) => `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`)).join('')}"/></svg>`;
