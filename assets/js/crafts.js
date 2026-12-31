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
// One line drawing for each, in the colour of the words beside it. A kind the owner adds later has none until it is drawn here.
const ICONS = {
  product: '<path d="M12 2.8 20.5 7v10L12 21.2 3.5 17V7z"/><path d="M3.5 7 12 11.3 20.5 7M12 11.3v9.9"/>',
  design: '<path d="M12 2.5C15.5 6.5 17.5 9.7 17.5 13l-3 5h-5l-3-5c0-3.3 2-6.5 5.5-10.5z"/><path d="M12 3v7.5M8 21.5h8"/><circle cx="12" cy="12.3" r="1.5"/>',
  code: '<path d="M7.5 6.5 2 12l5.5 5.5M16.5 6.5 22 12l-5.5 5.5M13.8 4l-3.6 16"/>',
  writing: '<path d="m3 21 1.2-5L16.5 3.7a1.8 1.8 0 0 1 2.6 0l1.2 1.2a1.8 1.8 0 0 1 0 2.6L8 19.8z"/><path d="m14.3 6 3.7 3.7"/>',
  testing: '<circle cx="12" cy="12" r="9.2"/><path d="m7.8 12.3 3 3 5.4-6.3"/>',
  research: '<circle cx="10.5" cy="10.5" r="7"/><path d="m15.8 15.8 5.2 5.2"/>',
  data: '<path d="M2.5 21h19M4.5 21v-8.5h3.6V21M10.2 21V7.5h3.6V21M15.9 21V3h3.6v18"/>',
  marketing: '<path d="M3 9.3v5.4h3.8L17 20V4L6.8 9.3z"/><path d="m7.5 15 1.3 6h3l-1.1-4.3M20.5 9.5v5"/>',
  community: '<circle cx="8.5" cy="8" r="3.7"/><path d="M1.8 20.5c0-4 2.7-6.5 6.7-6.5s6.7 2.5 6.7 6.5M15.5 4.6a3.7 3.7 0 0 1 0 6.8M18 14.5c2.6.8 4.2 3 4.2 6"/>'
};
export const icon = (name) => { const k = name.toLowerCase(); return Object.hasOwn(ICONS, k) ? `<svg class="kind" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>` : ''; };
