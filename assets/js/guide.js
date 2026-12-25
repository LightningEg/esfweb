// The copy button on a guide.
const b = document.querySelector('#copy');
b.addEventListener('click', async () => {
  const text = document.querySelector('#text');
  try { await navigator.clipboard.writeText(text.textContent); b.textContent = 'Copied'; }
  catch { getSelection().selectAllChildren(text); b.textContent = 'Selected. Copy it now'; }
  setTimeout(() => { b.textContent = 'Copy it'; }, 2500);
});
