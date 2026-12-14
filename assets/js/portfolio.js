const navigation = Array.from(document.querySelectorAll('.nav a')).map(link => ({
  link,
  section: document.getElementById(link.hash.slice(1)),
  top: 0,
}));
const readingProgress = document.querySelector('.reading-progress');

let activeLink;
let maximumScroll;
let activationOffset;
let frame = 0;

function updateReadingPosition() {
  frame = 0;
  const position = window.scrollY;
  const fraction = maximumScroll > 0 ? Math.min(1, Math.max(0, position / maximumScroll)) : 0;
  readingProgress.style.transform = `scaleX(${fraction})`;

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
  for (const item of navigation) {
    item.top = item.section.getBoundingClientRect().top + position;
  }
  maximumScroll = document.documentElement.scrollHeight - window.innerHeight;
  activationOffset = Math.min(240, window.innerHeight * 0.32);
  scheduleUpdate();
}

window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', measurePage);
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
