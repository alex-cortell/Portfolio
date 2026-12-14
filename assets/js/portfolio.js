const navigation = Array.from(document.querySelectorAll('.nav a')).map(link => ({
  link,
  section: document.getElementById(link.hash.slice(1)),
  top: 0,
}));
const readingProgress = document.querySelector('.reading-progress');
const exhibition = document.querySelector('.exhibition');
const stage = exhibition.querySelector('.exhibition-stage');
const track = exhibition.querySelector('.exhibition-track');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const scrollExhibition = matchMedia('(min-width: 62rem) and (min-height: 36rem) and (prefers-reduced-motion: no-preference)');

let exhibitionStart = 0;
let exhibitionTravel = 0;
let lastExhibitionOffset;

let activeLink;
let maximumScroll;
let activationOffset;
let frame = 0;

function updateReadingPosition() {
  frame = 0;
  const position = window.scrollY;
  const fraction = maximumScroll > 0 ? Math.min(1, Math.max(0, position / maximumScroll)) : 0;
  readingProgress.style.transform = `scaleX(${fraction})`;

  if (exhibitionTravel) {
    const offset = Math.min(exhibitionTravel, Math.max(0, position - exhibitionStart));
    if (offset !== lastExhibitionOffset) {
      stage.style.setProperty('--exhibition-x', `${-offset}px`);
      stage.style.setProperty('--exhibition-progress', offset / exhibitionTravel);
      lastExhibitionOffset = offset;
    }
  }

  const current = fraction >= 0.99
    ? navigation.at(-1)
    : navigation.findLast(item => item.top <= position + activationOffset);

  if (current?.link !== activeLink) {
    activeLink?.removeAttribute('aria-current');
    activeLink = current?.link;
    activeLink?.setAttribute('aria-current', 'location');
  }
}

function scheduleUpdate() {
  if (!frame) frame = requestAnimationFrame(updateReadingPosition);
}

function measurePage() {
  const position = window.scrollY;
  exhibition.classList.toggle('is-scroll-driven', scrollExhibition.matches);
  exhibitionTravel = scrollExhibition.matches ? Math.max(0, track.scrollWidth - stage.clientWidth) : 0;
  if (exhibitionTravel) {
    exhibitionStart = position + exhibition.getBoundingClientRect().top + 1 - parseFloat(getComputedStyle(stage).top);
    exhibition.style.setProperty('--exhibition-height', `${stage.offsetHeight + exhibitionTravel + 1}px`);
  } else {
    exhibition.style.removeProperty('--exhibition-height');
    stage.style.removeProperty('--exhibition-x');
    stage.style.removeProperty('--exhibition-progress');
  }
  lastExhibitionOffset = undefined;

  for (const item of navigation) {
    item.top = item.section.getBoundingClientRect().top + position;
  }
  maximumScroll = document.documentElement.scrollHeight - window.innerHeight;
  activationOffset = Math.min(240, window.innerHeight * 0.32);
  scheduleUpdate();
}

window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', measurePage);
scrollExhibition.addEventListener('change', measurePage);

track.addEventListener('focusin', event => {
  const card = event.target.closest('.exhibit-card');
  if (!exhibitionTravel || !card?.matches(':focus-visible')) return;
  const cardBounds = card.getBoundingClientRect();
  const stageBounds = stage.getBoundingClientRect();
  if (cardBounds.left >= stageBounds.left && cardBounds.right <= stageBounds.right) return;
  const offset = Math.min(exhibitionTravel, cardBounds.left - track.getBoundingClientRect().left - 5);
  window.scrollTo({ top: exhibitionStart + Math.max(0, offset), behavior: 'instant' });
});
new ResizeObserver(measurePage).observe(document.body);
measurePage();

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in-view');
      reveal.unobserve(entry.target);
    }
  }, { threshold: 0.22 });

  document.querySelectorAll('.pipeline, .project-shot img').forEach(element => reveal.observe(element));
}

if (motion.matches && window.scrollY < window.innerHeight && !location.hash) {
  let index = 0;
  document.querySelectorAll('.headline-line').forEach(line => {
    const letters = Array.from(line.textContent, character => {
      const letter = document.createElement('i');
      letter.textContent = character;
      letter.style.setProperty('--letter', index++);
      return letter;
    });
    line.setAttribute('aria-hidden', 'true');
    line.replaceChildren(...letters);
  });
}

const fineMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
const pointer = document.querySelector('.pointer-ring');
const pointerProperties = ['--pointer-x', '--pointer-y', '--pointer-rx', '--pointer-ry', '--pointer-scale'];
let hovered;
let hoveredBounds;
let pointerFrame = 0;
let pointerX;
let pointerY;

function clearInteraction() {
  if (hovered) {
    pointerProperties.forEach(property => hovered.style.removeProperty(property));
    hovered.removeAttribute('data-magnet');
  }
  hovered = undefined;
  hoveredBounds = undefined;
}

function hidePointer() {
  cancelAnimationFrame(pointerFrame);
  pointerFrame = 0;
  pointer.classList.remove('is-visible');
  clearInteraction();
}

function drawPointer() {
  pointerFrame = 0;
  pointer.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
  if (!hoveredBounds) return;

  const horizontal = Math.min(1, Math.max(-1, 2 * (pointerX - hoveredBounds.left) / hoveredBounds.width - 1));
  const vertical = Math.min(1, Math.max(-1, 2 * (pointerY - hoveredBounds.top) / hoveredBounds.height - 1));
  const magnetic = hovered.hasAttribute('data-magnet');
  hovered.style.setProperty('--pointer-x', `${horizontal * (magnetic ? 5 : 10)}px`);
  hovered.style.setProperty('--pointer-y', `${vertical * (magnetic ? 3 : 7)}px`);
  if (!magnetic) {
    hovered.style.setProperty('--pointer-rx', `${-vertical * 4}deg`);
    hovered.style.setProperty('--pointer-ry', `${horizontal * 5}deg`);
    hovered.style.setProperty('--pointer-scale', '1.055');
  }
}

document.addEventListener('pointermove', event => {
  if (!fineMotion.matches || event.pointerType !== 'mouse') return;
  pointerX = event.clientX;
  pointerY = event.clientY;
  const target = event.target.closest('.exhibit-card, .hero-details .action');
  if (target !== hovered) {
    clearInteraction();
    if (target) {
      hovered = target;
      hoveredBounds = target.getBoundingClientRect();
      if (target.matches('.action')) target.setAttribute('data-magnet', '');
    }
  }
  pointer.dataset.mode = event.target.closest('.capture, .exhibit-card') ? 'image'
    : event.target.closest('a, button, summary') ? 'link' : 'default';
  pointer.classList.add('is-visible');
  if (!pointerFrame) pointerFrame = requestAnimationFrame(drawPointer);
}, { passive: true });

document.documentElement.addEventListener('pointerleave', hidePointer);
window.addEventListener('blur', hidePointer);
window.addEventListener('scroll', clearInteraction, { passive: true });
fineMotion.addEventListener('change', hidePointer);

const copyEmail = document.querySelector('[data-copy-email]');
if (copyEmail && navigator.clipboard?.writeText) {
  const emailLink = copyEmail.parentElement.querySelector('a');
  const status = document.querySelector('.copy-status');
  copyEmail.hidden = false;
  copyEmail.addEventListener('click', async () => {
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(emailLink.getAttribute('href').slice('mailto:'.length));
      status.textContent = copyEmail.dataset.success;
    } catch {
      status.textContent = copyEmail.dataset.failure;
    }
  });
}
