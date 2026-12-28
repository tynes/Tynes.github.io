const tablist = document.querySelector('[role="tablist"]');
const tabs = [...tablist.querySelectorAll('[role="tab"]')];

function selectTab(selected) {
  for (const tab of tabs) {
    const active = tab === selected;
    tab.setAttribute('aria-selected', active);
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  }
  selected.focus();
}

for (const tab of tabs) {
  tab.addEventListener('click', () => selectTab(tab));
}

tablist.addEventListener('keydown', event => {
  const index = tabs.indexOf(event.target);
  const target = {
    ArrowLeft: (index + tabs.length - 1) % tabs.length,
    ArrowRight: (index + 1) % tabs.length,
    Home: 0,
    End: tabs.length - 1
  }[event.key];
  if (target === undefined) return;
  event.preventDefault();
  selectTab(tabs[target]);
});

const carousel = document.querySelector('.carousel');
const reel = carousel.querySelector('.slides');
const slides = [...reel.querySelectorAll(':scope > figure, :scope > p')];
const counter = carousel.querySelector('.counter');
let current = 0;

// Shuffle once so navigation and the enlarged view share the same order.
for (let i = slides.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [slides[i], slides[j]] = [slides[j], slides[i]];
}

function moveSlide(step) {
  current = (current + step + slides.length) % slides.length;
  for (let i = 0; i < slides.length; i++) {
    slides[i].setAttribute('aria-hidden', i !== current);
  }
  counter.textContent = `${current + 1} / ${slides.length}`;
}

document.getElementById('previous').addEventListener('click', () => moveSlide(-1));
document.getElementById('next').addEventListener('click', () => moveSlide(1));
carousel.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  const control = document.getElementById(event.key === 'ArrowLeft' ? 'previous' : 'next');
  control.focus({ preventScroll: true });
  control.click();
});

moveSlide(0);
tablist.hidden = false;

const reader = document.querySelector('#memes dialog');
reel.addEventListener('click', event => {
  if (!event.target.closest('.expand, img, .steps')) return;
  const slide = slides[current];
  const content = slide.querySelector('dl') || slide;
  const title = slide.getAttribute('aria-label') || slide.querySelector('figcaption')?.textContent;
  reader.setAttribute('aria-label', title || 'Enlarged slide');
  reader.querySelector('.enlarged').replaceChildren(content.cloneNode(true));
  reader.showModal();
  reader.scrollTop = 0;
});
