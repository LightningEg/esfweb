// The kinds of work people did, up to three each, and how others ask for them. The first five always show; the rest wait behind More.
// `also` holds other words someone may search with.
export const CRAFTS = {
  product: { name: 'Product', also: 'idea ideas feature features plan planning owner manager founder runs started decides فكرة أفكار منتج ميزة صاحب' },
  design: { name: 'Design', also: 'designer designed ui ux ui/ux interface screen screens look logo icon icons brand drawing animation تصميم مصمم صمم شكل شاشات لوجو' },
  code: { name: 'Code', also: 'coder coded coding developer dev developed engineer programmer programming software built android windows web website برمجة برمج كود مبرمج مطور' },
  writing: { name: 'Writing', also: 'writer wrote words text copy arabic translation translator translated language docs كتابة كاتب كتب عربي ترجمة ترجم كلام' },
  testing: { name: 'Testing', also: 'tester tested tests bugs bug quality qa اختبار تجربة جرب مشاكل' },
  research: { name: 'Research', also: 'researcher researched interviews users rules sources بحث باحث' },
  data: { name: 'Data', also: 'prices analysis analyst numbers charts statistics بيانات أرقام أسعار تحليل' },
  marketing: { name: 'Marketing', also: 'marketer promotion ads launch social media growth تسويق إعلانات' },
  community: { name: 'Community', also: 'discord events support help answers مجتمع دعم مساعدة' }
};
export const FIRST = 5;
// A painted sign for each, solid like the ones on a tomb wall, from ancient Egypt where one fits, in the colour of the words beside it. A kind the owner adds later has none until it is drawn here.
const line = (d, w = 2.6) => `<path fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
const SIGNS = {
  // a pyramid, going up a course at a time
  product: '<path d="M16 3.5 20.5 11h-9zM10.3 13h11.4l3.6 6H6.7zM5.5 21h21l3.6 6H1.9z"/>',
  // the eye of Horus
  design: line('M3 9.5Q14 3 29 9') + line('M3 16.5Q11 9.5 19 11.5 25 13 29.5 16.5 21 21.5 13 21 7 20 3 16.5zM12.5 21.5 11 28.5M18.5 21.5Q21 28.5 26.5 27.5 29.5 26 27 23.7', 2.4) + '<circle cx="16" cy="16.2" r="3.6"/>',
  code: line('M10 7.5 2.5 16l7.5 8.5M22 7.5 29.5 16 22 24.5M18.8 5.5 13.2 26.5', 3.4),
  // the feather of Maat
  writing: '<path fill-rule="evenodd" d="M12.5 27.5C8.5 19.5 7.5 10.5 12 5.5 16 1 24.5 2.5 24.5 8c0 2.8-2.2 3.9-3.9 2.9C22 17.5 19 24 16.5 27.5zM14.3 25.5h.9C14.5 18.5 15 12.5 17.5 7.5 13.8 12 13 18.5 14.3 25.5z"/>' + line('M14.5 27v3.5', 2.4),
  // the scales that weighed a heart against it
  testing: line('M16 5v22M10 28.5h12M5.5 8.5h21M5.5 8.5 2 18.5M5.5 8.5 9 18.5M26.5 8.5 23 18.5M26.5 8.5 30 18.5', 2) + '<circle cx="16" cy="4.5" r="2.5"/><path d="M.8 18.5h9.4a4.7 4.7 0 0 1-9.4 0zM21.8 18.5h9.4a4.7 4.7 0 0 1-9.4 0z"/>',
  // a glass, with the sun's own sign in it
  research: '<circle cx="13" cy="13" r="3"/><circle cx="13" cy="13" r="9" fill="none" stroke="currentColor" stroke-width="3"/>' + line('m21 21 7 7', 4.6),
  // three obelisks, each taller than the last
  data: '<path d="M3.5 28V17.5l3-4.5 3 4.5V28zM13 28V12l3-4.5 3 4.5v16zM22.5 28V6.5l3-4.5 3 4.5V28z"/>' + line('M2 30h28', 1.8),
  // the trumpet from Tutankhamun's tomb
  marketing: '<path d="M5 12.6 15.5 11.5C20.5 11 24.5 8 27 3.5v25C24.5 24 20.5 21 15.5 20.5L5 19.4z"/>' + line('M3 11v10M29.3 4v24', 2.8),
  community: '<circle cx="16" cy="9.5" r="4.7"/><path d="M7.5 28c0-7.5 3.3-11.7 8.5-11.7s8.5 4.2 8.5 11.7z"/><circle cx="5.5" cy="13.5" r="3.2"/><path d="M.5 26c0-5 1.9-7.8 5-7.8 1 0 1.9.3 2.6.8-1.6 2-2.5 4.3-2.7 7z"/><circle cx="26.5" cy="13.5" r="3.2"/><path d="M31.5 26c0-5-1.9-7.8-5-7.8-1 0-1.9.3-2.6.8 1.6 2 2.5 4.3 2.7 7z"/>'
};
export const sign = (name) => { const k = name.toLowerCase(); return Object.hasOwn(SIGNS, k) ? `<svg class="sign" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">${SIGNS[k]}</svg>` : ''; };
