/* ═══════════════════════════════════════════
   NUMEN — JS compartido
═══════════════════════════════════════════ */

// ── Nav scroll ──
const nav = document.getElementById('nav');
if (nav) {
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
}

// ── Burger menu ──
const burger = document.getElementById('nav-burger');
const mobileNav = document.getElementById('nav-mobile');
const mobileClose = document.getElementById('nav-mobile-close');
if (burger && mobileNav) {
  burger.addEventListener('click', () => mobileNav.classList.add('open'));
  if (mobileClose) mobileClose.addEventListener('click', () => mobileNav.classList.remove('open'));
  mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileNav.classList.remove('open')));
}

// ── Scroll reveal ──
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-visible'); revealObserver.unobserve(e.target); }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ── Active nav link ──
let currentPage = location.pathname.split('/').pop() || 'index.html';
if (currentPage.indexOf('tratamiento-') === 0) currentPage = 'tratamientos.html';
document.querySelectorAll('.nav__link[data-page]').forEach(link => {
  if (link.dataset.page === currentPage) link.classList.add('active');
});
