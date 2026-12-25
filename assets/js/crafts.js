// The categories people pick from, up to three each, and how others find them. The first five always show; the rest wait behind More.
// `also` holds other words someone may search with. Each has a badge drawn on seven by seven tiles, the same everywhere. Colour belongs to the person, not to the work.
export const CRAFTS = {
  code: { name: 'Code', icon: '......./..#.#../.#...#./#.....#/.#...#./..#.#../.......', also: 'developer programming software app web برمجة كود مبرمج' },
  design: { name: 'Design', icon: '#####../#...#../#.#####/#.#.#.#/#####.#/..#...#/..#####', also: 'designer ui ux drawing brand تصميم مصمم' },
  money: { name: 'Money', icon: '..###../.#...#./#..#..#/#.###.#/#..#..#/.#...#./..###..', also: 'finance accounting accountant banking investing فلوس محاسبة مالية' },
  arabic: { name: 'Arabic', icon: '..####./.#...../..###../.#...../#....../#.....#/.#####.', also: 'translation language عربي ترجمة' },
  data: { name: 'Data', icon: '......#/......#/...#..#/...#..#/#..#..#/#..#..#/#######', also: 'analysis analyst statistics charts بيانات تحليل' },
  ai: { name: 'AI', icon: '...#.../...#.../..###../#######/..###../...#.../...#...', also: 'artificial intelligence machine learning ذكاء اصطناعي' },
  testing: { name: 'Testing', icon: '......./......#/.....##/#...##./##.##../.###.../..#....', also: 'tester quality bugs اختبار تجربة' },
  writing: { name: 'Writing', icon: '#######/......./#####../......./#######/......./###....', also: 'writer copy editor كتابة كاتب' },
  marketing: { name: 'Marketing', icon: '.....##/..#####/#######/#######/..#####/.#...##/.#.....', also: 'sales growth social media تسويق' },
  law: { name: 'Law', icon: '...#.../#######/.#.#.#./#.###.#/###.###/...#.../.#####.', also: 'lawyer legal contracts قانون محامي' },
  health: { name: 'Health', icon: '..###../..###../#######/#######/#######/..###../..###..', also: 'doctor medicine nurse pharmacist صحة طب دكتور' },
  teaching: { name: 'Teaching', icon: '...#.../.#####./#######/.#####./.#...#./.#####./.......', also: 'teacher education school تعليم مدرس' }
};
export const FIRST = 5;
export const icon = (key) => CRAFTS[key].icon.split('/');
export const badge = (key) => `<svg class="badge" viewBox="-1 -1 9 9" aria-hidden="true"><path fill="#F2E9D8" d="M-1-1h9v9h-9z"/><path fill="#0A0A0A" d="${icon(key).flatMap((row, y) => [...row.matchAll(/#+/g)].map((m) => `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`)).join('')}"/></svg>`;
