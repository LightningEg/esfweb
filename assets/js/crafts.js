// The kinds of work people did, up to three each, and how others ask for them. The first five always show; the rest wait behind More.
// `also` holds other words someone may search with. Each has a badge drawn on seven by seven tiles, the same everywhere. Colour belongs to the person, not to the work.
export const CRAFTS = {
  product: { name: 'Product', icon: '...#.../..###../.#####./#######/.#####./..###../...#...', also: 'idea ideas feature features plan planning owner manager founder runs started decides فكرة أفكار منتج ميزة صاحب' },
  design: { name: 'Design', icon: '#####../#...#../#.#####/#.#.#.#/#####.#/..#...#/..#####', also: 'designer designed ui ux ui/ux interface screen screens look logo icon icons brand drawing animation تصميم مصمم صمم شكل شاشات لوجو' },
  code: { name: 'Code', icon: '......./..#.#../.#...#./#.....#/.#...#./..#.#../.......', also: 'coder coded coding developer dev developed engineer programmer programming software built android windows web website برمجة برمج كود مبرمج مطور' },
  writing: { name: 'Writing', icon: '#######/......./#####../......./#######/......./###....', also: 'writer wrote words text copy arabic translation translator translated language docs كتابة كاتب كتب عربي ترجمة ترجم كلام' },
  testing: { name: 'Testing', icon: '......./......#/.....##/#...##./##.##../.###.../..#....', also: 'tester tested tests bugs bug quality qa اختبار تجربة جرب مشاكل' },
  research: { name: 'Research', icon: '.####../#....#./#....#./#....#./.####../....##./.....##', also: 'researcher researched interviews users rules sources بحث باحث' },
  data: { name: 'Data', icon: '......#/......#/...#..#/...#..#/#..#..#/#..#..#/#######', also: 'prices analysis analyst numbers charts statistics بيانات أرقام أسعار تحليل' },
  marketing: { name: 'Marketing', icon: '.....##/..#####/#######/#######/..#####/.#...##/.#.....', also: 'marketer promotion ads launch social media growth تسويق إعلانات' },
  community: { name: 'Community', icon: '.##.##./.##.##./......./#######/#######/#.###.#/..###..', also: 'discord events support help answers مجتمع دعم مساعدة' }
};
export const FIRST = 5;
export const icon = (key) => CRAFTS[key].icon.split('/');
export const badge = (key) => `<svg class="badge" viewBox="-1 -1 9 9" aria-hidden="true"><path fill="#F2E9D8" d="M-1-1h9v9h-9z"/><path fill="#0A0A0A" d="${icon(key).flatMap((row, y) => [...row.matchAll(/#+/g)].map((m) => `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`)).join('')}"/></svg>`;
