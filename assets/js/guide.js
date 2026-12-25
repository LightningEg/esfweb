// A guide's copy button, and the short test on an idea.
const $ = (s) => document.querySelector(s), copy = $('#copy'), test = $('#test');
if (copy) copy.addEventListener('click', async () => {
  const text = $('#text');
  try { await navigator.clipboard.writeText(text.textContent); copy.textContent = 'Copied'; }
  catch { getSelection().selectAllChildren(text); copy.textContent = 'Selected. Copy it now'; }
  setTimeout(() => { copy.textContent = 'Copy it'; }, 2500);
});
if (test) test.addEventListener('change', () => {
  const all = [...test.querySelectorAll('input')], yes = all.filter((i) => i.checked).length;
  $('#verdict').textContent = yes === all.length ? 'Five out of five. Build it.' : yes ? `${yes} out of ${all.length}. Make it smaller until the rest turn to yes.` : 'Tick every yes. You want all five.';
});
