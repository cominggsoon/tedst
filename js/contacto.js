/* NUMEN — JS de contacto.html */
// Tabs reserva
const tabs = document.querySelectorAll('.booking-tab');
const panels = document.querySelectorAll('.booking-panel');
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    panels.forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('panel-' + tab.dataset.panel).classList.add('active');
  });
});
