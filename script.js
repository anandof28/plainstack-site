const menu = document.querySelector('button');
const nav = document.querySelector('nav');
document.documentElement.classList.add('js');
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close ×' : 'Menu ☰';
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    menu.click();
    menu.focus();
  }
});
nav.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  if (nav.classList.contains('open')) menu.click();
  document.querySelector(link.hash)?.focus({preventScroll:true});
});
function showLinkedDetails() {
  const target = document.getElementById(location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
}
window.addEventListener('hashchange', showLinkedDetails);
showLinkedDetails();

const machine = document.querySelector('.machine');
if (machine) {
  const control = machine.querySelector('.motion-toggle');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function setPaused(paused) {
    machine.classList.toggle('paused', paused);
    control.textContent = paused ? 'Play animation' : 'Pause animation';
  }
  setPaused(reducedMotion.matches);
  machine.classList.add('running');
  control.hidden = false;
  control.addEventListener('click', () => setPaused(!machine.classList.contains('paused')));
  reducedMotion.addEventListener('change', event => setPaused(event.matches));
}

// Synthetic RMS vibration velocities in mm/s.
function initStudy(panel) {
  const healthy = [0.8,1.1,1.5,1.7,2.1,2.3,2.6,3.2,3.7,4.1,4.5,5.2];
  const faulty = [3.1,3.8,4.5,4.8,5.2,5.7,6.1,6.5,7.3,7.8,8.4,9.2];
  const slider = panel.querySelector('#threshold');
  const reading = panel.querySelector('#reading');
  const reset = panel.querySelector('#reset-study');
  function drawTrace(id, samples, label) {
    const row = panel.querySelector(id);
    const title = document.createElement('span');
    title.textContent = label;
    row.appendChild(title);
    return samples.map(velocity => {
      const bar = document.createElement('i');
      bar.style.width = (velocity * 10) + '%';
      row.appendChild(bar);
      return bar;
    });
  }
  const healthyBars = drawTrace('#healthy', healthy, 'Healthy motors');
  const faultyBars = drawTrace('#faulty', faulty, 'Faulty motors');
  function updateStudy() {
    const limit = Number(slider.value);
    reading.textContent = limit.toFixed(1) + ' mm/s';
    slider.setAttribute('aria-valuetext', limit + ' millimetres per second');
    panel.style.setProperty('--threshold', (limit * 10) + '%');
    healthyBars.forEach((bar,i) => bar.classList.toggle('error',healthy[i] >= limit));
    faultyBars.forEach((bar,i) => bar.classList.toggle('error',faulty[i] < limit));
    const count = bars => bars.filter(b => b.classList.contains('error')).length + ' / 12';
    panel.querySelector('#false-alerts').textContent = count(healthyBars);
    panel.querySelector('#misses').textContent = count(faultyBars);
  }
  document.querySelector('#samples').textContent = 'Healthy (mm/s) — ' + healthy.join(', ') + '. Faulty (mm/s) — ' + faulty.join(', ') + '.';
  slider.addEventListener('input',updateStudy);
  reset.addEventListener('click',() => {
    slider.value = slider.defaultValue;
    updateStudy();
  });
  updateStudy();
  panel.hidden = false;
}
const study = document.querySelector('.experiment');
if (study) initStudy(study);
