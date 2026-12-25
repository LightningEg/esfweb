// What we made, for the pages that show who worked on it. The database keeps its own list (private.settings), so a new tool goes in both.
export const TOOLS = { lightning: { name: 'Lightning', logo: 'lightning-mark.svg' }, align: { name: 'Align', logo: 'align-logo.svg' } };
export const logo = (key) => Object.assign(document.createElement('img'), { src: new URL('../img/' + TOOLS[key].logo, import.meta.url).href, alt: '' });
