const calm = matchMedia('(prefers-reduced-motion: reduce)');
const edits = [...document.querySelectorAll('.edit')];

// Showreel: a short silent preview runs on its own; the button starts the full reel with sound.
const reelBox = document.getElementById('reel');
const reel = reelBox.querySelector('video');
const reelFull = reel.src;
const reelButton = document.createElement('button');
reelButton.type = 'button';
reelButton.className = 'reel-play';
reelButton.innerHTML = '<span>Play showreel, 1 min</span>';
reel.controls = false;
reelBox.append(reelButton);
if (!calm.matches) {
  reel.muted = true;
  reel.loop = true;
  reel.src = reel.dataset.preview;
  reel.play().catch(() => {});
}
reelButton.addEventListener('click', () => {
  reelButton.remove();
  reel.loop = false;
  reel.muted = false;
  reel.controls = true;
  if (reel.src !== reelFull) reel.src = reelFull;
  reel.play().catch(() => {});
  reel.focus({ preventScroll: true });
});

// Silent previews: a tile moves while the pointer or keyboard focus is on it.
for (const edit of edits) {
  const link = edit.querySelector('.thumb');
  const loop = edit.querySelector('video');
  const start = () => { if (!calm.matches) loop.play().catch(() => {}); };
  const stop = () => { loop.pause(); };
  link.addEventListener('pointerenter', start);
  link.addEventListener('pointerleave', stop);
  link.addEventListener('focus', start);
  link.addEventListener('blur', stop);
}

// Player window. Without JavaScript each tile simply links to its video file.
const dialog = document.getElementById('player');
const film = dialog.querySelector('video');
const title = document.getElementById('player-title');
const notes = document.getElementById('player-notes');
let current = 0;

function show(index) {
  current = (index + edits.length) % edits.length;
  const edit = edits[current];
  dialog.classList.toggle('is-wide', edit.classList.contains('edit-wide'));
  title.textContent = edit.querySelector('h4').textContent;
  notes.replaceChildren(edit.querySelector('template').content.cloneNode(true));
  film.poster = edit.querySelector('video').poster;
  film.src = edit.querySelector('.thumb').href;
  film.setAttribute('aria-label', title.textContent);
  dialog.scrollTop = 0;
  film.play().catch(() => {});
}

edits.forEach((edit, index) => {
  edit.querySelector('.thumb').addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    edit.querySelector('video').pause();
    reel.pause();
    dialog.showModal();
    show(index);
  });
});

document.getElementById('prev').addEventListener('click', () => show(current - 1));
document.getElementById('next').addEventListener('click', () => show(current + 1));
document.getElementById('close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => {
  film.pause();
  film.removeAttribute('src');
  film.load();
  if (reelButton.isConnected && !calm.matches) reel.play().catch(() => {});
});

// Copy the Fiverr handle
const copy = document.getElementById('copy');
const copied = document.getElementById('copied');
copy.addEventListener('click', async () => {
  const { handle } = copy.dataset;
  try {
    await navigator.clipboard.writeText(handle);
    copied.textContent = `Copied ${handle}. Search for it on Fiverr to message me.`;
  } catch {
    copied.textContent = `Could not copy. My handle is ${handle}.`;
  }
});

document.getElementById('year').textContent = new Date().getFullYear();
