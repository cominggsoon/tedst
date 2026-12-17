/* NUMEN — JS de tratamientos.html */
// Filtro categorías — scroll suave
document.querySelectorAll('.treats-nav__btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.treats-nav__btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const target = document.getElementById(btn.dataset.target);
    if (target) {
      const offset = document.querySelector('.treats-nav').offsetHeight + document.getElementById('nav').offsetHeight;
      window.scrollTo({ top: target.offsetTop - offset - 16, behavior: 'smooth' });
    }
  });
});

// Highlight active category on scroll
const catSections = document.querySelectorAll('.cat-section');
const navBtns = document.querySelectorAll('.treats-nav__btn');
window.addEventListener('scroll', () => {
  let current = '';
  catSections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 180) current = s.id;
  });
  navBtns.forEach(b => b.classList.toggle('active', b.dataset.target === current));
}, { passive: true });
